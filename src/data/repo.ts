import { db } from "./db";
import type { BaseRow, NewRow, OutboxEntry, Row, TableName } from "./types";

/** Injectable so tests control time. Ids come from the phone, so rows can be created offline. */
export const clock = {
  now: () => new Date().toISOString(),
  uuid: () => crypto.randomUUID(),
};

/** Later than everything already waiting, so two saves in one millisecond (or a clock set back) still go out in order. */
async function outboxTime(): Promise<string> {
  const now = clock.now();
  const last = (await db.outbox.orderBy("created_at").last())?.created_at;
  return last && last >= now ? new Date(Date.parse(last) + 1).toISOString() : now;
}

/**
 * Every write goes through here. The row change and its outbox entry are saved in one
 * transaction, so either both exist or neither does. Nothing reads the outbox until CP07.
 */
async function write<T extends TableName>(
  table: T,
  op: OutboxEntry["op"],
  change: () => Promise<Row<T>>,
): Promise<Row<T>> {
  return db.transaction("rw", db.table(table), db.outbox, async () => {
    const row = await change();
    await db.outbox.add({
      id: clock.uuid(),
      table,
      row_id: row.id,
      op,
      payload: row,
      created_at: await outboxTime(),
    });
    return row;
  });
}

export function create<T extends TableName>(table: T, data: NewRow<T>): Promise<Row<T>> {
  return write(table, "upsert", async () => {
    const now = clock.now();
    const row = { ...data, id: clock.uuid(), created_at: now, updated_at: now, deleted_at: null } as Row<T>;
    await db.table(table).add(row);
    return row;
  });
}

export function update<T extends TableName>(
  table: T,
  id: string,
  patch: Partial<NewRow<T>>,
): Promise<Row<T>> {
  return write(table, "upsert", async () => {
    const current = (await db.table(table).get(id)) as Row<T> | undefined;
    if (!current || current.deleted_at) throw new Error(`${table}/${id} not found`);
    const next = { ...current, ...patch, updated_at: clock.now() } as Row<T>;
    await db.table(table).put(next);
    return next;
  });
}

/** Marks the row deleted instead of removing it, so the delete can still be synced. */
export function softDelete<T extends TableName>(table: T, id: string): Promise<Row<T>> {
  return write(table, "delete", async () => {
    const current = (await db.table(table).get(id)) as Row<T> | undefined;
    if (!current || current.deleted_at) throw new Error(`${table}/${id} not found`);
    const now = clock.now();
    const next = { ...current, deleted_at: now, updated_at: now } as Row<T>;
    await db.table(table).put(next);
    return next;
  });
}

const live = (r: BaseRow) => r.deleted_at === null;

export async function get<T extends TableName>(table: T, id: string): Promise<Row<T> | undefined> {
  const row = (await db.table(table).get(id)) as Row<T> | undefined;
  return row && live(row) ? row : undefined;
}

export async function list<T extends TableName>(
  table: T,
  where?: (row: Row<T>) => boolean,
): Promise<Row<T>[]> {
  const rows = (await db.table(table).filter((r) => live(r)).toArray()) as Row<T>[];
  return where ? rows.filter(where) : rows;
}
