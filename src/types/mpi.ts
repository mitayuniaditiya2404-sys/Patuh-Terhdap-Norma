export type PageId =
  | 'opening'
  | 'dashboard'
  | 'materi'
  | 'map'
  | 'mission'
  | 'lab'
  | 'evaluation'
  | 'guide';

export type MissionId = 1 | 2 | 3 | 4 | 5;

export type NormaType = 'agama' | 'kesusilaan' | 'kesopanan' | 'hukum';

export type StemDomain = 'Science' | 'Technology' | 'Engineering' | 'Mathematics';

export type AvatarColorId = 'biru' | 'zamrud' | 'amber' | 'merah';

export interface StudentProfile {
  name: string;
  school: string;
  grade: string;
  avatarColor: AvatarColorId;
  hasStarted: boolean;
}

export interface MissionProgress {
  unlocked: boolean;
  completed: boolean;
  score: number;
  stars: number;
  attempts: number;
  completedSteps: string[];
}

export type LabEnvironment = 'sekolah' | 'masyarakat';

export interface VirtualActorConfig {
  id: string;
  name: string;
  role: string;
  normFocus: NormaType;
  compliant: boolean;
}

export interface LabSnapshot {
  id: string;
  label: string;
  environment: LabEnvironment;
  complianceRate: number;
  orderIndex: number;
  harmonyScore: number;
  conflictCount: number;
  actorsCompliant: number;
  totalActors: number;
}

export interface EvaluationState {
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  completedAt?: string;
}

export interface MpiAppState {
  profile: StudentProfile;
  missions: Record<MissionId, MissionProgress>;
  labSnapshots: LabSnapshot[];
  labConclusionSaved: boolean;
  labConclusionText: string;
  materiExploredIds: string[];
  evaluation: EvaluationState;
  soundMuted: boolean;
}

export interface HotspotInfo {
  id: string;
  title: string;
  locationLabel: string;
  position: [number, number, number];
  norma: NormaType;
  summary: string;
}
