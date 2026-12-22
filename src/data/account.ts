import { ACTIVE_ACCOUNT_KEY, BASE_DB_NAME, SideQuestDB, TABLE_NAMES, db, dbNameFor } from "./db";

export const activeAccount = () => localStorage.getItem(ACTIVE_ACCOUNT_KEY);

/**
 * First login on this phone: copy everything from the pre-login database into the account's own one,
 * link the profile to the account, then delete the old database. No data is lost (cp07 proposal).
 */
export async function moveLocalData(fromName: string, toName: string, userId: string): Promise<void> {
  const from = new SideQuestDB(fromName);
  const to = new SideQuestDB(toName);
  await Promise.all([from.open(), to.open()]);
  for (const name of [...TABLE_NAMES, "outbox"] as const) {
    const rows = await from.table(name).toArray();
    if (rows.length) await to.table(name).bulkPut(rows);
  }
  const profiles = await to.profiles.toArray();
  const now = new Date().toISOString();
  for (const p of profiles) {
    if (p.user_id && p.user_id !== userId) continue;
    const linked = { ...p, user_id: userId, updated_at: now };
    await to.profiles.put(linked);
    await to.outbox.add({ id: crypto.randomUUID(), table: "profiles", row_id: p.id, op: "upsert", payload: linked, created_at: now });
  }
  from.close();
  to.close();
  await SideQuestDB.delete(fromName);
}

/**
 * Called after Google sign-in. Returns true when the app must reload to open the account's database.
 * Only the unlinked pre-login data is moved; another account's database is never touched.
 */
export async function adoptAccount(userId: string): Promise<boolean> {
  const current = activeAccount();
  if (current === userId) return false;
  const target = dbNameFor(userId);
  if (current === null) {
    db.close(); // the app's own connection would block deleting the old database
    const base = new SideQuestDB(BASE_DB_NAME);
    await base.open();
    const owned = (await base.profiles.toArray()).some((p) => !p.user_id || p.user_id === userId);
    base.close();
    if (owned) await moveLocalData(BASE_DB_NAME, target, userId);
  }
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, userId);
  return true;
}

/** Logout: delete this account's database from the phone so the next person sees nothing (cp07). */
export async function forgetAccount(): Promise<void> {
  const current = activeAccount();
  localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
  db.close();
  if (current) await SideQuestDB.delete(dbNameFor(current));
}
