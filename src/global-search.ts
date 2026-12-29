import type { DatabaseDriver } from "./drivers/types.js";

const PAGE_SIZE = 500;
const PREVIEW_SIZE = 10;
type Row = Record<string, unknown>;

async function* scanPages(
  driver: DatabaseDriver,
  table: string,
  signal: AbortSignal,
) {
  let offset = 0;
  while (!signal.aborted) {
    const page = await driver.getTableData(table, PAGE_SIZE, offset);
    yield* page;
    if (page.length < PAGE_SIZE) return;
    offset += page.length;
  }
}

export async function searchDatabase(
  driver: DatabaseDriver,
  query: string,
  signal: AbortSignal,
) {
  const needle = query.toLowerCase();
  const results: { table: string; count: number; rows: Row[] }[] = [];
  const failedTables: string[] = [];
  signal.throwIfAborted();
  for (const table of await driver.getTables()) {
    signal.throwIfAborted();
    const rows: Row[] = [];
    let count = 0;
    try {
      const records =
        driver.scanRows?.(table, signal) ?? scanPages(driver, table, signal);
      for await (const row of records) {
        signal.throwIfAborted();
        if (
          Object.values(row).some((value) =>
            String(value).toLowerCase().includes(needle),
          )
        ) {
          count++;
          if (rows.length < PREVIEW_SIZE) rows.push(row);
        }
      }
      if (count) results.push({ table, count, rows });
    } catch {
      signal.throwIfAborted();
      failedTables.push(table);
    }
  }
  signal.throwIfAborted();
  return { query, totalTables: results.length, results, failedTables };
}
