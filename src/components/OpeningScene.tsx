import React, { useState } from 'react';
import { BookOpen, Compass, HelpCircle, Play, User } from 'lucide-react';
import { AvatarColorId, StudentProfile } from '../types/mpi';
import { ThreeViewport } from './ThreeViewport';

interface OpeningSceneProps {
  profile: StudentProfile;
  soundMuted: boolean;
  onToggleMute: () => void;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onStart: () => void;
  onOpenGuide: () => void;
}

const AVATAR_CHOICES: { id: AvatarColorId; label: string; swatch: string }[] = [
  { id: 'biru', label: 'Biru SMP', swatch: 'bg-blue-700' },
  { id: 'zamrud', label: 'Hijau Alam', swatch: 'bg-emerald-600' },
  { id: 'amber', label: 'Kuning Emas', swatch: 'bg-amber-600' },
  { id: 'merah', label: 'Merah Berani', swatch: 'bg-red-600' },
];

export const OpeningScene: React.FC<OpeningSceneProps> = ({
  profile,
  soundMuted,
  onToggleMute,
  onUpdateProfile,
  onStart,
  onOpenGuide,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);
  const [showProfilePanel, setShowProfilePanel] = useState(!profile.hasStarted);
  const [nameError, setNameError] = useState('');

  const handleBegin = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setNameError('Silakan masukkan nama panggilanmu terlebih dahulu.');
      setShowProfilePanel(true);
      return;
    }
    setNameError('');
    onUpdateProfile({ name: cleaned, hasStarted: true });
    onStart();
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-sky-50">
      {/* Left/Main 3D Diorama Stage */}
      <div className="relative h-[46vh] lg:h-screen lg:col-span-7 order-1 lg:order-2">
        <ThreeViewport
          mode="opening"
          avatarColor={profile.avatarColor}
          completedIds={[]}
          soundMuted={soundMuted}
          onToggleMute={onToggleMute}
          showControlsDock={true}
        />
      </div>

      {/* Right/Top Welcome & Setup Panel */}
      <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col justify-center bg-white border-t lg:border-t-0 lg:border-r border-slate-200 px-6 py-8 sm:px-10 lg:px-12">
        <div className="max-w-lg mx-auto w-full space-y-6">
          {/* Unboxed typographic metadata */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Pendidikan Pancasila</span>
            <span aria-hidden="true">·</span>
            <span>Kelas VII Fase D</span>
            <span aria-hidden="true">·</span>
            <span>SMP Kristen Aletheia</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              Petualangan Lab Maya: Patuh Terhadap Norma
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Jadilah penjelajah dunia 3D! Selidiki penerapan norma di rumah, sekolah, dan masyarakat, uji eksperimen di Laboratorium Maya, lalu pecahkan tantangan berbasis STEM.
            </p>
          </div>

          {/* Interactive Profile Form */}
          {showProfilePanel && (
            <form onSubmit={handleBegin} className="space-y-4 p-5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <label htmlFor="explorer-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Nama Penjelajah (Murid)
                </label>
                <input
                  id="explorer-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Contoh: Nadia Kelas 7A"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                {nameError && <p className="mt-1.5 text-xs font-medium text-red-600">{nameError}</p>}
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-2">Pilih Warna Seragam Avatar 3D</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AVATAR_CHOICES.map((c) => {
                    const selected = profile.avatarColor === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onUpdateProfile({ avatarColor: c.id })}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors min-h-[40px] ${
                          selected
                            ? 'bg-white border-sky-600 text-slate-900 ring-1 ring-sky-600'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.swatch}`} />
                        <span className="truncate">{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleBegin()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              <Play className="w-4 h-4" />
              <span>{profile.hasStarted ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Petunjuk</span>
            </button>

            <button
              type="button"
              onClick={() => setShowProfilePanel((v) => !v)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-sm font-medium transition-colors min-h-[44px]"
            >
              <User className="w-4 h-4" />
              <span>{showProfilePanel ? 'Tutup Profil' : 'Profil'}</span>
            </button>
          </div>

          {/* 4-stage learning summary */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <Compass className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>5 Misi Eksplorasi 3D (Rumah, Sekolah, Masyarakat, Lab, Tantangan)</span>
            </div>
            <div className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Pendekatan STEM Nyata & Umpan Balik Otomatis</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
