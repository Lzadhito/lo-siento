import { hasLogged, LOGGED_TABLES, phoneProfileInAccount, signInPlan } from "../domain/sync/choice";
import { PREVIEW_TABLES, previewOf, type Preview, type PreviewRows } from "../features/login/preview";
import { ACTIVE_ACCOUNT_KEY, BASE_DB_NAME, SideQuestDB, TABLE_NAMES, db, dbNameFor } from "./db";
import { fromServer, PERSONAL_TABLES, type SyncApi } from "./sync";
import type { BaseRow, OutboxEntry, Profile, TableName } from "./types";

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

type LocalRow = BaseRow & Record<string, unknown>;

/** The guest's profile on this phone, if there is one. Another account's is never touched. */
async function guestProfile(userId: string): Promise<Profile | undefined> {
  return (await db.profiles.toArray()).find((p) => p.deleted_at === null && (!p.user_id || p.user_id === userId));
}

async function accountProfile(api: SyncApi, userId: string): Promise<Profile | null> {
  const [row] = await api.ownRows("profiles", userId, null);
  return row ? (fromServer("profiles", row, "") as unknown as Profile) : null;
}

const accountRows = async (api: SyncApi, userId: string, table: TableName, profileId: string) =>
  (await api.ownRows(table, userId, null)).map((r) => fromServer(table, r, profileId));

/** Both have data. Shown on /login; nothing is sent, mixed or removed until the person picks. */
export type DataChoice = { account: Preview; phone: Preview };

/**
 * After Google sign-in, before the account's database is opened. "reload": the account is set up on this phone and the app
 * must reload into it. A choice: both have data. Throws when the server can't be asked; nothing has changed then.
 */
export async function settleAccount(api: SyncApi, userId: string): Promise<"reload" | DataChoice> {
  // Another account was open: just switch. Only the unlinked pre-login data is ever moved.
  const guest = activeAccount() === null ? await guestProfile(userId) : undefined;
  if (guest) {
    const account = await accountProfile(api, userId);
    const logged = Object.fromEntries(await Promise.all(LOGGED_TABLES.map(async (t) => [t, await db.table(t).toArray()] as const)));
    const plan = signInPlan({ profileId: guest.id, logged: hasLogged(logged) }, account?.id ?? null);
    if (plan === "ask") {
      const read = async (rows: (t: TableName) => Promise<unknown[]>) => Object.fromEntries(await Promise.all(PREVIEW_TABLES.map(async (t) => [t, await rows(t)] as const))) as PreviewRows;
      return {
        account: previewOf(account!, await read((t) => accountRows(api, userId, t, account!.id))),
        phone: previewOf(guest, await read((t) => db.table(t).toArray())),
      };
    }
    db.close(); // the app's own connection would block deleting the old database
    if (plan === "move") await moveLocalData(BASE_DB_NAME, dbNameFor(userId), userId);
    else await SideQuestDB.delete(BASE_DB_NAME);
  }
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, userId);
  return "reload";
}

/** "Use account data": the guest data goes, with everything it still had waiting to be sent. The app reloads after. */
export async function keepAccountData(userId: string): Promise<void> {
  db.close();
  // An interrupted "use phone data" may have left its result here. The account's rows come from the server.
  await SideQuestDB.delete(dbNameFor(userId));
  await SideQuestDB.delete(BASE_DB_NAME);
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, userId);
}

/**
 * "Use phone data": the account's own rows are marked deleted and the phone's rows go in, through the outbox like any other
 * change, so other phones follow and an interrupted send picks up again. Throws when the account can't be read; nothing has
 * changed then. The guest database goes last. The app reloads after.
 */
export async function keepPhoneData(api: SyncApi, userId: string, now = new Date().toISOString()): Promise<void> {
  const guest = await guestProfile(userId);
  const account = await accountProfile(api, userId);
  if (!guest || !account) throw new Error("Nothing to choose between");
  const old = await Promise.all(PERSONAL_TABLES.map(async (t) => [t, (await accountRows(api, userId, t, account.id)).filter((r) => r.deleted_at === null)] as const));
  const shared = new Map((await api.machines()).map((m) => [m.machine_id, m.id]));

  const writes: { table: TableName; op: OutboxEntry["op"]; rows: LocalRow[] }[] = [
    { table: "profiles", op: "upsert", rows: [phoneProfileInAccount(guest, account, now) as unknown as LocalRow] },
  ];
  for (const [table, rows] of old) writes.push({ table, op: "delete", rows: rows.map((r) => ({ ...r, deleted_at: now, updated_at: now })) });
  // `updated_at` is now for the phone's rows too: another phone only asks for recent changes, and these are new to it.
  const mine = async (t: TableName) => ((await db.table(t).toArray()) as LocalRow[]).filter((r) => r.deleted_at === null).map((r): LocalRow => ({ ...r, updated_at: now }));
  for (const table of PERSONAL_TABLES) writes.push({ table, op: "upsert", rows: (await mine(table)).map((r) => ({ ...r, profile_id: account.id })) });
  // One row per machine: take the id the account already uses for it.
  writes.push({ table: "gym_machines", op: "upsert", rows: (await mine("gym_machines")).map((r) => ({ ...r, id: shared.get(r.machine_id as string) ?? r.id })) });

  const to = new SideQuestDB(dbNameFor(userId));
  await to.open();
  try {
    await to.transaction("rw", to.tables, async () => {
      for (const t of to.tables) await t.clear(); // a half-done earlier try
      for (const { table, op, rows } of writes) {
        await to.table(table).bulkPut(rows);
        await to.outbox.bulkAdd(rows.map((r) => ({ id: crypto.randomUUID(), table, row_id: r.id, op, payload: r, created_at: now })));
      }
    });
  } finally {
    to.close();
  }
  db.close();
  await SideQuestDB.delete(BASE_DB_NAME);
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, userId);
}

/** Logout: delete this account's database from the phone so the next person sees nothing (cp07). */
export async function forgetAccount(): Promise<void> {
  const current = activeAccount();
  localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
  db.close();
  if (current) await SideQuestDB.delete(dbNameFor(current));
}
