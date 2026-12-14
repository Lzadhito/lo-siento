import Dexie from 'dexie';

export type OutboxOp = 'upsert' | 'delete';

export interface OutboxEntry {
  id: string;
  table: string;
  row_id: string;
  op: OutboxOp;
  at: string;
}

/** Dexie store definitions, e.g. `{ set_logs: 'id, session_id, updated_at' }`. */
export type TableSchemas = Record<string, string>;

const dbName = (accountId: string) => `lo-siento:${accountId}`;

function assertAccountId(accountId: string) {
  if (!accountId.trim()) throw new Error('accountId is required');
}

/**
 * One local database per account, so two accounts on one phone never see each other's rows.
 * Callers pass their own tables; `outbox` is always added.
 */
export function openAccountDb(accountId: string, tables: TableSchemas = {}): Dexie {
  assertAccountId(accountId);
  const db = new Dexie(dbName(accountId));
  db.version(1).stores({ outbox: 'id, table, row_id, at', ...tables });
  return db;
}

/** Logout: remove the account's local database, queued writes included. */
export async function deleteAccountDb(accountId: string, open?: Dexie): Promise<void> {
  assertAccountId(accountId);
  open?.close();
  await Dexie.delete(dbName(accountId));
}
