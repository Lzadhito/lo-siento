// AI estimate limits (docs/LAUNCH.md, assumed numbers). Set as function secrets to change them.
export const DEFAULT_AI_DAILY_LIMIT = 10;
export const DEFAULT_AI_GLOBAL_DAILY_LIMIT = 200;

const limit = (raw: string | undefined, fallback: number) => {
  const n = Number(raw);
  return raw?.trim() && Number.isInteger(n) && n >= 0 ? n : fallback;
};

/** A missing or mistyped secret falls back to the default, so a typo never means "no limit". 0 turns estimates off. */
export function aiLimits(env: (key: string) => string | undefined): { daily_limit: number; global_limit: number } {
  return {
    daily_limit: limit(env("AI_DAILY_LIMIT"), DEFAULT_AI_DAILY_LIMIT),
    global_limit: limit(env("AI_GLOBAL_DAILY_LIMIT"), DEFAULT_AI_GLOBAL_DAILY_LIMIT),
  };
}
