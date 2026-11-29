import React from 'react';
import { Award, CheckCircle2, Compass, Lock, Play } from 'lucide-react';
import { MISSIONS_META } from '../data/curriculum';
import { MissionId, MpiAppState } from '../types/mpi';
import { soundFx } from '../utils/audio';
import { ThreeViewport } from './ThreeViewport';

interface AdventureMapViewProps {
  state: MpiAppState;
  soundMuted: boolean;
  onToggleMute: () => void;
  onSelectMission: (id: MissionId) => void;
}

export const AdventureMapView: React.FC<AdventureMapViewProps> = ({
  state,
  soundMuted,
  onToggleMute,
  onSelectMission,
}) => {
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];
  const completedLandmarkIds = missionIds
    .filter((id) => state.missions[id].completed)
    .map((id) => `mission-${id}`);

  const handleHotspot = (hotspotId: string) => {
    const match = hotspotId.match(/^mission-(\d)$/);
    if (!match) return;
    const id = Number(match[1]) as MissionId;
    if (!state.missions[id].unlocked) {
      soundFx.playHint();
      return;
    }
    soundFx.playClick();
    onSelectMission(id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Peta Petualangan 3D · Klik penanda lokasi pada pulau 3D atau pilih misi di panel kanan
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Peta Penjelajahan Norma
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
          <Compass className="w-4 h-4 text-sky-600" />
          <span>Gerakkan avatar dengan WASD / D-Pad atau putar kamera untuk meninjau lokasi</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 3D Adventure Island Map */}
        <div className="lg:col-span-7 h-[380px] sm:h-[460px] lg:h-[580px] rounded-xl overflow-hidden border border-slate-200 bg-sky-100">
          <ThreeViewport
            mode="map"
            avatarColor={state.profile.avatarColor}
            completedIds={completedLandmarkIds}
            onHotspotSelect={handleHotspot}
            soundMuted={soundMuted}
            onToggleMute={onToggleMute}
          />
        </div>

        {/* Mission Selection Panel */}
        <div className="lg:col-span-5 space-y-3">
          {missionIds.map((id) => {
            const meta = MISSIONS_META[id];
            const rec = state.missions[id];
            return (
              <div
                key={id}
                className={`p-4 rounded-xl border transition-colors ${
                  rec.unlocked
                    ? 'bg-white border-slate-200 hover:border-sky-400'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{meta.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{meta.stemLabel}</span>
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900">{meta.title}</h2>
                    <p className="text-xs text-slate-600 leading-relaxed">{meta.stemActivity}</p>
                  </div>

                  {rec.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : !rec.unlocked ? (
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : null}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-600 tabular-nums">
                    <span>Skor: {rec.score}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      {rec.stars}/3
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!rec.unlocked}
                    onClick={() => {
                      soundFx.playClick();
                      onSelectMission(id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold min-h-[38px] whitespace-nowrap ${
                      rec.unlocked
                        ? 'bg-sky-600 hover:bg-sky-700 text-white'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{rec.completed ? 'Buka Kembali' : rec.unlocked ? 'Masuk Lokasi' : 'Terkunci'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
