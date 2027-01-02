import { fireEvent, within } from "@solidjs/testing-library";
import { flush } from "solid-js";

/** Full body and Functional share a card with a Quick and a Split button. */
const ways: Record<string, string> = {
  "Full body": "Full body, Quick, 2 days a week",
  "Full body split": "Full body, Split, 4 days a week",
  Functional: "Functional, Quick, 2-3 days a week",
  "Functional split": "Functional, Split, 4 days a week",
};

/** A card in the Packages sheet on Today, which opens first when it isn't open. The sheet is outside the app's container. */
export function packageCard(name: string) {
  const page = within(document.body);
  if (!page.queryByRole("dialog", { name: "Pick a package" })) {
    fireEvent.click(page.getByRole("button", { name: "Packages" }));
    flush();
  }
  return within(page.getByRole("dialog", { name: "Pick a package" })).getByRole("button", { name: ways[name] ?? name }) as HTMLButtonElement;
}

/** What today is, as the sheet highlights it. */
export const isPicked = (name: string) => packageCard(name).getAttribute("aria-pressed") === "true";

export function pickPackage(name: string) {
  fireEvent.click(packageCard(name));
  flush();
}
