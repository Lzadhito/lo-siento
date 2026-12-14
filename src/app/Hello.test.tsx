import { render } from "@solidjs/testing-library";
import { expect, test } from "vitest";
import { Hello } from "./Hello";

test("Hello shows the app name and a button", () => {
  const { getByRole } = render(() => <Hello />);
  expect(getByRole("heading", { name: "Lo Siento" })).toBeTruthy();
  expect(getByRole("button", { name: "Let's go" })).toBeTruthy();
});
