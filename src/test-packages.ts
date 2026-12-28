import { fireEvent, within } from "@solidjs/testing-library";
import { flush } from "solid-js";

/** A card in the Packages sheet on Today, which opens first when it isn't open. The sheet is outside the app's container. */
export function packageCard(name: string) {
  const page = within(document.body);
  if (!page.queryByRole("dialog", { name: "Pick a package" })) {
    fireEvent.click(page.getByRole("button", { name: "Packages" }));
    flush();
  }
  return within(page.getByRole("dialog", { name: "Pick a package" })).getByRole("button", { name }) as HTMLButtonElement;
}

/** What today is, as the sheet highlights it. */
export const isPicked = (name: string) => packageCard(name).getAttribute("aria-pressed") === "true";

export function pickPackage(name: string) {
  fireEvent.click(packageCard(name));
  flush();
}
