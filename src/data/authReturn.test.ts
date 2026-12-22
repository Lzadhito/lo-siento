import { expect, test } from "vitest";
import { parseAuthReturn } from "./authReturn";

const parse = (search: string, hash = "") => parseAuthReturn({ search, hash });

test("a normal open is not a return from Google", () => expect(parse("?x=1")).toEqual({ returning: false, problem: null }));
test("a session in the hash or a code means signing in", () => {
  expect(parse("", "#access_token=t&refresh_token=r")).toEqual({ returning: true, problem: null });
  expect(parse("?code=abc")).toEqual({ returning: true, problem: null });
});
test("closing Google's screen reads as cancelled, in the query or the hash", () => {
  expect(parse("?error=access_denied&error_description=The+user+denied")).toEqual({ returning: true, problem: "cancelled" });
  expect(parse("", "#error=access_denied").problem).toBe("cancelled");
});
test("offline and server errors", () => {
  expect(parse("?error=offline").problem).toBe("offline");
  expect(parse("?error=server_error&error_description=Database+error").problem).toBe("other");
});
