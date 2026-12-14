import type { ExerciseId } from './allowed';
import { exerciseById } from './exercises';
import type { Session } from './schema';

/** A slot with no alternative: the only option is also the recommendation. */
const fixed = (id: ExerciseId) => ({ recommended: id, options: [id], why: exerciseById[id].why ?? '' });

const cardio: Session['cardio'] = {
  recommended: 'zone2_bike',
  options: ['zone2_bike', 'incline_walk'],
  why: 'Easy, steady effort for 10-15 minutes. Bike or incline walk both work.',
  // docs/CONTENT.md lists both; picking the bike as the default is not a documented decision.
  assumption: true,
};

export const sessionA: Session = {
  id: 'A',
  warmup: 'easy_bike',
  core: ['curl_up', 'side_plank_knees', 'bird_dog'],
  slots: [
    fixed('leg_press'),
    fixed('chest_press'),
    fixed('lat_pulldown'),
    {
      recommended: 'glute_bridge',
      options: ['glute_bridge', 'hip_thrust'],
      why: 'Start with the bridge. The hip thrust is the next step when the bridge feels easy.',
      assumption: true,
    },
    fixed('farmer_carry'),
  ],
  cardio,
};

export const sessionB: Session = {
  id: 'B',
  warmup: 'easy_bike',
  core: ['curl_up', 'side_plank_knees', 'bird_dog'],
  slots: [fixed('goblet_squat'), fixed('shoulder_press'), fixed('cable_row'), fixed('leg_curl'), fixed('suitcase_carry')],
  cardio,
};

export const sessions = { A: sessionA, B: sessionB } as const;
