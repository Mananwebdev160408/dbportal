import { expect, it, vi } from "vitest";
import { DatabaseConnection } from "../index.js";
import { searchDatabase } from "../global-search.js";
import { SqliteDriver } from "../drivers/sqlite-driver.js";
import { RedisDriver } from "../drivers/redis-driver.js";
import { MongoDriver } from "../drivers/mongodb-driver.js";

it("searches past page boundaries and counts all matches with a bounded preview", async () => {
  const conn = new DatabaseConnection("test", "sqlite::memory:");
  try {
    await conn.query("CREATE TABLE people(id INTEGER PRIMARY KEY, name TEXT)");
    await conn.query(
      "WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n<1500) INSERT INTO people SELECT n, 'Tester'||n FROM seq",
    );
    await conn.query("CREATE TABLE empty(id INTEGER)");
    const signal = new AbortController().signal;
    for (const id of [101, 500, 501, 625, 1500]) {
      const result = await conn.search("tEsTeR" + id, signal);
      expect(result.results[0].rows[0].id).toBe(id);
    }
    const all = await conn.search("tester", signal);
    expect(all.totalTables).toBe(1);
    expect(all.results[0].count).toBe(1500);
    expect(all.results[0].rows).toHaveLength(10);
    expect(all.failedTables).toEqual([]);
    expect((await conn.search("absent", signal)).results).toEqual([]);
  } finally {
    await conn.close();
  }
});

it("discloses a failed table and keeps searching the others", async () => {
  const driver = new SqliteDriver("sqlite:");
  vi.spyOn(driver, "getTables").mockResolvedValue(["broken", "working"]);
  vi.spyOn(driver, "getTableData")
    .mockRejectedValueOnce(new Error("fail"))
    .mockResolvedValueOnce([{ name: "Tester625" }]);
  const result = await searchDatabase(
    driver,
    "625",
    new AbortController().signal,
  );
  expect(result.failedTables).toEqual(["broken"]);
  expect(result.results[0].table).toBe("working");
});

it("does not fetch more pages after cancellation", async () => {
  const driver = new SqliteDriver("sqlite:");
  const controller = new AbortController();
  vi.spyOn(driver, "getTables").mockResolvedValue(["people", "other"]);
  const read = vi.spyOn(driver, "getTableData").mockImplementation(async () => {
    controller.abort();
    return Array(500).fill({ name: "foo" });
  });
  await expect(
    searchDatabase(driver, "foo", controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(read).toHaveBeenCalledTimes(1);
});

it("searches a MongoDB cursor through the final document", async () => {
  const driver = new MongoDriver("mongodb://localhost/test");
  Object.assign(driver, {
    database: {
      listCollections: () => ({ toArray: async () => [{ name: "items" }] }),
      collection: () => ({
        find: async function* () {
          for (let i = 0; i < 800; i++) yield { name: "item" + i };
        },
      }),
    },
  });
  const result = await searchDatabase(
    driver,
    "item799",
    new AbortController().signal,
  );
  expect(result.results[0].rows).toEqual([{ name: "item799" }]);
});

it("advances Redis SCAN once per cursor, skipping duplicates and empty batches", async () => {
  const driver = new RedisDriver("redis://localhost");
  const scan = vi
    .fn()
    .mockResolvedValueOnce({ cursor: "4", keys: ["a"] })
    .mockResolvedValueOnce({ cursor: "8", keys: [] })
    .mockResolvedValueOnce({ cursor: "0", keys: ["a", "b"] });
  Object.assign(driver, {
    client: {
      scan,
      type: async () => "string",
      ttl: async () => -1,
      get: async () => "value",
    },
  });
  const result = await searchDatabase(
    driver,
    "value",
    new AbortController().signal,
  );
  expect(result.results[0].count).toBe(2);
  expect(scan.mock.calls.map((c) => c[0])).toEqual(["0", "4", "8"]);
});
