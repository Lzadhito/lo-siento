import type Dexie from 'dexie';
import type { OutboxEntry, OutboxOp } from './db';
import { stamp, type BaseRow, type Clock, type NewRow } from './row';

/**
 * The only way features write data. Every save/remove writes the row and an outbox entry
 * in one transaction, so a write is never saved without being queued for sync (sync itself comes later).
 */
export function createRepo<T extends BaseRow>(db: Dexie, tableName: string, clock: Clock = () => new Date()) {
  const table = db.table<T, string>(tableName);
  const outbox = db.table<OutboxEntry, string>('outbox');

  const queue = (row_id: string, op: OutboxOp, at: string) =>
    outbox.add({ id: crypto.randomUUID(), table: tableName, row_id, op, at });

  return {
    async save(input: NewRow<T>): Promise<T> {
      return db.transaction('rw', table, outbox, async () => {
        const existing = input.id ? await table.get(input.id) : undefined;
        const row = stamp<T>(input, existing, clock);
        await table.put(row);
        await queue(row.id, 'upsert', row.updated_at);
        return row;
      });
    },

    /** Soft delete: sets deleted_at, the row stays stored. Unknown or already deleted ids are a no-op. */
    async remove(id: string): Promise<void> {
      await db.transaction('rw', table, outbox, async () => {
        const existing = await table.get(id);
        if (!existing || existing.deleted_at) return;
        const row = stamp<T>({ deleted_at: clock().toISOString() } as NewRow<T>, existing, clock);
        await table.put(row);
        await queue(id, 'delete', row.updated_at);
      });
    },

    async get(id: string): Promise<T | undefined> {
      const row = await table.get(id);
      return row && !row.deleted_at ? row : undefined;
    },

    async list(): Promise<T[]> {
      return (await table.toArray()).filter((r) => !r.deleted_at);
    },
  };
}
