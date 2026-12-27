import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../../data/db";
import { list } from "../../data/repo";
import { ProfileForm } from "./ProfileForm";

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

type Utils = ReturnType<typeof render>;

function fill(u: Utils, values: Partial<Record<"Nickname" | "Birth year" | "Height (cm)" | "Weight (kg)" | "Sessions per week", string>>) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.input(u.getByLabelText(label), { target: { value } });
    flush();
  }
}

// Solid 2.0 applies signal writes on the next flush. A real person taps slower than that; tests must flush.
function pickSex(u: Utils, value: "M" | "F") {
  fireEvent.change(u.getByLabelText("Sex"), { target: { value } });
  flush();
}

const complete = { "Birth year": "1993", "Height (cm)": "153", "Weight (kg)": "65", "Sessions per week": "2" };

const submit = (u: Utils, name = "Save and start") => {
  flush();
  fireEvent.click(u.getByRole("button", { name }));
};

describe("setup form", () => {
  test("missing fields are pointed out and nothing is saved", async () => {
    const onSaved = vi.fn();
    const u = render(() => <ProfileForm submitLabel="Save and start" onSaved={onSaved} />);
    submit(u);
    expect(await u.findByText("Add a nickname")).toBeTruthy();
    expect(u.getByText("Pick one", { selector: "p" })).toBeTruthy();
    expect(u.getByText("Add your birth year")).toBeTruthy();
    expect(u.getByText("Add your height")).toBeTruthy();
    expect(u.getByText("Add your weight")).toBeTruthy();
    expect(u.getByText("How many sessions a week?")).toBeTruthy();
    expect(await list("profiles")).toHaveLength(0);
    expect(onSaved).not.toHaveBeenCalled();
  });

  test("an invalid birth year is rejected with a reason", async () => {
    const u = render(() => <ProfileForm submitLabel="Save and start" />);
    fill(u, { Nickname: "Rina", ...complete, "Birth year": String(new Date().getFullYear() + 1) });
    pickSex(u, "F");
    submit(u);
    expect(await u.findByText("That year hasn't happened yet")).toBeTruthy();
    expect(await list("profiles")).toHaveLength(0);
  });

  test("the pregnant/breastfeeding toggle shows only for female", async () => {
    const u = render(() => <ProfileForm submitLabel="Save and start" />);
    expect(u.queryByLabelText("Pregnant or breastfeeding")).toBeNull();
    pickSex(u, "F");
    expect(await u.findByLabelText("Pregnant or breastfeeding")).toBeTruthy();
    pickSex(u, "M");
    await waitFor(() => expect(u.queryByLabelText("Pregnant or breastfeeding")).toBeNull());
  });

  test("a valid form saves a hidden-by-default profile on the phone", async () => {
    const onSaved = vi.fn();
    const u = render(() => <ProfileForm submitLabel="Save and start" onSaved={onSaved} />);
    fill(u, { Nickname: "Rina", ...complete });
    pickSex(u, "F");
    fireEvent.click(u.getByLabelText("Pregnant or breastfeeding"));
    flush();
    submit(u);
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const [saved] = await list("profiles");
    expect(saved!.who).toBeUndefined();
    expect(saved).toMatchObject({
      display_name: "Rina",
      sex: "F",
      birth_year: 1993,
      height_cm: 153,
      weight_kg: 65,
      sessions_per_week: 2,
      activity_factor: 1.375,
      is_pregnant_or_breastfeeding: true,
      share_with_partner: false,
      user_id: null,
    });
  });

  test("the name field starts empty, with no one prefilled", () => {
    const u = render(() => <ProfileForm submitLabel="Save and start" />);
    expect((u.getByLabelText("Nickname") as HTMLInputElement).value).toBe("");
  });
});

describe("edit form", () => {
  test("changing weight saves it and leaves the other fields alone", async () => {
    const first = render(() => <ProfileForm submitLabel="Save and start" />);
    fill(first, { Nickname: "Budi", ...complete, "Birth year": "1990", "Height (cm)": "167", "Weight (kg)": "76", "Sessions per week": "3" });
    pickSex(first, "M");
    submit(first);
    await waitFor(async () => expect(await list("profiles")).toHaveLength(1));
    const [original] = await list("profiles");
    first.unmount();

    const onSaved = vi.fn();
    const u = render(() => <ProfileForm initial={original} submitLabel="Save" onSaved={onSaved} />);
    expect((u.getByLabelText("Weight (kg)") as HTMLInputElement).value).toBe("76");
    fill(u, { "Weight (kg)": "74.5" });
    submit(u, "Save");
    await waitFor(() => expect(onSaved).toHaveBeenCalled());

    const rows = await list("profiles");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: original!.id, weight_kg: 74.5, height_cm: 167, birth_year: 1990, display_name: "Budi" });
    expect(rows[0]!.updated_at >= original!.updated_at).toBe(true);
    expect(rows[0]!.created_at).toBe(original!.created_at);
  });

  test("editing uses the same validation", async () => {
    const first = render(() => <ProfileForm submitLabel="Save and start" />);
    fill(first, { Nickname: "Budi", ...complete });
    pickSex(first, "M");
    submit(first);
    await waitFor(async () => expect(await list("profiles")).toHaveLength(1));
    const [original] = await list("profiles");
    first.unmount();

    const u = render(() => <ProfileForm initial={original} submitLabel="Save" />);
    fill(u, { "Birth year": "" });
    submit(u, "Save");
    expect(await u.findByText("Add your birth year")).toBeTruthy();
    expect((await list("profiles"))[0]!.birth_year).toBe(1993);
  });

  test("a recommended level is preselected and can be changed", async () => {
    const u = render(() => <ProfileForm submitLabel="Save and start" />);
    fill(u, { Nickname: "Sam", ...complete });
    pickSex(u, "M");
    expect(u.getByText("Recommended")).toBeTruthy();
    fireEvent.click(u.getByLabelText(/Just starting/));
    flush();
    submit(u);
    await waitFor(async () => expect(await list("profiles")).toHaveLength(1));
    expect((await list("profiles"))[0]?.tier).toBe("tier_2");
    expect((await list("profiles"))[0]?.level).toBe("starting");
  });

  test("a profile without a tier saves with the recommended one", async () => {
    const u = render(() => <ProfileForm submitLabel="Save and start" />);
    fill(u, { Nickname: "Sam", ...complete });
    pickSex(u, "F");
    submit(u);
    await waitFor(async () => expect((await list("profiles"))[0]?.tier).toBe("tier_2"));
  });
});
