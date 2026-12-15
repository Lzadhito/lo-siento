import { createSignal, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { recommendTier, TIERS } from "../../domain/profile/tier";
import { steadyStart } from "../progress/copy";
import { makeProfileSchema } from "./profileSchema";
import { saveProfile } from "./profileStore";

type Props = {
  /** Present when editing. */
  initial?: Profile;
  submitLabel: string;
  onSaved?: () => void;
};

const num = (s: string) => (s.trim() === "" ? undefined : Number(s));

export function ProfileForm(props: Props) {
  const initial = props.initial;
  const [name, setName] = createSignal(initial?.display_name ?? "");
  const [sex, setSex] = createSignal<string>(initial?.sex ?? "");
  const [birthYear, setBirthYear] = createSignal(initial ? String(initial.birth_year) : "");
  const [height, setHeight] = createSignal(initial ? String(initial.height_cm) : "");
  const [weight, setWeight] = createSignal(initial ? String(initial.weight_kg) : "");
  const [sessions, setSessions] = createSignal(initial ? String(initial.sessions_per_week) : "");
  const [tier, setTier] = createSignal<string>(initial?.tier ?? "");
  const [pregnant, setPregnant] = createSignal(initial?.is_pregnant_or_breastfeeding ?? false);
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [saving, setSaving] = createSignal(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const result = makeProfileSchema(new Date().getFullYear()).safeParse({
      who: initial?.who,
      display_name: name(),
      sex: sex() || undefined,
      birth_year: num(birthYear()),
      height_cm: num(height()),
      weight_kg: num(weight()),
      sessions_per_week: num(sessions()),
      tier: tier() || (sex() === "M" || sex() === "F" ? recommendTier(sex() as "M" | "F") : undefined),
      activity_factor: initial?.activity_factor,
      is_pregnant_or_breastfeeding: pregnant(),
      share_with_partner: initial?.share_with_partner,
    });
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await saveProfile(result.data, initial?.id);
      props.onSaved?.();
    } finally {
      setSaving(false);
    }
  }

  const field = (id: string, label: string, control: unknown) => (
    <fieldset class="fieldset">
      <label class="fieldset-legend" for={id}>
        {label}
      </label>
      {control as never}
      <Show when={errors()[id]}>
        <p class="label text-error" role="alert">
          {errors()[id]}
        </p>
      </Show>
    </fieldset>
  );

  return (
    <form class="flex flex-col gap-1" onSubmit={submit} novalidate>
      {field(
        "display_name",
        "Name",
        <input id="display_name" class="input input-lg w-full" value={name()} onInput={(e) => setName(e.currentTarget.value)} />,
      )}
      {field(
        "sex",
        "Sex",
        <select id="sex" class="select select-lg w-full" value={sex()} onChange={(e) => setSex(e.currentTarget.value)}>
          <option value="" disabled>
            Pick one
          </option>
          <option value="M">Male</option>
          <option value="F">Female</option>
        </select>,
      )}
      {field(
        "birth_year",
        "Birth year",
        <input id="birth_year" class="input input-lg w-full" inputmode="numeric" placeholder="e.g. 1992" value={birthYear()} onInput={(e) => setBirthYear(e.currentTarget.value)} />,
      )}
      {field(
        "height_cm",
        "Height (cm)",
        <input id="height_cm" class="input input-lg w-full" inputmode="decimal" value={height()} onInput={(e) => setHeight(e.currentTarget.value)} />,
      )}
      {field(
        "weight_kg",
        "Weight (kg)",
        <input id="weight_kg" class="input input-lg w-full" inputmode="decimal" value={weight()} onInput={(e) => setWeight(e.currentTarget.value)} />,
      )}
      {field(
        "sessions_per_week",
        "Sessions per week",
        <input id="sessions_per_week" class="input input-lg w-full" inputmode="numeric" value={sessions()} onInput={(e) => setSessions(e.currentTarget.value)} />,
      )}
      {field(
        "tier",
        "Starting weights",
        <div class="flex flex-col gap-2">
          <p class="text-sm opacity-70">{steadyStart}</p>
          {TIERS.map((t) => {
            const picked = () => (tier() || (sex() === "M" || sex() === "F" ? recommendTier(sex() as "M" | "F") : "")) === t.id;
            const recommended = () => (sex() === "M" || sex() === "F") && recommendTier(sex() as "M" | "F") === t.id;
            return (
              <label class="label cursor-pointer items-start justify-start gap-3 whitespace-normal rounded-box border border-base-300 p-3 text-base-content">
                <input type="radio" name="tier" class="radio mt-0.5 shrink-0" checked={picked()} onChange={() => setTier(t.id)} />
                <span>
                  <strong>{t.label}</strong>
                  <Show when={recommended()}> <span class="badge badge-primary badge-sm">Recommended</span></Show>
                  <br />
                  <span class="text-sm opacity-70">{t.why}</span>
                </span>
              </label>
            );
          })}
        </div>,
      )}
      <Show when={sex() === "F"}>
        <label class="label cursor-pointer justify-between gap-3 whitespace-normal py-3 text-base-content">
          <span>Pregnant or breastfeeding</span>
          <input type="checkbox" class="toggle shrink-0" checked={pregnant()} onChange={(e) => setPregnant(e.currentTarget.checked)} />
        </label>
      </Show>
      <button type="submit" class="btn btn-primary btn-lg mt-4 w-full" disabled={saving()}>
        {props.submitLabel}
      </button>
    </form>
  );
}
