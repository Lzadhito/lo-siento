/** Columns every stored row has. Ids are created on the device so rows can be written offline. */
export interface BaseRow {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type NewRow<T extends BaseRow> = Omit<T, keyof BaseRow> & Partial<BaseRow>;

export type Clock = () => Date;

const iso = (d: Date) => d.toISOString();

/** Stamp a row for saving. Keeps id/created_at on update; updated_at always moves forward. */
export function stamp<T extends BaseRow>(input: NewRow<T>, existing: T | undefined, clock: Clock): T {
  const now = iso(clock());
  if (!existing) {
    return { ...input, id: input.id ?? crypto.randomUUID(), created_at: now, updated_at: now, deleted_at: null } as T;
  }
  const updated_at = now > existing.updated_at ? now : iso(new Date(Date.parse(existing.updated_at) + 1));
  return { ...existing, ...input, id: existing.id, created_at: existing.created_at, updated_at, deleted_at: input.deleted_at ?? null } as T;
}
