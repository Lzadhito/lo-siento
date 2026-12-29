import type { BrowserContext, Route } from "@playwright/test";

type Row = Record<string, unknown> & { id: string; user_id?: string; updated_at: string };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const TIMES = /_at$/;

type User = { id: string; email: string; aud: string; role: string; app_metadata: object; user_metadata: object; created_at: string };
const account = (id: string, email: string): User => ({ id, email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-12-01T00:00:00Z" });

/**
 * Just enough of Supabase for sign-in and sync: Google always says yes (or cancels), rows live in memory and can be
 * shared by several browsers. Like the real one it allows one profile per account and writes times as "+00:00".
 */
export class FakeSupabase {
  tables = new Map<string, Map<string, Row>>();
  user = account("11111111-1111-4111-8111-111111111111", "sam@example.com");
  /** A second account for the friends tests. With `friends` on, the two are friends. */
  other = account("22222222-2222-4222-8222-222222222222", "bo@example.com");
  friends = false;
  /** A follow request between the two: who asked, and whether it was turned down. Accepting it sets `friends`. */
  request: { from: string; declined: boolean } | null = null;
  googleSays: "yes" | "cancel" = "yes";
  /** What a database function answers; the rest answer from the two accounts, or with an empty list. */
  rpc: Record<string, unknown> = {};
  /** Hold every data answer until released, to see the waiting screen. */
  hold: Promise<void> | null = null;

  rows(table: string): Row[] {
    return [...(this.tables.get(table)?.values() ?? [])];
  }

  /** `user`: who signs in on this phone. */
  async attach(context: BrowserContext, user: User = this.user): Promise<void> {
    await context.route("https://supabase.test/**", (route) => this.answer(route, user));
  }

  /** What the friend functions return to `me`: the same rules as the database, checked for real in supabase/tests/rls.sql. */
  private friendAnswer(name: string, me: User): unknown {
    const friend = me.id === this.user.id ? this.other : this.user;
    const profile = this.rows("profiles").find((p) => p.user_id === friend.id);
    if (!profile) return [];
    const who = { user_id: friend.id, display_name: profile.display_name };
    if (name === "my_friends" && !this.friends && this.request && (this.request.from === me.id || !this.request.declined)) {
      return [{ ...who, friendship_id: "f1", avatar: profile.avatar ?? null, status: this.request.from === me.id ? "requested" : "pending", since: profile.created_at }];
    }
    if (!this.friends) return [];
    if (name === "my_friends") return [{ ...who, friendship_id: "f1", avatar: profile.avatar ?? null, status: "active", since: profile.created_at }];
    if (name === "friend_progress") return { display_name: profile.display_name, shared: false };
    if (name === "friend_feed" && profile.share_with_friends) {
      return this.rows("workout_sessions").filter((s) => s.user_id === friend.id && s.finished_at && !s.deleted_at).map((s) => ({ ...who, session_id: s.id, template: s.template, variant: s.variant, finished_at: s.finished_at, exercises: 6, sets: 18 }));
    }
    if (name === "friend_level_ups" && profile.share_with_friends && profile.share_progress) {
      return this.rows("workout_sessions").filter((s) => s.user_id === friend.id && s.finished_at && s.level_ups).map((s) => ({ session_id: s.id, user_id: friend.id, level_ups: s.level_ups }));
    }
    if (name === "friend_quiet" && profile.share_with_friends && profile.share_quiet !== false) {
      const day = (t: number) => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);
      const last = this.rows("workout_sessions").filter((s) => s.user_id === friend.id && s.finished_at).map((s) => day(Date.parse(String(s.finished_at)))).sort().at(-1);
      return last && last <= day(Date.now() - 4 * 86_400_000) ? [{ user_id: friend.id, last_day: last }] : [];
    }
    if (name === "friend_moves" && profile.share_with_friends && profile.share_classes_with_friends) {
      return this.rows("class_logs")
        .filter((c) => c.user_id === friend.id && !c.deleted_at)
        .map((c) => ({ ...who, session_id: c.id, kind: ["walk", "bike", "elliptical"].includes(String(c.class_type)) ? c.class_type : "class", finished_at: c.done_at }));
    }
    if (name === "together_days") {
      const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
      const trained = (id: string) => {
        const p = this.rows("profiles").find((r) => r.user_id === id);
        return !!p?.share_with_friends && !!p.share_classes_with_friends && this.rows("class_logs").some((c) => c.user_id === id && !c.deleted_at && c.done_on === today && Number(c.duration_min) >= 15);
      };
      return trained(me.id) && trained(friend.id) ? [{ ...who, day: today }] : [];
    }
    return [];
  }

  private async answer(route: Route, user: User): Promise<void> {
    const req = route.request();
    const url = new URL(req.url());
    const json = (body: unknown, status = 200) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    if (url.pathname === "/auth/v1/authorize") {
      const back = url.searchParams.get("redirect_to")!;
      const now = Math.floor(Date.now() / 1000);
      const part = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
      const token = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: user.id, exp: now + 3600, iat: now, aud: "authenticated" })}.${part({})}`;
      const to = this.googleSays === "yes"
        ? `${back}#access_token=${token}&expires_in=3600&expires_at=${now + 3600}&refresh_token=r&token_type=bearer`
        : `${back}?error=access_denied&error_description=The+user+denied+access`;
      return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(to)})</script>` });
    }
    if (url.pathname === "/auth/v1/user") return json(user);
    if (url.pathname.startsWith("/auth/")) return json({});
    if (this.hold) await this.hold;
    if (url.pathname.startsWith("/rest/v1/rpc/")) {
      const name = url.pathname.split("/").at(-1)!;
      if (name === "answer_poke") {
        const { p_poke, p_answer } = req.postDataJSON() as { p_poke: string; p_answer: string };
        const q = this.tables.get("pokes")?.get(p_poke);
        if (q && q.to_user === user.id && !q.answer) Object.assign(q, { answer: p_answer, updated_at: new Date().toISOString().replace("Z", "+00:00") });
        return route.fulfill({ status: 204, headers: cors });
      }
      const body = (req.postDataJSON() ?? {}) as Record<string, string>;
      const invites = this.tables.get("train_invites") ?? new Map<string, Row>();
      this.tables.set("train_invites", invites);
      if (name === "invite_to_train") {
        const id = `i${invites.size + 1}`;
        invites.set(id, { id, updated_at: "", from_user: user.id, to_user: body.p_users![0], kind: body.p_kind, day: body.p_day, part: body.p_part, answer: null });
        return json([id]);
      }
      if (name === "answer_train_invite") return json(!!Object.assign(invites.get(body.p_id!)!, { answer: body.p_answer }));
      if (name === "cancel_train_invite") return json(invites.delete(body.p_id!));
      if (name === "my_train_invites") return json([...invites.values()].filter((i) => [i.from_user, i.to_user].includes(user.id)).map((i) => ({ ...i, mine: i.from_user === user.id, user_id: i.from_user === user.id ? i.to_user : i.from_user })));
      const races = this.tables.get("races") ?? new Map<string, Row>();
      this.tables.set("races", races);
      if (name === "start_race") {
        const id = `r${races.size + 1}`;
        races.set(id, { id, updated_at: "", from_user: user.id, to_user: body.p_user, goal: body.p_goal, proposed_by: user.id, started_on: null });
        return json(id);
      }
      if (name === "answer_race") {
        const race = races.get(body.p_id!);
        if (body.p_action === "leave") return json(races.delete(body.p_id!));
        if (!race || race.proposed_by === user.id || race.started_on) return json(false);
        Object.assign(race, body.p_action === "yes" ? { started_on: "2026-12-01" } : { goal: body.p_goal, proposed_by: user.id });
        return json(true);
      }
      if (name === "my_races") {
        return json([...races.values()].map((r) => {
          const mine = r.from_user === user.id;
          const [a, b] = [Number(r.from_count ?? 0), Number(r.to_count ?? 0)];
          const [me, them] = mine ? [a, b] : [b, a];
          const result = me >= Number(r.goal) ? "me" : them >= Number(r.goal) ? "them" : null;
          return { id: r.id, user_id: mine ? r.to_user : r.from_user, goal: r.goal, my_turn: !r.started_on && r.proposed_by !== user.id, started_on: r.started_on, mine: me, theirs: them, finished_on: result && "2026-12-20", result };
        }));
      }
      if (name === "friend_workout") {
        const s = this.rows("workout_sessions").find((r) => r.id === body.p_session);
        const c = this.rows("class_logs").find((r) => r.id === body.p_session);
        const lifts = this.rows("profiles").find((p) => p.user_id === s?.user_id)?.share_progress ? { lifts: [{ kg: 40, reps: 12 }, { kg: 40, reps: 12 }, { kg: 42.5, reps: 10 }] } : {};
        return json(s ? { exercises: ["leg_press", "chest_press", "lat_pulldown"].map((exercise_id) => ({ exercise_id, sets: 3, ...lifts })) } : c ? { type: c.class_type, minutes: c.duration_min } : null);
      }
      const args = (req.postDataJSON() ?? {}) as { p_query?: string; p_accept?: boolean };
      if (name === "find_people") {
        const q = args.p_query!.trim().toLowerCase();
        return json(this.rows("profiles").filter((p) => p.user_id !== user.id && String(p.display_name).toLowerCase().includes(q)).map((p) => ({ user_id: p.user_id, display_name: p.display_name, avatar: p.avatar ?? null })));
      }
      if (["follow_user", "respond_friend", "unfriend"].includes(name)) {
        if (name === "follow_user") this.request = { from: user.id, declined: false };
        else if (name === "unfriend") [this.friends, this.request] = [false, null];
        else if (args.p_accept) this.friends = true;
        else this.request!.declined = true;
        return route.fulfill({ status: 204, headers: cors });
      }
      return json(this.rpc[name] ?? this.friendAnswer(name, user));
    }

    const table = url.pathname.replace("/rest/v1/", "");
    const store = this.tables.get(table) ?? new Map<string, Row>();
    this.tables.set(table, store);
    if (req.method() === "POST") {
      for (const row of [req.postDataJSON()].flat() as Row[]) {
        if (table === "profiles" && [...store.values()].some((r) => r.user_id === row.user_id && r.id !== row.id)) {
          return json({ message: 'duplicate key value violates unique constraint "profiles_user_id_key"' }, 409);
        }
        const old = store.get(row.id);
        if (old && Date.parse(old.updated_at) > Date.parse(row.updated_at)) continue;
        const saved = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, TIMES.test(k) && typeof v === "string" ? v.replace("Z", "+00:00") : v]));
        store.set(row.id, { ...old, ...saved } as Row);
      }
      return route.fulfill({ status: 201, headers: cors });
    }
    let rows = [...store.values()];
    const owner = url.searchParams.get("user_id")?.replace("eq.", "");
    const since = url.searchParams.get("updated_at")?.replace("gte.", "");
    if (owner) rows = rows.filter((r) => r.user_id === owner);
    if (since) rows = rows.filter((r) => Date.parse(r.updated_at) >= Date.parse(since));
    const from = Number(url.searchParams.get("offset") ?? 0);
    return json(rows.slice(from, from + Number(url.searchParams.get("limit") ?? 1000)));
  }
}
