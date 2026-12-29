import { describe, expect, test, vi } from "vitest";
import { istiqamahEmail, sinceDay } from "./istiqamah";

const project = { url: "https://istiqamah.test", anonKey: "anon" };
const answer = (status: number, body: unknown = {}) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
const google = (data: object) => ({ email: "typed@example.com", identities: [{ provider: "google", identity_data: data }] });

describe("istiqamahEmail", () => {
  test("asks Istiqamah about the token and returns the verified Google email", async () => {
    const get = answer(200, google({ email: "Ann@Example.com", email_verified: true }));
    expect(await istiqamahEmail(project, "Bearer t", get)).toBe("ann@example.com");
    expect(get).toHaveBeenCalledWith("https://istiqamah.test/auth/v1/user", { headers: { apikey: "anon", Authorization: "Bearer t" } });
  });

  test("no token, a refused token, an unverified email or no Google account: nobody", async () => {
    const never = answer(200);
    expect(await istiqamahEmail(project, null, never)).toBeNull();
    expect(never).not.toHaveBeenCalled();
    expect(await istiqamahEmail(project, "Bearer t", answer(401))).toBeNull();
    expect(await istiqamahEmail(project, "Bearer t", answer(403))).toBeNull();
    expect(await istiqamahEmail(project, "Bearer t", answer(200, google({ email: "a@example.com", email_verified: false })))).toBeNull();
    expect(await istiqamahEmail(project, "Bearer t", answer(200, { email: "a@example.com", identities: [{ provider: "email", identity_data: { email: "a@example.com", email_verified: true } }] }))).toBeNull();
  });

  test("Istiqamah being down is an error, not a refusal", async () => {
    await expect(istiqamahEmail(project, "Bearer t", answer(503))).rejects.toThrow("503");
  });
});

test("sinceDay goes back a month at most and ignores anything that isn't a date", () => {
  const now = Date.parse("2026-12-29T03:00:00Z");
  expect(sinceDay("2026-12-15", now)).toBe("2026-12-15");
  for (const bad of [null, "", "yesterday", "2026-99-99", "2020-01-01"]) expect(sinceDay(bad, now)).toBe("2026-11-28");
});
