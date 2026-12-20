import { expect, it, vi } from "vitest";
import { DatabaseConnection } from "../index.js";
import { RedisDriver } from "../drivers/redis-driver.js";
import { MsSqlDriver } from "../drivers/mssql-driver.js";
import { DockerService } from "../docker-service.js";

it.each(["sqlite:", "sqlite3:"])(
  "opens %s memory databases with quoted identifiers",
  async (protocol) => {
    const conn = new DatabaseConnection("test", protocol + ":memory:");
    try {
      await conn.connect();
      await conn.query(
        'CREATE TABLE [order "items"] ([line no] INTEGER, sku TEXT, PRIMARY KEY ([line no], sku))',
      );
      await conn.query("INSERT INTO [order \"items\"] VALUES (2,'A'), (1,'B')");
      expect((await conn.getOverview()).totalRecords).toBe(2);
      expect(
        (await conn.getSchema()).tables[0].columns.map((c) => c.isPrimary),
      ).toEqual([true, true]);
      expect(
        await conn.getTableData('order "items"', 1, 0, "line no", "desc", {
          "line no": "2",
        }),
      ).toEqual([{ "line no": 2, sku: "A" }]);
      expect(
        (await conn.query("-- header\n /* test */ SELECT 42 as n")).data,
      ).toEqual([{ n: 42 }]);
      expect(
        (await conn.query("EXPLAIN SELECT 1")).data.length,
      ).toBeGreaterThan(0);
      expect((await conn.query("PRAGMA database_list")).data[0].file).toBe("");
    } finally {
      await conn.close();
    }
  },
);

it("stops Redis SCAN at the terminal cursor and supports pages over 200", async () => {
  const scan = vi
    .fn()
    .mockResolvedValueOnce({ cursor: "7", keys: ["0", "1"] })
    .mockResolvedValueOnce({
      cursor: "0",
      keys: Array.from({ length: 205 }, (_, i) => String(i)),
    });
  const driver = new RedisDriver("redis://localhost");
  Object.assign(driver, {
    client: {
      scan,
      type: async () => "string",
      ttl: async () => -1,
      get: async () => "",
    },
  });
  const rows = await driver.getTableData("keys", 500, 1);
  expect(rows).toHaveLength(204);
  expect(rows[0].key).toBe("1");
  expect(scan.mock.calls.map((call) => call[0])).toEqual(["0", "7"]);
});

it("orders SQL Server pages with and without a user sort", async () => {
  const driver = new MsSqlDriver("mssql://localhost");
  const query = vi.fn().mockResolvedValue({ recordset: [] });
  Object.assign(driver, { pool: { request: () => ({ query }) } });
  await driver.getTableData("items", 10, 20);
  await driver.getTableData("items", 10, 20, "id", "desc");
  expect(query.mock.calls[0][0]).toContain(
    "ORDER BY (SELECT NULL) OFFSET 20 ROWS",
  );
  expect(query.mock.calls[1][0]).toContain("ORDER BY [id] DESC OFFSET 20 ROWS");
});

it("decodes split UTF-8 characters in Docker logs and preserves plain logs", async () => {
  const service = new DockerService();
  const frame = (bytes: Buffer) => {
    const header = Buffer.alloc(8);
    header[0] = 1;
    header.writeUInt32BE(bytes.length, 4);
    return Buffer.concat([header, bytes]);
  };
  const data = Buffer.from("a\u20acb");
  const logs = vi
    .fn()
    .mockResolvedValueOnce(
      Buffer.concat([frame(data.subarray(0, 2)), frame(data.subarray(2))]),
    )
    .mockResolvedValueOnce(data);
  Object.assign(service, { docker: { getContainer: () => ({ logs }) } });
  expect(await service.getContainerLogs("test")).toBe(data.toString());
  expect(await service.getContainerLogs("test")).toBe(data.toString());
});
