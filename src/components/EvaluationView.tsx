import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Printer,
  RotateCcw,
  Star,
} from 'lucide-react';
import { EVALUATION_QUESTIONS, MISSIONS_META } from '../data/curriculum';
import { MissionId, MpiAppState } from '../types/mpi';
import { soundFx } from '../utils/audio';
import { getCompletedMissionsCount, getTotalStars } from '../utils/storage';

interface EvaluationViewProps {
  state: MpiAppState;
  onSubmitEvaluation: (answers: Record<string, number>, score: number) => void;
  onRetakeEvaluation: () => void;
  onResetAllProgress: () => void;
  onBackToDashboard: () => void;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  state,
  onSubmitEvaluation,
  onRetakeEvaluation,
  onResetAllProgress,
  onBackToDashboard,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>(state.evaluation.answers);
  const [validationMsg, setValidationMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const isSubmitted = state.evaluation.submitted;

  const competencyStats = useMemo(() => {
    const groups: Record<string, { correct: number; total: number }> = {};
    EVALUATION_QUESTIONS.forEach((q) => {
      if (!groups[q.competency]) {
        groups[q.competency] = { correct: 0, total: 0 };
      }
      groups[q.competency].total += 1;
      if (state.evaluation.answers[q.id] === q.correctIndex) {
        groups[q.competency].correct += 1;
      }
    });
    return Object.entries(groups).map(([name, val]) => ({
      name,
      correct: val.correct,
      total: val.total,
      pct: Math.round((val.correct / val.total) * 100),
    }));
  }, [state.evaluation.answers]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (isSubmitted) return;
    soundFx.playClick();
    setValidationMsg('');
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = () => {
    if (answeredCount < EVALUATION_QUESTIONS.length) {
      soundFx.playHint();
      setValidationMsg(
        `Masih ada ${EVALUATION_QUESTIONS.length - answeredCount} soal yang belum dipilih. Lengkapi semua soal terlebih dahulu.`,
      );
      return;
    }
    const correctTotal = EVALUATION_QUESTIONS.filter(
      (q) => answers[q.id] === q.correctIndex,
    ).length;
    const score = Math.round((correctTotal / EVALUATION_QUESTIONS.length) * 100);
    soundFx.playMissionComplete();
    onSubmitEvaluation(answers, score);
  };

  const totalStars = getTotalStars(state);
  const completedMissions = getCompletedMissionsCount(state);

  const recommendationText = useMemo(() => {
    const weak = competencyStats.filter((c) => c.pct < 100).map((c) => c.name);
    if (weak.length === 0) {
      return 'Penguasaan seluruh indikator kompetensi sudah sangat baik. Terus biasakan perilaku patuh terhadap norma di rumah, sekolah, dan masyarakat!';
    }
    return `Pelajari kembali materi dan simulasi Lab Maya terkait indikator: ${weak.join(', ')}. Kamu juga dapat mengulang misi terkait untuk memperdalam pemahaman.`;
  }, [competencyStats]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Asesmen Sumatif & Laporan Hasil Belajar · {state.profile.school}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {isSubmitted ? 'Laporan Hasil Belajar Penjelajah' : 'Evaluasi Akhir Patuh Terhadap Norma'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start sm:self-auto min-h-[40px]"
        >
          Kembali ke Dashboard
        </button>
      </div>

      {/* RESULT REPORT VIEW */}
      {isSubmitted ? (
        <div className="space-y-6">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Skor Asesmen Akhir</p>
              <p className="font-mono text-3xl font-bold text-sky-700 tabular-nums">
                {state.evaluation.score}/100
              </p>
              <p className="text-xs font-medium text-slate-600">
                Predikat:{' '}
                {state.evaluation.score >= 85
                  ? 'Sangat Baik (Pelopor Norma)'
                  : state.evaluation.score >= 70
                  ? 'Baik (Penjelajah Tertib)'
                  : 'Perlu Penguatan'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Capaian Misi Petualangan</p>
              <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                {completedMissions}/5
              </p>
              <p className="text-xs text-slate-600">Misi STEM diselesaikan</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Total Bintang</p>
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {totalStars}/15
                </p>
              </div>
              <p className="text-xs text-slate-600">Penjelajah: {state.profile.name || 'Murid Kelas VII'}</p>
            </div>
          </div>

          {/* Competency Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Analisis Ketercapaian 5 Indikator Kompetensi
            </h2>
            <div className="space-y-3">
              {competencyStats.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-slate-800">{item.name}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.correct}/{item.total} benar ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        item.pct === 100
                          ? 'bg-emerald-600'
                          : item.pct >= 50
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-1">
              <p className="text-xs font-semibold text-slate-800">Rekomendasi Tindak Lanjut Belajar:</p>
              <p className="text-sm text-slate-600 leading-relaxed">{recommendationText}</p>
            </div>
          </div>

          {/* Mission Score Summary Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-slate-900">Ringkasan Skor Tiap Misi</h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Misi</th>
                  <th className="py-2 pr-4 font-semibold">Pendekatan STEM</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 text-right font-semibold">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {([1, 2, 3, 4, 5] as MissionId[]).map((id) => {
                  const rec = state.missions[id];
                  const meta = MISSIONS_META[id];
                  return (
                    <tr key={id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{meta.title}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{meta.stem.join(', ')}</td>
                      <td className="py-2.5 pr-4">
                        {rec.completed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Tuntas
                          </span>
                        ) : (
                          <span className="text-slate-500">Belum tuntas</span>
                        )}
                      </td>
                      <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {rec.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Answer Review */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Pembahasan Jawaban Evaluasi</h2>
            <div className="space-y-3">
              {EVALUATION_QUESTIONS.map((q, idx) => {
                const chosen = state.evaluation.answers[q.id];
                const ok = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl border space-y-1.5 ${
                      ok ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50/60 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-600">
                        Soal {idx + 1} · {q.competency}
                      </span>
                      <span className={`font-semibold ${ok ? 'text-emerald-700' : 'text-amber-800'}`}>
                        {ok ? '✓ Benar' : 'Perlu Ditinjau'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                    <p className="text-xs text-slate-700">
                      <strong>Jawaban tepat:</strong> {q.options[q.correctIndex]}
                    </p>
                    <p className="text-xs text-slate-600">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Report Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold min-h-[42px]"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Simpan PDF Laporan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  onRetakeEvaluation();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Asesmen Akhir</span>
              </button>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-medium text-red-600 hover:text-red-700"
              >
                Reset Seluruh Progres
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-700 font-medium">Yakin hapus progres lokal?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetAllProgress();
                  }}
                  className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-700"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* QUIZ VIEW */
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <ClipboardCheck className="w-5 h-5 text-sky-600" />
              <span>Jawab ke-10 soal mencakup konsep, identifikasi, analisis kasus, keputusan, dan penerapan norma.</span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              Terjawab: {answeredCount}/{EVALUATION_QUESTIONS.length}
            </span>
          </div>

          <div className="space-y-4">
            {EVALUATION_QUESTIONS.map((q, idx) => (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Soal {idx + 1} dari {EVALUATION_QUESTIONS.length}
                  </span>
                  <span className="font-medium">{q.competency}</span>
                </div>
                <h2 className="font-display text-base font-semibold text-slate-900">{q.question}</h2>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-xs sm:text-sm transition-colors ${
                          selected
                            ? 'border-sky-600 bg-sky-50 text-sky-950 font-medium'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {validationMsg && (
            <p className="text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 p-3.5 rounded-lg">
              {validationMsg}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold min-h-[44px]"
            >
              <Award className="w-4 h-4" />
              <span>Kumpulkan & Lihat Laporan Belajar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
