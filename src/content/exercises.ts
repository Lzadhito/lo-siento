import type { ExerciseId } from './allowed';
import type { Exercise, Load, StartLoads } from './schema';

const START_WHY = 'A starting guess. Your first two sessions calibrate it.';

const startLoads = (tier1: Load, tier2: Load): StartLoads => ({
  tier_1: { recommended: tier1, options: [tier1], why: START_WHY },
  tier_2: { recommended: tier2, options: [tier2], why: START_WHY },
});

const reps = { kind: 'reps', min: 10, max: 12 } as const;
const hold10 = { kind: 'seconds', seconds: 10, sets: 3 } as const;

export const exercises: Exercise[] = [
  // ---- Session A
  {
    id: 'leg_press',
    name: 'Leg press',
    kind: 'load',
    pattern: 'squat',
    target: reps,
    cues: [
      'Lower back and glutes stay pressed against the pad',
      'Feet shoulder-width',
      'Lower to about 90 degrees',
      "Don't lock the knees",
    ],
    why: 'Strong legs for squatting and climbing stairs, back supported',
    start_load: startLoads(40, 20),
  },
  {
    id: 'chest_press',
    name: 'Machine chest press',
    kind: 'load',
    pattern: 'horizontal_push',
    target: reps,
    cues: ['Handles level with mid-chest', 'Shoulders down and back', 'Return slowly over 2-3 seconds'],
    why: 'Pushing strength, with a guided movement path',
    start_load: startLoads(20, 10),
  },
  {
    id: 'lat_pulldown',
    name: 'Lat pulldown',
    kind: 'load',
    pattern: 'vertical_pull',
    target: reps,
    cues: ['Thighs locked under the pad', 'Pull to upper chest', "Don't pull behind the head"],
    why: 'Stronger upper back, balance for long sitting',
    start_load: startLoads(30, 15),
  },
  {
    id: 'glute_bridge',
    name: 'Glute bridge',
    kind: 'load',
    pattern: 'hinge',
    target: reps,
    cues: ['Ribs down', 'Push through the heels', "Don't arch the lower back"],
    why: 'Strong glutes help take load off the lower back',
    start_load: startLoads('bodyweight', 'bodyweight'),
  },
  {
    id: 'hip_thrust',
    name: 'Hip thrust',
    kind: 'load',
    pattern: 'hinge',
    target: reps,
    cues: ['Ribs down', 'Push through the heels', "Don't arch the lower back"],
    why: 'Strong glutes help take load off the lower back',
    start_load: startLoads('bodyweight', 'bodyweight'),
    assumption:
      'docs/CONTENT.md has one combined "glute bridge to hip thrust" row; cues and reason are copied from it. Review before use.',
  },
  {
    id: 'farmer_carry',
    name: 'Farmer carry',
    kind: 'load',
    pattern: 'carry',
    target: { kind: 'seconds', seconds: 30, sets: 3, per: 'hand' },
    cues: ['Stand tall, short steps', 'Pick up and put down by squatting'],
    why: 'Carrying practice, like holding a child and groceries',
    start_load: startLoads(10, 6),
  },

  // ---- Session B
  {
    id: 'goblet_squat',
    name: 'Goblet squat to bench',
    kind: 'load',
    pattern: 'squat',
    target: reps,
    cues: ['Dumbbell at the chest', 'Sit back until you touch the bench', 'Knees track over toes'],
    why: 'Learn a safe squat',
    start_load: {
      tier_1: { recommended: 8, options: [8], why: START_WHY },
      // docs/CONTENT.md says "4 kg / none". Bodyweight first is the cautious pick. (assumption)
      tier_2: {
        recommended: 'bodyweight',
        options: ['bodyweight', 4],
        why: 'Learn the squat first; add the 4 kg when it feels solid.',
        assumption: true,
      },
    },
  },
  {
    id: 'shoulder_press',
    name: 'Machine shoulder press',
    kind: 'load',
    pattern: 'vertical_push',
    target: reps,
    cues: ['Back against the pad', "Don't lock the elbows"],
    why: 'Strength for lifting overhead',
    start_load: startLoads(10, 5),
  },
  {
    id: 'cable_row',
    name: 'Seated cable row',
    kind: 'load',
    pattern: 'horizontal_pull',
    target: reps,
    cues: ['Sit upright', 'Squeeze shoulder blades together', "Body doesn't swing"],
    why: 'Shoulders and upper back, posture balance for sitting',
    start_load: startLoads(25, 15),
  },
  {
    id: 'leg_curl',
    name: 'Seated leg curl',
    kind: 'load',
    pattern: 'knee_flexion',
    target: reps,
    cues: ["Knees aligned with the machine's pivot", 'Lower slowly in both directions'],
    why: 'Hamstrings to support the knees',
    start_load: startLoads(15, 10),
  },
  {
    id: 'suitcase_carry',
    name: 'Suitcase carry',
    kind: 'load',
    pattern: 'carry',
    target: { kind: 'seconds', seconds: 20, sets: 3, per: 'side' },
    cues: ["Don't lean sideways", 'Switch sides'],
    why: 'Core resisting sideways lean, like carrying on one side',
    start_load: startLoads(8, 5),
  },

  // ---- McGill Big 3 (3 x hold 10 seconds each)
  {
    id: 'curl_up',
    name: 'Curl-up',
    kind: 'core',
    pattern: 'core',
    target: hold10,
    cues: [
      'Lie on your back, one knee bent, hands under the lower back',
      "Lift head and shoulders slightly, neck doesn't flex",
    ],
  },
  {
    id: 'side_plank_knees',
    name: 'Beginner side plank',
    kind: 'core',
    pattern: 'core',
    target: { ...hold10, per: 'side' },
    cues: ['Support on elbow and knee', 'Body in a straight line', 'Each side'],
  },
  {
    id: 'bird_dog',
    name: 'Bird dog',
    kind: 'core',
    pattern: 'core',
    target: { ...hold10, per: 'side' },
    cues: ['On all fours', 'Extend opposite arm and leg', 'Back flat', 'Each side'],
  },

  // ---- Warm-up and cardio
  { id: 'easy_bike', name: 'Easy bike', kind: 'warmup', pattern: 'cardio', target: { kind: 'seconds', seconds: 300 }, cues: [] },
  { id: 'zone2_bike', name: 'Zone 2 bike', kind: 'cardio', pattern: 'cardio', target: { kind: 'seconds', seconds: 600, max_seconds: 900 }, cues: [] },
  { id: 'incline_walk', name: 'Incline walk', kind: 'cardio', pattern: 'cardio', target: { kind: 'seconds', seconds: 600, max_seconds: 900 }, cues: [] },
];

export const exerciseById = Object.fromEntries(exercises.map((e) => [e.id, e])) as Record<ExerciseId, Exercise>;
