import 'fake-indexeddb/auto';
import type Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { deleteAccountDb, openAccountDb, type OutboxEntry } from './db';
import { createRepo } from './repo';
import type { BaseRow } from './row';

// Test-only table: no real tables exist yet.
interface Note extends BaseRow {
  text: string;
}
const tables = { notes: 'id, updated_at' };

let n = 0;
const nextAccount = () => `acct-${++n}`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let account: string;
let db: Dexie;

beforeEach(() => {
  account = nextAccount();
  db = openAccountDb(account, tables);
});
afterEach(async () => {
  await deleteAccountDb(account, db);
});

const outboxOf = () => db.table<OutboxEntry, string>('outbox').toArray();

describe('row conventions', () => {
  it('new row gets a UUID, equal created/updated, no deleted_at', async () => {
    const row = await createRepo<Note>(db, 'notes').save({ text: 'a' });
    expect(row.id).toMatch(UUID);
    expect(row.created_at).toBe(row.updated_at);
    expect(row.deleted_at).toBeNull();
  });

  it('update keeps id and created_at and moves updated_at forward, even in the same millisecond', async () => {
    const fixed = new Date('2026-12-14T10:00:00.000Z');
    const repo = createRepo<Note>(db, 'notes', () => fixed);
    const first = await repo.save({ text: 'a' });
    const second = await repo.save({ id: first.id, text: 'b' });
    expect(second.id).toBe(first.id);
    expect(second.created_at).toBe(first.created_at);
    expect(second.updated_at > first.updated_at).toBe(true);
    expect(second.text).toBe('b');
  });
});

describe('soft delete', () => {
  it('hides the row from reads but keeps it stored with deleted_at', async () => {
    const repo = createRepo<Note>(db, 'notes');
    const row = await repo.save({ text: 'a' });
    await repo.remove(row.id);
    expect(await repo.list()).toEqual([]);
    expect(await repo.get(row.id)).toBeUndefined();
    const stored = await db.table<Note, string>('notes').get(row.id);
    expect(stored?.deleted_at).toBeTruthy();
  });
});

describe('outbox', () => {
  it('queues exactly one entry per offline save', async () => {
    const row = await createRepo<Note>(db, 'notes').save({ text: 'a' });
    const entries = await outboxOf();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ table: 'notes', row_id: row.id, op: 'upsert' });
    expect(await createRepo<Note>(db, 'notes').get(row.id)).toBeDefined();
  });

  it('queues a delete entry on remove', async () => {
    const repo = createRepo<Note>(db, 'notes');
    const row = await repo.save({ text: 'a' });
    await repo.remove(row.id);
    expect((await outboxOf()).map((e) => e.op).sort()).toEqual(['delete', 'upsert']);
  });

  it('does not save the row when the outbox write fails', async () => {
    db.table('outbox').hook('creating', () => {
      throw new Error('outbox broke');
    });
    const repo = createRepo<Note>(db, 'notes');
    await expect(repo.save({ text: 'a' })).rejects.toThrow('outbox broke');
    expect(await db.table('notes').count()).toBe(0);
  });
});

describe('accounts', () => {
  it('keeps data separate per account on one phone', async () => {
    await createRepo<Note>(db, 'notes').save({ text: 'mine' });
    const other = nextAccount();
    const dbB = openAccountDb(other, tables);
    try {
      expect(await createRepo<Note>(dbB, 'notes').list()).toEqual([]);
      expect(await dbB.table('outbox').count()).toBe(0);
    } finally {
      await deleteAccountDb(other, dbB);
    }
  });

  it('logout removes the database and its outbox', async () => {
    await createRepo<Note>(db, 'notes').save({ text: 'a' });
    await deleteAccountDb(account, db);
    const reopened = openAccountDb(account, tables);
    try {
      expect(await reopened.table('notes').count()).toBe(0);
      expect(await reopened.table('outbox').count()).toBe(0);
    } finally {
      reopened.close();
    }
  });

  it('rejects an empty account id', () => {
    expect(() => openAccountDb('  ')).toThrow();
  });
});
