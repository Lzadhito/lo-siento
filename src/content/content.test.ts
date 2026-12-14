import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALLOWED_EXERCISE_IDS, BANNED_MOVEMENTS } from './allowed';
import { exerciseById, exercises } from './exercises';
import { sessionA, sessionB } from './program';
import { choice, exerciseIdSchema, exerciseSchema, loadSchema, sessionSchema, TIERS } from './schema';

const good = exerciseById.leg_press;

describe('schemas reject bad content', () => {
  it('rejects a load exercise without a why line', () => {
    const { why: _why, ...rest } = good;
    const r = exerciseSchema.safeParse(rest);
    expect(r.success).toBe(false);
  });
  it('rejects a load exercise without technique cues', () => {
    expect(exerciseSchema.safeParse({ ...good, cues: [] }).success).toBe(false);
  });
  it('rejects a rep range with min above max', () => {
    expect(exerciseSchema.safeParse({ ...good, target: { kind: 'reps', min: 12, max: 10 } }).success).toBe(false);
  });
  it('rejects an unknown target kind', () => {
    expect(exerciseSchema.safeParse({ ...good, target: { kind: 'minutes', value: 5 } }).success).toBe(false);
  });
  it('rejects a recommendation that is not among the options', () => {
    expect(choice(loadSchema).safeParse({ recommended: 5, options: [10], why: 'x' }).success).toBe(false);
  });
  it('rejects repeated options and empty reasons', () => {
    expect(choice(loadSchema).safeParse({ recommended: 5, options: [5, 5], why: 'x' }).success).toBe(false);
    expect(choice(loadSchema).safeParse({ recommended: 5, options: [5], why: '' }).success).toBe(false);
  });
  it('accepts a valid choice', () => {
    expect(choice(loadSchema).safeParse({ recommended: 'bodyweight', options: ['bodyweight', 4], why: 'x' }).success).toBe(true);
  });
});

describe('allowed exercises (docs/CONTENT.md)', () => {
  it('has exactly the allowed exercises, once each', () => {
    const ids = exercises.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...ALLOWED_EXERCISE_IDS].sort());
  });
  it('every exercise passes its schema', () => {
    for (const e of exercises) {
      const r = exerciseSchema.safeParse(e);
      expect(r.success, `${e.id}: ${r.success ? '' : r.error.message}`).toBe(true);
    }
  });
  it('rejects an exercise that is not in the allowed list', () => {
    expect(exerciseIdSchema.safeParse('barbell_deadlift').success).toBe(false);
    expect(exerciseSchema.safeParse({ ...good, id: 'barbell_deadlift' }).success).toBe(false);
    expect(sessionSchema.safeParse({ ...sessionA, warmup: 'russian_twist' }).success).toBe(false);
  });
  it('contains no movement banned for the first 4 weeks', () => {
    for (const e of exercises) {
      const text = `${e.id} ${e.name}`.toLowerCase();
      for (const banned of BANNED_MOVEMENTS) {
        expect(text, `${e.id} matches banned "${banned}" (see docs/CONTENT.md)`).not.toContain(banned);
      }
    }
  });
});

describe('sessions', () => {
  it('both pass their schema', () => {
    expect(sessionSchema.safeParse(sessionA).success).toBe(true);
    expect(sessionSchema.safeParse(sessionB).success).toBe(true);
  });
  it('Session A order, with the hinge slot as a choice of two separate exercises', () => {
    expect(sessionA.slots.map((s) => s.recommended)).toEqual(['leg_press', 'chest_press', 'lat_pulldown', 'glute_bridge', 'farmer_carry']);
    const hinge = sessionA.slots[3]!;
    expect(hinge.recommended).toBe('glute_bridge');
    expect(hinge.options).toEqual(['glute_bridge', 'hip_thrust']);
    expect(exerciseById.glute_bridge.id).not.toBe(exerciseById.hip_thrust.id);
  });
  it('Session B order', () => {
    expect(sessionB.slots.map((s) => s.recommended)).toEqual(['goblet_squat', 'shoulder_press', 'cable_row', 'leg_curl', 'suitcase_carry']);
  });
  it('shares warm-up, McGill Big 3 and a cardio choice', () => {
    for (const s of [sessionA, sessionB]) {
      expect(s.warmup).toBe('easy_bike');
      expect(s.core).toEqual(['curl_up', 'side_plank_knees', 'bird_dog']);
      expect(s.cardio.options).toEqual(['zone2_bike', 'incline_walk']);
    }
  });
  it('every slot option is a real exercise and every recommendation is one of its options', () => {
    for (const s of [sessionA, sessionB]) {
      for (const slot of s.slots) {
        expect(slot.options).toContain(slot.recommended);
        for (const id of slot.options) expect(exerciseById[id]).toBeDefined();
      }
    }
  });
});

describe('targets', () => {
  it('farmer carry is 3 sets of 30 seconds per hand', () => {
    expect(exerciseById.farmer_carry.target).toEqual({ kind: 'seconds', seconds: 30, sets: 3, per: 'hand' });
  });
  it('suitcase carry is 3 sets of 20 seconds per side', () => {
    expect(exerciseById.suitcase_carry.target).toEqual({ kind: 'seconds', seconds: 20, sets: 3, per: 'side' });
  });
  it('weighted lifts are 10-12 reps', () => {
    expect(exerciseById.leg_press.target).toMatchObject({ kind: 'reps', min: 10, max: 12 });
  });
});

describe('starting loads by tier', () => {
  const load = (id: keyof typeof exerciseById, tier: (typeof TIERS)[number]) => exerciseById[id].start_load?.[tier];

  it('every load exercise has both tiers', () => {
    for (const e of exercises.filter((x) => x.kind === 'load')) {
      for (const tier of TIERS) expect(load(e.id, tier), `${e.id} ${tier}`).toBeDefined();
    }
  });
  it('matches docs/CONTENT.md', () => {
    const rec = (id: keyof typeof exerciseById) => TIERS.map((t) => load(id, t)?.recommended);
    expect(rec('leg_press')).toEqual([40, 20]);
    expect(rec('chest_press')).toEqual([20, 10]);
    expect(rec('lat_pulldown')).toEqual([30, 15]);
    expect(rec('farmer_carry')).toEqual([10, 6]);
    expect(rec('shoulder_press')).toEqual([10, 5]);
    expect(rec('cable_row')).toEqual([25, 15]);
    expect(rec('leg_curl')).toEqual([15, 10]);
    expect(rec('suitcase_carry')).toEqual([8, 5]);
    expect(rec('glute_bridge')).toEqual(['bodyweight', 'bodyweight']);
  });
  it('goblet squat: tier 2 recommends bodyweight, offers 4 kg, marked as an assumption', () => {
    expect(load('goblet_squat', 'tier_1')?.recommended).toBe(8);
    expect(load('goblet_squat', 'tier_2')).toMatchObject({ recommended: 'bodyweight', options: ['bodyweight', 4], assumption: true });
  });
  it('flags hip thrust as going beyond docs/CONTENT.md', () => {
    expect(exerciseById.hip_thrust.assumption).toBeTruthy();
  });
});

describe('no personal data in content', () => {
  it('never names a person', () => {
    const files = readdirSync(__dirname).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of files) {
      const text = readFileSync(join(__dirname, f), 'utf8');
      expect(text, f).not.toMatch(/\b(dito|wife|husband)\b/i);
    }
  });
});
