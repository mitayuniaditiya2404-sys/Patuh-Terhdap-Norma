import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Star,
} from 'lucide-react';
import {
  MISSION_1_CARDS,
  MISSION_1_HOTSPOTS,
  MISSION_2_SCENARIOS,
  MISSION_3_CASES,
  MISSION_5_CHALLENGES,
  MISSIONS_META,
  NORMA_LABELS,
} from '../data/curriculum';
import { AvatarColorId, MissionId, MissionProgress } from '../types/mpi';
import { soundFx } from '../utils/audio';
import { ThreeViewport } from './ThreeViewport';

interface MissionWorkspaceProps {
  missionId: Exclude<MissionId, 4>;
  avatarColor: AvatarColorId;
  progress: MissionProgress;
  soundMuted: boolean;
  onToggleMute: () => void;
  onCompleteMission: (id: MissionId, score: number, stars: number) => void;
  onBackToMap: () => void;
  onNextMission: (nextId: MissionId) => void;
}

export const MissionWorkspace: React.FC<MissionWorkspaceProps> = ({
  missionId,
  avatarColor,
  progress,
  soundMuted,
  onToggleMute,
  onCompleteMission,
  onBackToMap,
  onNextMission,
}) => {
  const meta = MISSIONS_META[missionId];

  // Mission 1 state
  const [m1FoundHotspots, setM1FoundHotspots] = useState<string[]>([]);
  const [m1ActiveHotspotId, setM1ActiveHotspotId] = useState<string>(MISSION_1_HOTSPOTS[0].id);
  const [m1Placed, setM1Placed] = useState<Record<string, 'patuh' | 'tidak'>>({});
  const [m1CardFeedback, setM1CardFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [dragCardId, setDragCardId] = useState<string | null>(null);

  // Mission 2 state
  const [m2ActiveId, setM2ActiveId] = useState<string>(MISSION_2_SCENARIOS[0].id);
  const [m2SolvedIds, setM2SolvedIds] = useState<string[]>([]);
  const [m2Feedback, setM2Feedback] = useState<{ text: string; consequence: string; ok: boolean } | null>(null);

  // Mission 3 state
  const [m3ActiveId, setM3ActiveId] = useState<string>(MISSION_3_CASES[0].id);
  const [m3Step1Done, setM3Step1Done] = useState<Record<string, boolean>>({});
  const [m3Step2Done, setM3Step2Done] = useState<Record<string, boolean>>({});
  const [m3Feedback, setM3Feedback] = useState<{ text: string; ok: boolean } | null>(null);

  // Mission 5 state
  const [m5Idx, setM5Idx] = useState(0);
  const [m5NumericInput, setM5NumericInput] = useState('');
  const [m5SelectedChoice, setM5SelectedChoice] = useState<number | null>(null);
  const [m5SolvedIds, setM5SolvedIds] = useState<string[]>([]);
  const [m5Feedback, setM5Feedback] = useState<{ text: string; ok: boolean } | null>(null);

  const [mistakes, setMistakes] = useState(0);
  const [justCompleted, setJustCompleted] = useState(progress.completed);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);

  const completedHotspotIds = useMemo(() => {
    if (missionId === 1) return m1FoundHotspots;
    if (missionId === 2) return m2SolvedIds;
    if (missionId === 3) return Object.keys(m3Step2Done).filter((k) => m3Step2Done[k]);
    return [];
  }, [missionId, m1FoundHotspots, m2SolvedIds, m3Step2Done]);

  const solvedMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    completedHotspotIds.forEach((id) => {
      map[id] = true;
    });
    return map;
  }, [completedHotspotIds]);

  const finalizeMission = (totalMistakes: number) => {
    const score = Math.max(70, 100 - totalMistakes * 5);
    const stars = score >= 90 ? 3 : score >= 80 ? 2 : 1;
    setJustCompleted(true);
    soundFx.playMissionComplete();
    onCompleteMission(missionId, score, stars);
  };

  // --- MISSION 1 HANDLERS ---
  const handleM1Hotspot = (id: string) => {
    soundFx.playClick();
    setM1ActiveHotspotId(id);
    const target = MISSION_1_HOTSPOTS.find((h) => h.id === id);
    if (target) setFocusPos(target.position);
    if (!m1FoundHotspots.includes(id)) {
      setM1FoundHotspots((prev) => [...prev, id]);
    }
  };

  const classifyM1Card = (cardId: string, bucket: 'patuh' | 'tidak') => {
    const card = MISSION_1_CARDS.find((c) => c.id === cardId);
    if (!card) return;
    const isRight = (bucket === 'patuh' && card.compliant) || (bucket === 'tidak' && !card.compliant);
    if (isRight) {
      soundFx.playSuccess();
      const nextPlaced = { ...m1Placed, [cardId]: bucket };
      setM1Placed(nextPlaced);
      setM1CardFeedback({ text: card.feedback, ok: true });
      const allCardsDone = Object.keys(nextPlaced).length === MISSION_1_CARDS.length;
      if (allCardsDone && m1FoundHotspots.length === MISSION_1_HOTSPOTS.length) {
        finalizeMission(mistakes);
      }
    } else {
      soundFx.playHint();
      setMistakes((m) => m + 1);
      setM1CardFeedback({
        text: 'Belum tepat. Amati kembali apakah tindakan ini membawa kenyamanan/kebaikan sesuai norma atau merugikan keluarga.',
        ok: false,
      });
    }
  };

  // --- MISSION 2 HANDLERS ---
  const handleM2Hotspot = (id: string) => {
    soundFx.playClick();
    setM2ActiveId(id);
    setM2Feedback(null);
    const sc = MISSION_2_SCENARIOS.find((s) => s.id === id);
    if (sc) setFocusPos(sc.position);
  };

  const handleM2Choose = (scenarioId: string, optionIdx: number) => {
    const sc = MISSION_2_SCENARIOS.find((s) => s.id === scenarioId);
    if (!sc) return;
    const opt = sc.options[optionIdx];
    if (opt.isCorrect) {
      soundFx.playSuccess();
      setM2Feedback({ text: opt.feedback, consequence: opt.consequence, ok: true });
      if (!m2SolvedIds.includes(scenarioId)) {
        const nextSolved = [...m2SolvedIds, scenarioId];
        setM2SolvedIds(nextSolved);
        if (nextSolved.length === MISSION_2_SCENARIOS.length) {
          finalizeMission(mistakes);
        }
      }
    } else {
      soundFx.playHint();
      setMistakes((m) => m + 1);
      setM2Feedback({ text: opt.feedback, consequence: opt.consequence, ok: false });
    }
  };

  // --- MISSION 3 HANDLERS ---
  const handleM3Hotspot = (id: string) => {
    soundFx.playClick();
    setM3ActiveId(id);
    setM3Feedback(null);
    const cs = MISSION_3_CASES.find((c) => c.id === id);
    if (cs) setFocusPos(cs.position);
  };

  const handleM3Step1 = (caseId: string, optIdx: number) => {
    const cs = MISSION_3_CASES.find((c) => c.id === caseId);
    if (!cs) return;
    const opt = cs.step1Options[optIdx];
    if (opt.isCorrect) {
      soundFx.playSuccess();
      setM3Step1Done((prev) => ({ ...prev, [caseId]: true }));
      setM3Feedback({ text: 'Identifikasi masalah tepat! Sekarang lanjutkan ke tahap rancangan solusi.', ok: true });
    } else {
      soundFx.playHint();
      setMistakes((m) => m + 1);
      setM3Feedback({ text: opt.hint || 'Coba analisis ulang dampak pelanggaran terhadap warga.', ok: false });
    }
  };

  const handleM3Step2 = (caseId: string, optIdx: number) => {
    const cs = MISSION_3_CASES.find((c) => c.id === caseId);
    if (!cs) return;
    const opt = cs.step2Options[optIdx];
    if (opt.isCorrect) {
      soundFx.playSuccess();
      const nextDone = { ...m3Step2Done, [caseId]: true };
      setM3Step2Done(nextDone);
      setM3Feedback({ text: `Uji solusi berhasil: ${opt.designEffect}`, ok: true });
      const completedCount = Object.values(nextDone).filter(Boolean).length;
      if (completedCount === MISSION_3_CASES.length) {
        finalizeMission(mistakes);
      }
    } else {
      soundFx.playHint();
      setMistakes((m) => m + 1);
      setM3Feedback({ text: `${opt.designEffect} ${opt.hint}`, ok: false });
    }
  };

  // --- MISSION 5 HANDLERS ---
  const activeMath = MISSION_5_CHALLENGES[m5Idx];
  const handleM5Check = () => {
    let ok = false;
    if (activeMath.type === 'numeric') {
      const val = Number(m5NumericInput.trim().replace('%', ''));
      ok = !Number.isNaN(val) && Math.abs(val - (activeMath.expectedNumber ?? 0)) < 0.01;
    } else {
      ok = m5SelectedChoice === activeMath.correctOptionIndex;
    }

    if (ok) {
      soundFx.playSuccess();
      setM5Feedback({ text: activeMath.explanation, ok: true });
      if (!m5SolvedIds.includes(activeMath.id)) {
        const nextSolved = [...m5SolvedIds, activeMath.id];
        setM5SolvedIds(nextSolved);
        if (nextSolved.length === MISSION_5_CHALLENGES.length) {
          finalizeMission(mistakes);
        }
      }
    } else {
      soundFx.playHint();
      setMistakes((m) => m + 1);
      setM5Feedback({
        text:
          activeMath.type === 'numeric'
            ? 'Hasil perhitungan belum tepat. Petunjuk: Persentase = (bagian / total) × 100, atau hitung selisih angka secara teliti.'
            : 'Pilihan analisis belum tepat. Bandingkan persentase tertinggi dan efektivitas jangka panjangnya.',
        ok: false,
      });
    }
  };

  const sceneMode =
    missionId === 1
      ? 'mission-1'
      : missionId === 2
      ? 'mission-2'
      : missionId === 3
      ? 'mission-3'
      : 'mission-5';

  const activeM1Hotspot = MISSION_1_HOTSPOTS.find((h) => h.id === m1ActiveHotspotId) ?? MISSION_1_HOTSPOTS[0];
  const activeM2Scenario = MISSION_2_SCENARIOS.find((s) => s.id === m2ActiveId) ?? MISSION_2_SCENARIOS[0];
  const activeM3Case = MISSION_3_CASES.find((c) => c.id === m3ActiveId) ?? MISSION_3_CASES[0];

  const remainingM1Cards = MISSION_1_CARDS.filter((c) => !m1Placed[c.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Mission Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>{meta.location}</span>
            <span aria-hidden="true">·</span>
            <span>{meta.stemLabel}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">{meta.title}</h1>
        </div>

        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start sm:self-auto min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Peta</span>
        </button>
      </div>

      {/* Mission Completion Banner */}
      {justCompleted && (
        <div className="p-4 sm:p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-emerald-950">
                Misi Berhasil Diselesaikan!
              </h2>
              <p className="text-xs sm:text-sm text-emerald-900">
                Skor tersimpan: <strong className="font-mono tabular-nums">{progress.score}</strong> poin · Bintang:{' '}
                <span className="inline-flex items-center gap-0.5 font-mono tabular-nums">
                  {progress.stars}/3 <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 inline" />
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToMap}
              className="px-3.5 py-2 rounded-lg border border-emerald-300 bg-white text-emerald-900 text-xs font-semibold min-h-[38px]"
            >
              Peta Misi
            </button>
            {missionId < 5 && (
              <button
                type="button"
                onClick={() => onNextMission((missionId + 1) as MissionId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold min-h-[38px]"
              >
                <span>Misi Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Split Workspace: Left 3D Stage + Right Interactive Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Scene Stage */}
        <div className="lg:col-span-7 h-[360px] sm:h-[460px] lg:h-[580px] rounded-xl overflow-hidden border border-slate-200 bg-sky-100">
          <ThreeViewport
            mode={sceneMode}
            avatarColor={avatarColor}
            completedIds={completedHotspotIds}
            solvedMap={solvedMap}
            focusTargetPos={focusPos}
            onHotspotSelect={(id) => {
              if (missionId === 1) handleM1Hotspot(id);
              else if (missionId === 2) handleM2Hotspot(id);
              else if (missionId === 3) handleM3Hotspot(id);
            }}
            soundMuted={soundMuted}
            onToggleMute={onToggleMute}
          />
        </div>

        {/* Interactive Mission Activity Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          {/* --- MISSION 1 UI --- */}
          {missionId === 1 && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-700">Tahap 1: Temukan 4 Hotspot Rumah</span>
                  <span className="font-mono tabular-nums">
                    {m1FoundHotspots.length}/{MISSION_1_HOTSPOTS.length} ditemukan
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MISSION_1_HOTSPOTS.map((hs) => {
                    const found = m1FoundHotspots.includes(hs.id);
                    const active = hs.id === m1ActiveHotspotId;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => handleM1Hotspot(hs.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600'
                            : found
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {found ? `✓ ${hs.locationLabel}` : hs.locationLabel}
                      </button>
                    );
                  })}
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <p className="text-xs font-semibold text-slate-900">
                    {activeM1Hotspot.title} ({NORMA_LABELS[activeM1Hotspot.norma].name})
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{activeM1Hotspot.summary}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    Tahap 2: Kelompokkan Perilaku (Drag & Drop atau Ketuk)
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {Object.keys(m1Placed).length}/{MISSION_1_CARDS.length}
                  </span>
                </div>

                {remainingM1Cards.length > 0 ? (
                  <div className="space-y-2">
                    {remainingM1Cards.slice(0, 2).map((card) => (
                      <div
                        key={card.id}
                        draggable
                        onDragStart={() => setDragCardId(card.id)}
                        className="p-3 rounded-lg bg-white border border-slate-300 shadow-xs space-y-2 cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start gap-2">
                          <GripVertical className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <p className="text-xs font-medium text-slate-800 leading-relaxed">{card.text}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => classifyM1Card(card.id, 'patuh')}
                            className="flex-1 py-1.5 px-2 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                          >
                            ✓ Sesuai Norma
                          </button>
                          <button
                            type="button"
                            onClick={() => classifyM1Card(card.id, 'tidak')}
                            className="flex-1 py-1.5 px-2 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 text-xs font-semibold"
                          >
                            ✕ Tidak Sesuai
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                    Semua kartu perilaku berhasil dikelompokkan! Pastikan ke-4 hotspot rumah di atas juga sudah kamu temukan untuk menyelesaikan misi.
                  </p>
                )}

                {/* Drag-and-drop drop zones */}
                <div className="grid grid-cols-2 gap-2">
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => dragCardId && classifyM1Card(dragCardId, 'patuh')}
                    className="p-2.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/50 min-h-[76px]"
                  >
                    <p className="text-[11px] font-bold text-emerald-800 mb-1">Zona Sesuai Norma</p>
                    <p className="text-[11px] text-emerald-700 font-mono tabular-nums">
                      {Object.values(m1Placed).filter((v) => v === 'patuh').length} kartu
                    </p>
                  </div>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => dragCardId && classifyM1Card(dragCardId, 'tidak')}
                    className="p-2.5 rounded-lg border border-dashed border-red-400 bg-red-50/50 min-h-[76px]"
                  >
                    <p className="text-[11px] font-bold text-red-800 mb-1">Zona Tidak Sesuai</p>
                    <p className="text-[11px] text-red-700 font-mono tabular-nums">
                      {Object.values(m1Placed).filter((v) => v === 'tidak').length} kartu
                    </p>
                  </div>
                </div>

                {m1CardFeedback && (
                  <div
                    className={`p-3 rounded-lg text-xs leading-relaxed border ${
                      m1CardFeedback.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {m1CardFeedback.text}
                  </div>
                )}
              </div>
            </>
          )}

          {/* --- MISSION 2 UI --- */}
          {missionId === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-sky-700">Pilih Titik Kasus di Sekolah 3D</span>
                <span className="font-mono tabular-nums">
                  {m2SolvedIds.length}/{MISSION_2_SCENARIOS.length} selesai
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MISSION_2_SCENARIOS.map((sc) => {
                  const solved = m2SolvedIds.includes(sc.id);
                  const active = sc.id === m2ActiveId;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleM2Hotspot(sc.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600'
                          : solved
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {solved ? `✓ ${sc.locationLabel}` : sc.locationLabel}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{activeM2Scenario.hotspotTitle}</span>
                  <span>{NORMA_LABELS[activeM2Scenario.norma].name}</span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{activeM2Scenario.caseText}</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">Tentukan Keputusanmu:</p>
                {activeM2Scenario.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleM2Choose(activeM2Scenario.id, idx)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 text-xs sm:text-sm text-slate-800 transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {m2Feedback && (
                <div
                  className={`p-3.5 rounded-lg border text-xs leading-relaxed space-y-1 ${
                    m2Feedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <p className="font-semibold">Akibat di Lingkungan 3D: {m2Feedback.consequence}</p>
                  <p>{m2Feedback.text}</p>
                </div>
              )}
            </div>
          )}

          {/* --- MISSION 3 UI --- */}
          {missionId === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-sky-700">Rekayasa Solusi 3 Lokasi Masyarakat</span>
                <span className="font-mono tabular-nums">
                  {Object.values(m3Step2Done).filter(Boolean).length}/{MISSION_3_CASES.length} pulih
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {MISSION_3_CASES.map((cs) => {
                  const solved = Boolean(m3Step2Done[cs.id]);
                  const active = cs.id === m3ActiveId;
                  return (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => handleM3Hotspot(cs.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600'
                          : solved
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {solved ? `✓ ${cs.locationLabel}` : cs.locationLabel}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">
                  {activeM3Case.title} · {NORMA_LABELS[activeM3Case.norma].name}
                </p>
                <p className="text-sm text-slate-800 leading-relaxed">{activeM3Case.problemSummary}</p>
              </div>

              {!m3Step1Done[activeM3Case.id] ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800">{activeM3Case.step1Question}</p>
                  {activeM3Case.step1Options.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleM3Step1(activeM3Case.id, idx)}
                      className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 text-xs sm:text-sm text-slate-800"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-emerald-700">✓ Tahap 1 Identifikasi Selesai</p>
                  <p className="text-xs font-semibold text-slate-800">{activeM3Case.step2Question}</p>
                  {activeM3Case.step2Options.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleM3Step2(activeM3Case.id, idx)}
                      className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-xs sm:text-sm text-slate-800"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {m3Feedback && (
                <div
                  className={`p-3 rounded-lg border text-xs leading-relaxed ${
                    m3Feedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {m3Feedback.text}
                </div>
              )}
            </div>
          )}

          {/* --- MISSION 5 UI (MATHEMATICS) --- */}
          {missionId === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-sky-700">Analisis Data & Matematika Norma</span>
                <span className="font-mono tabular-nums">
                  {m5SolvedIds.length}/{MISSION_5_CHALLENGES.length} terpecahkan
                </span>
              </div>

              <div className="flex gap-1.5">
                {MISSION_5_CHALLENGES.map((ch, idx) => {
                  const solved = m5SolvedIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setM5Idx(idx);
                        setM5NumericInput('');
                        setM5SelectedChoice(null);
                        setM5Feedback(null);
                      }}
                      className={`flex-1 py-2 rounded-lg text-xs font-mono font-semibold border ${
                        m5Idx === idx
                          ? 'bg-sky-600 text-white border-sky-600'
                          : solved
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {solved ? `✓ #${idx + 1}` : `#${idx + 1}`}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h2 className="font-display text-base font-bold text-slate-900">{activeMath.title}</h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{activeMath.contextData}</p>
                <p className="text-[11px] text-slate-500">Catatan: Data simulasi bersifat ilustratif.</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-semibold text-slate-900">{activeMath.question}</p>

                {activeMath.type === 'numeric' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={m5NumericInput}
                      onChange={(e) => setM5NumericInput(e.target.value)}
                      placeholder="Masukkan angka..."
                      className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <span className="font-mono text-sm font-semibold text-slate-600">{activeMath.unit}</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeMath.options?.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setM5SelectedChoice(idx)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-colors ${
                          m5SelectedChoice === idx
                            ? 'border-sky-600 bg-sky-50 text-sky-900 font-medium'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleM5Check}
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold min-h-[40px]"
                  >
                    Periksa Perhitungan
                  </button>
                  {m5Feedback?.ok && m5Idx < MISSION_5_CHALLENGES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setM5Idx((i) => i + 1);
                        setM5NumericInput('');
                        setM5SelectedChoice(null);
                        setM5Feedback(null);
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold min-h-[40px]"
                    >
                      <span>Soal Berikutnya</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {m5Feedback && (
                <div
                  className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 ${
                    m5Feedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {m5Feedback.ok ? (
                    <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <span>{m5Feedback.text}</span>
                </div>
              )}
            </div>
          )}

          {/* Bottom hint footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Kesalahan percobaan: <strong className="font-mono tabular-nums">{mistakes}</strong></span>
            <button
              type="button"
              onClick={() => {
                setMistakes(0);
                setM1CardFeedback(null);
                setM2Feedback(null);
                setM3Feedback(null);
                setM5Feedback(null);
              }}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bersihkan Pesan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
