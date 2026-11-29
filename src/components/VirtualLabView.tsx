import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Save,
} from 'lucide-react';
import { INITIAL_LAB_ACTORS, NORMA_LABELS } from '../data/curriculum';
import { AvatarColorId, LabEnvironment, LabSnapshot, VirtualActorConfig } from '../types/mpi';
import { soundFx } from '../utils/audio';
import { ThreeViewport } from './ThreeViewport';

interface VirtualLabViewProps {
  avatarColor: AvatarColorId;
  soundMuted: boolean;
  onToggleMute: () => void;
  snapshots: LabSnapshot[];
  conclusionSaved: boolean;
  savedConclusionText: string;
  onRecordSnapshot: (snap: LabSnapshot) => void;
  onSaveConclusion: (text: string, completeMission4: boolean) => void;
  onBackToDashboard: () => void;
  isMission4Mode?: boolean;
}

const CONCLUSION_CHOICES = [
  'Kepatuhan seluruh warga terhadap norma menurunkan konflik secara nyata dan meningkatkan keteraturan serta kenyamanan bersama.',
  'Kepatuhan terhadap norma hanya berpengaruh di jalan raya, tidak berdampak di sekolah.',
  'Jika aturan diabaikan semua orang, lingkungan tetap berjalan tertib tanpa masalah.',
];

export const VirtualLabView: React.FC<VirtualLabViewProps> = ({
  avatarColor,
  soundMuted,
  onToggleMute,
  snapshots,
  conclusionSaved,
  savedConclusionText,
  onRecordSnapshot,
  onSaveConclusion,
  onBackToDashboard,
  isMission4Mode = false,
}) => {
  const [environment, setEnvironment] = useState<LabEnvironment>('sekolah');
  const [actors, setActors] = useState<VirtualActorConfig[]>(() =>
    INITIAL_LAB_ACTORS.sekolah.map((a) => ({ ...a })),
  );
  const [isSimRunning, setIsSimRunning] = useState(true);
  const [selectedConclusionIdx, setSelectedConclusionIdx] = useState<number | null>(
    conclusionSaved ? 0 : null,
  );
  const [customNote, setCustomNote] = useState(savedConclusionText || '');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  const metrics = useMemo(() => {
    const total = actors.length;
    const compliantCount = actors.filter((a) => a.compliant).length;
    const complianceRate = Math.round((compliantCount / total) * 100);
    // Illustrative simulation model: order & harmony scale nonlinearly when majority obeys norms
    const orderIndex = Math.round(18 + (compliantCount / total) * 78 + (compliantCount === total ? 4 : 0));
    const harmonyScore = Math.round(22 + (compliantCount / total) * 74);
    const conflictCount = Math.max(0, (total - compliantCount) * 2);
    return { total, compliantCount, complianceRate, orderIndex, harmonyScore, conflictCount };
  }, [actors]);

  const handleEnvChange = (env: LabEnvironment) => {
    soundFx.playClick();
    setEnvironment(env);
    setActors(INITIAL_LAB_ACTORS[env].map((a) => ({ ...a })));
    setFeedbackMsg('');
  };

  const toggleActor = (id: string) => {
    soundFx.playClick();
    setActors((prev) => prev.map((a) => (a.id === id ? { ...a, compliant: !a.compliant } : a)));
  };

  const applyAllPreset = (compliant: boolean) => {
    soundFx.playClick();
    setActors((prev) => prev.map((a) => ({ ...a, compliant })));
  };

  const handleCaptureExperiment = () => {
    soundFx.playSuccess();
    const label = `Percobaan ${snapshots.length + 1} (${environment === 'sekolah' ? 'Sekolah' : 'Masyarakat'} · ${metrics.complianceRate}%)`;
    onRecordSnapshot({
      id: `snap-${Date.now()}`,
      label,
      environment,
      complianceRate: metrics.complianceRate,
      orderIndex: metrics.orderIndex,
      harmonyScore: metrics.harmonyScore,
      conflictCount: metrics.conflictCount,
      actorsCompliant: metrics.compliantCount,
      totalActors: metrics.total,
    });
    setFeedbackMsg(
      metrics.complianceRate >= 80
        ? 'Hasil simulasi terekam! Pada kepatuhan tinggi, warga 3D bergerak teratur, lingkungan bersih, dan indeks ketertiban meningkat tajam.'
        : 'Hasil simulasi terekam! Ketika banyak warga mengabaikan norma, muncul sampah/kekacauan dan indeks ketertiban menurun.',
    );
  };

  const handleConfirmConclusion = () => {
    if (selectedConclusionIdx === null) {
      soundFx.playHint();
      setFeedbackMsg('Pilih kesimpulan eksperimen yang paling sesuai dengan data hasil simulasi terlebih dahulu.');
      return;
    }
    if (selectedConclusionIdx !== 0) {
      soundFx.playHint();
      setFeedbackMsg(
        'Petunjuk: Bandingkan grafik percobaan kepatuhan rendah dan tinggi. Saat semua aktor mematuhi norma, apakah konflik berkurang atau bertambah?',
      );
      return;
    }
    const finalSummary = customNote.trim() || CONCLUSION_CHOICES[0];
    soundFx.playMissionComplete();
    onSaveConclusion(finalSummary, true);
    setFeedbackMsg(
      'Eksperimen Lab Maya selesai dan kesimpulan tersimpan! Misi 4 berhasil diselesaikan.',
    );
  };

  const statusText =
    metrics.complianceRate >= 80
      ? 'TERTIB & HARMONIS'
      : metrics.complianceRate >= 50
      ? 'CUKUP TERTIB (PERLU PERBAIKAN)'
      : 'TIDAK TERTIB (BANYAK PELANGGARAN)';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{isMission4Mode ? 'Misi 4 · Science + Technology + Engineering' : 'Laboratorium Maya Norma'}</span>
            <span aria-hidden="true">·</span>
            <span>Eksperimen: Apa yang Terjadi Jika Semua Orang Mematuhi Norma?</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Laboratorium Maya Simulasi Norma
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => handleEnvChange('sekolah')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                environment === 'sekolah' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Lingkungan Sekolah
            </button>
            <button
              type="button"
              onClick={() => handleEnvChange('masyarakat')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                environment === 'masyarakat' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Lingkungan Masyarakat
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 min-h-[38px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main Split Sandbox: Left 3D Stage + Right Control & Analytics Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Virtual Lab Viewport */}
        <div className="lg:col-span-7 space-y-4">
          <div className="h-[360px] sm:h-[440px] lg:h-[500px] rounded-xl overflow-hidden border border-slate-200 bg-sky-100">
            <ThreeViewport
              mode="lab"
              avatarColor={avatarColor}
              completedIds={[]}
              labEnvironment={environment}
              labActors={actors}
              isLabRunning={isSimRunning}
              soundMuted={soundMuted}
              onToggleMute={onToggleMute}
            />
          </div>

          {/* Live Telemetry Strip (Labeled clearly as Illustrative Simulation Data) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                {metrics.complianceRate >= 80 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                Status Lingkungan: {statusText}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Label: Data Ilustratif Simulasi (bukan data riset lapangan)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Kepatuhan Warga</p>
                <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {metrics.complianceRate}%
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Indeks Ketertiban</p>
                <p className="font-mono text-xl font-bold text-sky-700 tabular-nums">
                  {metrics.orderIndex}/100
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Skor Harmoni</p>
                <p className="font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {metrics.harmonyScore}/100
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Potensi Konflik</p>
                <p className="font-mono text-xl font-bold text-red-700 tabular-nums">
                  {metrics.conflictCount} kasus
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Control & Experiment Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          {/* Step 1 & 2: Actor behavior controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                1. Atur Perilaku 6 Aktor Virtual
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsSimRunning((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {isSimRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isSimRunning ? 'Jeda' : 'Jalankan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEnvChange(environment)}
                  aria-label="Reset Aktor"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyAllPreset(false)}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold"
              >
                Simulasi Semua Abai (0%)
              </button>
              <button
                type="button"
                onClick={() => applyAllPreset(true)}
                className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold"
              >
                Simulasi Semua Patuh (100%)
              </button>
            </div>

            <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
              {actors.map((actor) => (
                <div
                  key={actor.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {actor.name} · {actor.role}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Fokus: {NORMA_LABELS[actor.normFocus].name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleActor(actor.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                      actor.compliant
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    {actor.compliant ? '✓ Patuh Norma' : '✕ Abai Norma'}
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCaptureExperiment}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold min-h-[42px]"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Rekam Hasil Simulasi ke Grafik Perbandingan</span>
            </button>
          </div>

          {/* Step 2: Comparison SVG Chart */}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                2. Grafik Perbandingan Skenario (Data Ilustratif)
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {snapshots.length} rekaman
              </span>
            </div>

            {snapshots.length === 0 ? (
              <p className="text-xs text-slate-500 p-3 rounded-lg bg-slate-50 border border-slate-200">
                Ubah kondisi kepatuhan aktor (misalnya 0% lalu 100%) dan klik tombol Rekam Hasil Simulasi untuk membandingkan grafiknya.
              </p>
            ) : (
              <div className="space-y-2">
                {snapshots.slice(-4).map((snap) => (
                  <div key={snap.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate">{snap.label}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        Ketertiban {snap.orderIndex} · Konflik {snap.conflictCount}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded overflow-hidden flex">
                      <div
                        className={`h-full transition-all ${
                          snap.complianceRate >= 80
                            ? 'bg-emerald-600'
                            : snap.complianceRate >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${snap.orderIndex}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Step 3: Conclusion */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              3. Simpulkan Hasil Eksperimen
            </h3>
            <div className="space-y-1.5">
              {CONCLUSION_CHOICES.map((c, idx) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedConclusionIdx(idx)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs leading-relaxed transition-colors ${
                    selectedConclusionIdx === idx
                      ? 'border-sky-600 bg-sky-50 text-sky-900 font-medium'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Catatan pengamatanmu (opsional): misal, saat 6/6 aktor patuh..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />

            {feedbackMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
                {feedbackMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirmConclusion}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold min-h-[42px]"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Kesimpulan & Selesaikan Eksperimen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
