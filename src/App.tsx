import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AdventureMapView } from './components/AdventureMapView';
import { DashboardView } from './components/DashboardView';
import { EvaluationView } from './components/EvaluationView';
import { GuideModal } from './components/GuideModal';
import { MateriView } from './components/MateriView';
import { MissionWorkspace } from './components/MissionWorkspace';
import { OpeningScene } from './components/OpeningScene';
import { TopBar } from './components/TopBar';
import { VirtualLabView } from './components/VirtualLabView';
import { AvatarColorId, LabSnapshot, MissionId, MpiAppState, PageId, StudentProfile } from './types/mpi';
import { soundFx } from './utils/audio';
import { clearAppState, loadAppState, saveAppState } from './utils/storage';

const AVATAR_OPTIONS: { id: AvatarColorId; label: string; swatch: string }[] = [
  { id: 'biru', label: 'Biru SMP', swatch: 'bg-blue-700' },
  { id: 'zamrud', label: 'Hijau Alam', swatch: 'bg-emerald-600' },
  { id: 'amber', label: 'Kuning Emas', swatch: 'bg-amber-600' },
  { id: 'merah', label: 'Merah Berani', swatch: 'bg-red-600' },
];

export default function App() {
  const [state, setState] = useState<MpiAppState>(() => loadAppState());
  const [page, setPage] = useState<PageId>(() => (loadAppState().profile.hasStarted ? 'dashboard' : 'opening'));
  const [activeMissionId, setActiveMissionId] = useState<MissionId>(1);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [draftName, setDraftName] = useState(state.profile.name);

  useEffect(() => {
    saveAppState(state);
    soundFx.setMuted(state.soundMuted);
  }, [state]);

  const handleToggleMute = () => {
    setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
  };

  const handleUpdateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleCompleteMission = (id: MissionId, score: number, stars: number) => {
    setState((prev) => {
      const nextMissions = { ...prev.missions };
      const existing = nextMissions[id];
      nextMissions[id] = {
        ...existing,
        unlocked: true,
        completed: true,
        score: Math.max(existing.score, score),
        stars: Math.max(existing.stars, stars),
        attempts: existing.attempts + 1,
      };
      if (id < 5) {
        const nextId = (id + 1) as MissionId;
        nextMissions[nextId] = { ...nextMissions[nextId], unlocked: true };
      }
      return { ...prev, missions: nextMissions };
    });
  };

  const handleOpenMission = (id: MissionId) => {
    if (!state.missions[id].unlocked) return;
    setActiveMissionId(id);
    if (id === 4) {
      setPage('lab');
    } else {
      setPage('mission');
    }
  };

  const handleRecordLabSnapshot = (snap: LabSnapshot) => {
    setState((prev) => ({
      ...prev,
      labSnapshots: [...prev.labSnapshots, snap],
    }));
  };

  const handleSaveLabConclusion = (text: string, completeMission4: boolean) => {
    setState((prev) => {
      const nextMissions = { ...prev.missions };
      if (completeMission4) {
        const snapBonus = prev.labSnapshots.length >= 2 ? 100 : 85;
        const stars = snapBonus >= 90 ? 3 : 2;
        nextMissions[4] = {
          ...nextMissions[4],
          unlocked: true,
          completed: true,
          score: Math.max(nextMissions[4].score, snapBonus),
          stars: Math.max(nextMissions[4].stars, stars),
          attempts: nextMissions[4].attempts + 1,
        };
        nextMissions[5] = { ...nextMissions[5], unlocked: true };
      }
      return {
        ...prev,
        missions: nextMissions,
        labConclusionSaved: true,
        labConclusionText: text,
      };
    });
  };

  const handleMarkMateriExplored = (pointId: string) => {
    setState((prev) => {
      if (prev.materiExploredIds.includes(pointId)) return prev;
      return { ...prev, materiExploredIds: [...prev.materiExploredIds, pointId] };
    });
  };

  const handleSubmitEvaluation = (answers: Record<string, number>, score: number) => {
    setState((prev) => ({
      ...prev,
      evaluation: {
        answers,
        submitted: true,
        score,
        completedAt: new Date().toISOString(),
      },
    }));
  };

  const handleRetakeEvaluation = () => {
    setState((prev) => ({
      ...prev,
      evaluation: {
        answers: {},
        submitted: false,
        score: 0,
      },
    }));
  };

  const handleResetAll = () => {
    const fresh = clearAppState();
    setState(fresh);
    setPage('opening');
  };

  if (page === 'opening') {
    return (
      <OpeningScene
        profile={state.profile}
        soundMuted={state.soundMuted}
        onToggleMute={handleToggleMute}
        onUpdateProfile={handleUpdateProfile}
        onStart={() => {
          soundFx.playSuccess();
          setPage('dashboard');
        }}
        onOpenGuide={() => {
          soundFx.playClick();
          setPage('guide');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        currentPage={page}
        onNavigate={(target) => {
          soundFx.playClick();
          setPage(target);
        }}
        studentName={state.profile.name}
        onOpenProfile={() => {
          setDraftName(state.profile.name);
          setProfileModalOpen(true);
        }}
      />

      <main className="flex-1">
        {page === 'dashboard' && (
          <DashboardView
            state={state}
            onNavigate={(target) => setPage(target)}
            onOpenMission={handleOpenMission}
          />
        )}

        {page === 'materi' && (
          <MateriView
            avatarColor={state.profile.avatarColor}
            exploredIds={state.materiExploredIds}
            soundMuted={state.soundMuted}
            onToggleMute={handleToggleMute}
            onMarkExplored={handleMarkMateriExplored}
            onGoToMap={() => setPage('map')}
          />
        )}

        {page === 'map' && (
          <AdventureMapView
            state={state}
            soundMuted={state.soundMuted}
            onToggleMute={handleToggleMute}
            onSelectMission={handleOpenMission}
          />
        )}

        {page === 'mission' && activeMissionId !== 4 && (
          <MissionWorkspace
            key={activeMissionId}
            missionId={activeMissionId}
            avatarColor={state.profile.avatarColor}
            progress={state.missions[activeMissionId]}
            soundMuted={state.soundMuted}
            onToggleMute={handleToggleMute}
            onCompleteMission={handleCompleteMission}
            onBackToMap={() => setPage('map')}
            onNextMission={handleOpenMission}
          />
        )}

        {page === 'lab' && (
          <VirtualLabView
            avatarColor={state.profile.avatarColor}
            soundMuted={state.soundMuted}
            onToggleMute={handleToggleMute}
            snapshots={state.labSnapshots}
            conclusionSaved={state.labConclusionSaved}
            savedConclusionText={state.labConclusionText}
            onRecordSnapshot={handleRecordLabSnapshot}
            onSaveConclusion={handleSaveLabConclusion}
            onBackToDashboard={() => setPage('dashboard')}
            isMission4Mode={activeMissionId === 4}
          />
        )}

        {page === 'evaluation' && (
          <EvaluationView
            state={state}
            onSubmitEvaluation={handleSubmitEvaluation}
            onRetakeEvaluation={handleRetakeEvaluation}
            onResetAllProgress={handleResetAll}
            onBackToDashboard={() => setPage('dashboard')}
          />
        )}

        {page === 'guide' && (
          <GuideModal
            onBack={() => setPage(state.profile.hasStarted ? 'dashboard' : 'opening')}
          />
        )}
      </main>

      {/* Profile Modal */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Profil Penjelajah 3D</h2>
              <button
                type="button"
                aria-label="Tutup Profil"
                onClick={() => setProfileModalOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="profile-name-edit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Murid
                </label>
                <input
                  id="profile-name-edit"
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">Warna Seragam Avatar</span>
                <div className="grid grid-cols-2 gap-2">
                  {AVATAR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleUpdateProfile({ avatarColor: c.id })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                        state.profile.avatarColor === c.id
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${c.swatch}`} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setProfileModalOpen(false);
                  setPage('opening');
                }}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Ke Halaman Pembuka
              </button>
              <button
                type="button"
                onClick={() => {
                  if (draftName.trim()) {
                    handleUpdateProfile({ name: draftName.trim(), hasStarted: true });
                  }
                  setProfileModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold min-h-[38px]"
              >
                Simpan Profil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
