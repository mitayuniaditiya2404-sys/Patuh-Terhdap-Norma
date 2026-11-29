import { MpiAppState, MissionId } from '../types/mpi';

const STORAGE_KEY = 'mpi_norma_aletheia_v1';

export function createInitialState(): MpiAppState {
  return {
    profile: {
      name: '',
      school: 'SMP Kristen Aletheia',
      grade: 'Kelas VII (Fase D)',
      avatarColor: 'biru',
      hasStarted: false,
    },
    missions: {
      1: { unlocked: true, completed: false, score: 0, stars: 0, attempts: 0, completedSteps: [] },
      2: { unlocked: false, completed: false, score: 0, stars: 0, attempts: 0, completedSteps: [] },
      3: { unlocked: false, completed: false, score: 0, stars: 0, attempts: 0, completedSteps: [] },
      4: { unlocked: false, completed: false, score: 0, stars: 0, attempts: 0, completedSteps: [] },
      5: { unlocked: false, completed: false, score: 0, stars: 0, attempts: 0, completedSteps: [] },
    },
    labSnapshots: [],
    labConclusionSaved: false,
    labConclusionText: '',
    materiExploredIds: [],
    evaluation: {
      answers: {},
      submitted: false,
      score: 0,
    },
    soundMuted: false,
  };
}

export function loadAppState(): MpiAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<MpiAppState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      missions: {
        1: { ...base.missions[1], ...(parsed.missions?.[1] ?? {}) },
        2: { ...base.missions[2], ...(parsed.missions?.[2] ?? {}) },
        3: { ...base.missions[3], ...(parsed.missions?.[3] ?? {}) },
        4: { ...base.missions[4], ...(parsed.missions?.[4] ?? {}) },
        5: { ...base.missions[5], ...(parsed.missions?.[5] ?? {}) },
      },
      evaluation: { ...base.evaluation, ...(parsed.evaluation ?? {}) },
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: MpiAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAppState(): MpiAppState {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}

export function getTotalScore(state: MpiAppState): number {
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];
  const missionSum = missionIds.reduce((acc, id) => acc + state.missions[id].score, 0);
  const evalBonus = state.evaluation.submitted ? state.evaluation.score : 0;
  return missionSum + evalBonus;
}

export function getTotalStars(state: MpiAppState): number {
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];
  return missionIds.reduce((acc, id) => acc + state.missions[id].stars, 0);
}

export function getCompletedMissionsCount(state: MpiAppState): number {
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];
  return missionIds.filter((id) => state.missions[id].completed).length;
}
