import React, { useState } from 'react';
import { BookOpen, GraduationCap, Info, Layers, Users } from 'lucide-react';
import { MISSIONS_META } from '../data/curriculum';
import { MissionId } from '../types/mpi';

interface GuideModalProps {
  onBack: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onBack }) => {
  const [tab, setTab] = useState<'murid' | 'guru' | 'kurikulum'>('murid');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Dokumentasi & Panduan Penggunaan · SMP Kristen Aletheia
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Petunjuk Murid, Panduan Guru & Pemetaan STEM
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start sm:self-auto min-h-[40px]"
        >
          Kembali
        </button>
      </div>

      {/* Tab switcher */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('murid')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'murid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Petunjuk Murid</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('guru')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'guru' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Panduan Guru</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('kurikulum')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'kurikulum' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Peta Konsep & STEM</span>
        </button>
      </div>

      {tab === 'murid' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Cara Menjelajah MPI 3D Patuh Terhadap Norma
          </h2>
          <ol className="space-y-3 text-sm text-slate-700 list-decimal pl-5 leading-relaxed">
            <li>
              <strong>Atur Profil Penjelajah:</strong> Isi namamu dan pilih warna seragam avatar 3D di halaman pembuka atau melalui tombol Profil di kanan atas.
            </li>
            <li>
              <strong>Jelajahi Materi 3D:</strong> Buka menu <em>Materi</em>, klik pilar atau objek 3D berwarna biru untuk mempelajari kedudukan manusia, pentingnya norma, dan 4 jenis norma.
            </li>
            <li>
              <strong>Navigasi Dunia 3D:</strong> Geser layar dengan mouse atau sentuhan untuk memutar kamera, gunakan gulir untuk zoom, gunakan tombol <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">WASD</span> / panah atau D-Pad di kontrol bawah untuk menggerakkan avatar, dan klik penanda kristal hotspot.
            </li>
            <li>
              <strong>Selesaikan 5 Misi Secara Bertahap:</strong> Mulai dari Misi 1 (Rumah), Misi 2 (Sekolah), Misi 3 (Masyarakat), Misi 4 (Lab Maya Norma), hingga Misi 5 (Matematika Norma).
            </li>
            <li>
              <strong>Simpan Otomatis & Evaluasi:</strong> Progresmu tersimpan otomatis di peramban perangkat ini. Setelah 5 misi selesai, kerjakan Evaluasi Akhir untuk melihat laporan belajarmu.
            </li>
          </ol>
        </div>
      )}

      {tab === 'guru' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm text-amber-950">
              <p className="font-semibold">Catatan Konfirmasi Materi Referensi (Untuk Guru Pengampu)</p>
              <p className="leading-relaxed">
                Dokumen materi lampiran belum disertakan pada saat pembuatan media. Seluruh substansi disusun mengikuti capaian Kurikulum Merdeka Pendidikan Pancasila Kelas VII Fase D (manusia sebagai makhluk Tuhan YME, individu, dan sosial; pengertian & fungsi norma; 4 norma: Agama, Kesusilaan, Kesopanan, Hukum). Mohon konfirmasi kesesuaian istilah khusus atau tata tertib khas SMP Kristen Aletheia sebelum digunakan di kelas.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Alur Pembelajaran di Kelas (Explore → Reflect)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Media ini mendukung model pembelajaran mendalam (<em>Deep Learning</em> & <em>Experiential Learning</em>): murid mengeksplorasi lingkungan 3D (Explore), menemukan kasus (Discover), menyelidiki dampak di Lab Maya (Investigate), merancang solusi sosial (Engineer), menghitung data kepatuhan (Solve), lalu merefleksikan perilaku melalui laporan asesmen (Reflect).
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-slate-900">8 Tujuan Pembelajaran yang Tercakup</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
              <li>Menjelaskan manusia sebagai makhluk Tuhan YME, individu, dan sosial.</li>
              <li>Mengidentifikasi pengertian dan pentingnya norma masyarakat.</li>
              <li>Menjelaskan hubungan norma dengan keteraturan sosial.</li>
              <li>Membedakan perilaku sesuai dan tidak sesuai norma.</li>
              <li>Menganalisis penerapan norma di keluarga, sekolah, dan masyarakat.</li>
              <li>Mengidentifikasi akibat dari pelanggaran norma.</li>
              <li>Menentukan tindakan tepat menghadapi permasalahan sosial.</li>
              <li>Membiasakan sikap disiplin, tanggung jawab, dan menghargai sesama.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'kurikulum' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 overflow-x-auto">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Matriks Pemetaan 5 Misi & Integrasi STEM
            </h2>
          </div>

          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-semibold">Misi</th>
                <th className="py-2 pr-4 font-semibold">STEM</th>
                <th className="py-2 pr-4 font-semibold">Aktivitas Interaktif</th>
                <th className="py-2 font-semibold">Indikator Keberhasilan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {([1, 2, 3, 4, 5] as MissionId[]).map((id) => {
                const m = MISSIONS_META[id];
                return (
                  <tr key={id} className="align-top">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{m.title}</td>
                    <td className="py-3 pr-4 text-sky-700 font-medium">{m.stem.join(' + ')}</td>
                    <td className="py-3 pr-4 text-slate-700">{m.stemActivity}</td>
                    <td className="py-3 text-slate-600">{m.successIndicator}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
