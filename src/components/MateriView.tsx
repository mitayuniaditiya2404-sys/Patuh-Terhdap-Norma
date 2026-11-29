import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { MATERI_MODULES } from '../data/curriculum';
import { AvatarColorId } from '../types/mpi';
import { soundFx } from '../utils/audio';
import { ThreeViewport } from './ThreeViewport';

interface MateriViewProps {
  avatarColor: AvatarColorId;
  exploredIds: string[];
  soundMuted: boolean;
  onToggleMute: () => void;
  onMarkExplored: (pointId: string) => void;
  onGoToMap: () => void;
}

export const MateriView: React.FC<MateriViewProps> = ({
  avatarColor,
  exploredIds,
  soundMuted,
  onToggleMute,
  onMarkExplored,
  onGoToMap,
}) => {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [selectedPointId, setSelectedPointId] = useState<string>(MATERI_MODULES[0].keyPoints[0].id);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);

  const mod = MATERI_MODULES[activeTabIdx];
  const activePoint = mod.keyPoints.find((p) => p.id === selectedPointId) ?? mod.keyPoints[0];

  const sceneMode = activeTabIdx === 0 ? 'materi-1' : activeTabIdx === 1 ? 'materi-2' : 'materi-3';

  const handleTabChange = (idx: number) => {
    soundFx.playClick();
    setActiveTabIdx(idx);
    setSelectedPointId(MATERI_MODULES[idx].keyPoints[0].id);
    setSelectedOption(null);
    setQuizChecked(false);
  };

  const handleHotspotSelect = (id: string) => {
    soundFx.playClick();
    setSelectedPointId(id);
    onMarkExplored(id);
  };

  const handleCheckQuiz = () => {
    if (selectedOption === null) return;
    setQuizChecked(true);
    if (selectedOption === mod.quickCheck.correctIndex) {
      soundFx.playSuccess();
    } else {
      soundFx.playHint();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header + Segmented Tabs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Pengenalan Materi Interaktif · Klik pilar objek di panggung 3D untuk mengamati konsep
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Fondasi Patuh Terhadap Norma
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {MATERI_MODULES.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleTabChange(idx)}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTabIdx === idx
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.title}
            </button>
          ))}
        </div>
      </div>

      {/* Two-zone Interactive Stage + Concept Deck (per 6_education_simulations.md) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left/Top: 3D Interactive Stage */}
        <div className="lg:col-span-7 h-[360px] sm:h-[460px] lg:h-[580px] rounded-xl overflow-hidden border border-slate-200 bg-sky-100">
          <ThreeViewport
            mode={sceneMode}
            avatarColor={avatarColor}
            completedIds={exploredIds}
            onHotspotSelect={handleHotspotSelect}
            soundMuted={soundMuted}
            onToggleMute={onToggleMute}
          />
        </div>

        {/* Right/Bottom: Concept Deck & Quick Check */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-sky-700">{mod.subtitle}</p>
              <h2 className="font-display text-xl font-bold text-slate-900">{mod.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{mod.summary}</p>
            </div>

            {/* Interactive Object Selector */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">Pilih Konsep atau Klik Objek 3D:</p>
              <div className="flex flex-wrap gap-2">
                {mod.keyPoints.map((pt) => {
                  const active = pt.id === activePoint.id;
                  const explored = exploredIds.includes(pt.id);
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => handleHotspotSelect(pt.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[38px] ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {explored && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{pt.heading}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Concept Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-display text-base font-bold text-slate-900">{activePoint.heading}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{activePoint.detail}</p>
              <p className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                <strong className="text-slate-800">Contoh nyata:</strong> {activePoint.example}
              </p>
            </div>

            {/* Interactive Self-Check */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <HelpCircle className="w-4 h-4 text-sky-600" />
                <span>Uji Pemahaman Singkat</span>
              </div>
              <p className="text-sm font-medium text-slate-900">{mod.quickCheck.question}</p>
              <div className="space-y-2">
                {mod.quickCheck.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === mod.quickCheck.correctIndex;
                  let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                  if (quizChecked && chosen && isCorrect) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  } else if (quizChecked && chosen && !isCorrect) {
                    btnStyle = 'border-amber-500 bg-amber-50 text-amber-900';
                  } else if (chosen) {
                    btnStyle = 'border-sky-600 bg-sky-50 text-sky-900';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedOption(idx);
                        setQuizChecked(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizChecked && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed border ${
                    selectedOption === mod.quickCheck.correctIndex
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {selectedOption === mod.quickCheck.correctIndex
                    ? mod.quickCheck.explanation
                    : 'Jawaban belum tepat. Coba perhatikan kembali peran norma dalam menjaga keteraturan bersama, lalu pilih ulang.'}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleCheckQuiz}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold min-h-[40px]"
                >
                  Periksa Jawaban
                </button>
                {quizChecked && selectedOption !== mod.quickCheck.correctIndex && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOption(null);
                      setQuizChecked(false);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Coba Lagi</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500 tabular-nums">
              Konsep diamati: {exploredIds.length}/10
            </span>
            <button
              type="button"
              onClick={onGoToMap}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800"
            >
              <span>Lanjut ke Peta Misi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
