import { fireEvent, render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Profile } from "../data/types";
import { AvatarMenu } from "./AvatarMenu";

const m = vi.hoisted(() => ({ signedIn: false, signOut: vi.fn() }));
vi.mock("../data/syncRunner", () => ({ signOut: m.signOut, syncState: () => ({ signedIn: m.signedIn }) }));

const profile = { id: "p1", display_name: "Rina", avatar: null } as unknown as Profile;
const open = () => render(() => <AvatarMenu profile={profile} />);

beforeEach(() => {
  m.signedIn = true;
  m.signOut.mockReset().mockResolvedValue({ ok: true, left: 0 });
});

describe("sign out in the avatar menu", () => {
  test("is not there for a guest", () => {
    m.signedIn = false;
    expect(open().queryByRole("button", { name: "Sign out" })).toBeNull();
  });

  test("signs out on one tap", () => {
    fireEvent.click(open().getByRole("button", { name: "Sign out" }));
    expect(m.signOut).toHaveBeenCalledWith(false);
  });

  test("warns first when changes are unsent", async () => {
    m.signOut.mockResolvedValueOnce({ ok: false, left: 3 });
    const { getByRole, findByText } = open();
    fireEvent.click(getByRole("button", { name: "Sign out" }));
    expect(await findByText(/3 changes haven't been sent/)).toBeTruthy();
    fireEvent.click(getByRole("button", { name: "Sign out anyway" }));
    expect(m.signOut).toHaveBeenLastCalledWith(true);
  });
});
