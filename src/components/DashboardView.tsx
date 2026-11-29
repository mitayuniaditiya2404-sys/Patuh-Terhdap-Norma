import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Lock,
  Star,
} from 'lucide-react';
import { MISSIONS_META } from '../data/curriculum';
import { MissionId, MpiAppState, PageId } from '../types/mpi';
import { getCompletedMissionsCount, getTotalScore, getTotalStars } from '../utils/storage';

interface DashboardViewProps {
  state: MpiAppState;
  onNavigate: (page: PageId) => void;
  onOpenMission: (id: MissionId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onNavigate,
  onOpenMission,
}) => {
  const totalScore = getTotalScore(state);
  const totalStars = getTotalStars(state);
  const completedCount = getCompletedMissionsCount(state);
  const progressPct = Math.round((completedCount / 5) * 100);
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Explorer Header Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>{state.profile.school}</span>
            <span aria-hidden="true">·</span>
            <span>{state.profile.grade}</span>
            <span aria-hidden="true">·</span>
            <span>Pendidikan Pancasila</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance]">
            Selamat datang, {state.profile.name || 'Penjelajah'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Ikuti alur belajar penjelajah: pelajari konsep dasar norma, jelajahi lima misi petualangan 3D, jalankan eksperimen di Laboratorium Maya, lalu selesaikan evaluasi akhir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold min-h-[44px]"
          >
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>Materi 3D</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold min-h-[44px]"
          >
            <Compass className="w-4 h-4" />
            <span>Peta Petualangan 3D</span>
          </button>
        </div>
      </section>

      {/* 4-column KPI summary strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Progres Misi</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {completedCount}/5 <span className="text-sm font-normal text-slate-500">({progressPct}%)</span>
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-sky-600 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Total Skor</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalScore} <span className="text-sm font-normal text-slate-500">poin</span>
          </p>
          <p className="text-xs text-slate-500">Misi 1–5 + Asesmen Akhir</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Bintang Pencapaian</p>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {totalStars}/15
            </p>
          </div>
          <p className="text-xs text-slate-500">Maksimal 3 bintang per misi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Rekaman Lab Maya</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {state.labSnapshots.length} <span className="text-sm font-normal text-slate-500">skenario</span>
          </p>
          <p className="text-xs text-slate-500">
            {state.labConclusionSaved ? 'Kesimpulan tersimpan' : 'Belum ada kesimpulan'}
          </p>
        </div>
      </section>

      {/* Quick Access Modules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('materi')}
          className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <BookOpen className="w-6 h-6 text-sky-600" />
            <h2 className="font-display text-lg font-semibold text-slate-900">Pengenalan Materi 3D</h2>
            <p className="text-sm text-slate-600">
              Pahami kedudukan manusia, pentingnya norma, dan 4 jenis norma melalui objek 3D interaktif.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700">
            <span>Buka Materi</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('lab')}
          className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <FlaskConical className="w-6 h-6 text-emerald-600" />
            <h2 className="font-display text-lg font-semibold text-slate-900">Laboratorium Maya Norma</h2>
            <p className="text-sm text-slate-600">
              Uji langsung dampak perilaku patuh vs abai terhadap ketertiban lingkungan 3D dan grafik data.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <span>Masuk Lab Maya</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('evaluation')}
          className="text-left bg-white border border-slate-200 hover:border-amber-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <ClipboardCheck className="w-6 h-6 text-amber-600" />
            <h2 className="font-display text-lg font-semibold text-slate-900">Evaluasi & Laporan Belajar</h2>
            <p className="text-sm text-slate-600">
              Uji penguasaan 5 kompetensi norma dan lihat rapor capaian serta saran belajar personal.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
            <span>{state.evaluation.submitted ? 'Lihat Laporan' : 'Mulai Evaluasi'}</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* 5 Missions Progress List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Lima Misi Petualangan STEM</h2>
            <p className="text-sm text-slate-600">
              Selesaikan misi secara berurutan untuk membuka seluruh tantangan hingga Master Norma.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-sm font-semibold text-sky-700 hover:text-sky-800 inline-flex items-center gap-1"
          >
            <span>Lihat di Peta 3D</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {missionIds.map((id) => {
            const meta = MISSIONS_META[id];
            const rec = state.missions[id];
            return (
              <div
                key={id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  rec.unlocked ? 'border-slate-200' : 'border-slate-200 opacity-75 bg-slate-50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium">{meta.stemLabel}</span>
                    {rec.completed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai
                      </span>
                    ) : !rec.unlocked ? (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        Terkunci
                      </span>
                    ) : (
                      <span className="font-semibold text-sky-700">Terbuka</span>
                    )}
                  </div>

                  <h3 className="font-display text-base font-bold text-slate-900">{meta.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{meta.objective}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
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
                    onClick={() => onOpenMission(id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                      rec.unlocked
                        ? 'bg-sky-600 hover:bg-sky-700 text-white'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {rec.completed ? 'Ulangi Misi' : rec.unlocked ? 'Mulai Misi' : 'Selesaikan Misi Sebelumnya'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
