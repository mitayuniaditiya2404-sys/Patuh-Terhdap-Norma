import { HotspotInfo, MissionId, NormaType, StemDomain, VirtualActorConfig } from '../types/mpi';

export const NORMA_LABELS: Record<NormaType, { name: string; color: string; bg: string; source: string; sanction: string }> = {
  agama: {
    name: 'Norma Agama',
    color: '#0284C7',
    bg: '#E0F2FE',
    source: 'Wahyu Tuhan Yang Maha Esa melalui kitab suci dan ajaran agama.',
    sanction: 'Sanksi bersifat tidak langsung (dosa dan penyesalan batin di akhirat).',
  },
  kesusilaan: {
    name: 'Norma Kesusilaan',
    color: '#059669',
    bg: '#D1FAE5',
    source: 'Suara hati nurani manusia tentang baik dan buruk.',
    sanction: 'Rasa bersalah, malu, dan penyesalan mendalam dalam diri sendiri.',
  },
  kesopanan: {
    name: 'Norma Kesopanan',
    color: '#D97706',
    bg: '#FEF3C7',
    source: 'Pergaulan hidup masyarakat, adat istiadat, dan tata krama setempat.',
    sanction: 'Teguran, cemoohan, atau pengucilan dari pergaulan masyarakat.',
  },
  hukum: {
    name: 'Norma Hukum',
    color: '#DC2626',
    bg: '#FEE2E2',
    source: 'Lembaga resmi negara (undang-undang, peraturan pemerintah, tata tertib resmi).',
    sanction: 'Sanksi tegas dan memaksa berupa denda, hukuman kurungan, atau sanksi administratif.',
  },
};

export interface MissionMeta {
  id: MissionId;
  title: string;
  shortTitle: string;
  location: string;
  stem: StemDomain[];
  stemLabel: string;
  objective: string;
  stemActivity: string;
  successIndicator: string;
}

export const MISSIONS_META: Record<MissionId, MissionMeta> = {
  1: {
    id: 1,
    title: 'Misi 1 — Detektif Norma di Rumah',
    shortTitle: 'Detektif Rumah',
    location: 'Rumah dan Lingkungan Keluarga',
    stem: ['Science'],
    stemLabel: 'Science (Observasi Sebab-Akibat)',
    objective: 'Mengidentifikasi perilaku anggota keluarga yang sesuai dan tidak sesuai norma serta mengenali jenis normanya.',
    stemActivity: 'Mengamati 4 titik hotspot di rumah 3D lalu mengelompokkan 6 perilaku keluarga.',
    successIndicator: 'Menemukan seluruh hotspot rumah dan mengelompokkan minimal 5 dari 6 perilaku dengan tepat.',
  },
  2: {
    id: 2,
    title: 'Misi 2 — Penjaga Ketertiban Sekolah',
    shortTitle: 'Ketertiban Sekolah',
    location: 'Lingkungan SMP Kristen Aletheia',
    stem: ['Technology'],
    stemLabel: 'Technology (Simulasi Keputusan Digital)',
    objective: 'Menentukan tindakan yang tepat dalam kasus keterlambatan, kebersihan kelas, antrean kantin, dan sikap menghargai teman.',
    stemActivity: 'Mengambil 4 keputusan langsung pada objek 3D sekolah dan mengamati perubahan lingkungan.',
    successIndicator: 'Menyelesaikan ke-4 skenario sekolah hingga indikator ketertiban mencapai 100%.',
  },
  3: {
    id: 3,
    title: 'Misi 3 — Penyelamat Ketertiban Masyarakat',
    shortTitle: 'Ketertiban Masyarakat',
    location: 'Jalan Raya, Taman Warga & Pos Ronda',
    stem: ['Engineering'],
    stemLabel: 'Engineering (Rekayasa Solusi Sosial)',
    objective: 'Menganalisis pelanggaran norma di masyarakat dan merancang solusi sistematis yang efektif.',
    stemActivity: 'Menjalankan tahapan engineering (identifikasi masalah, pilih rancangan solusi, uji hasil) pada 3 kasus publik.',
    successIndicator: 'Merancang dan menguji solusi yang tepat untuk ketiga kawasan masyarakat.',
  },
  4: {
    id: 4,
    title: 'Misi 4 — Eksperimen di Lab Maya Norma',
    shortTitle: 'Lab Maya Norma',
    location: 'Laboratorium Maya Norma',
    stem: ['Science', 'Technology', 'Engineering'],
    stemLabel: 'Science + Technology + Engineering',
    objective: 'Menguji hipotesis tentang pengaruh tingkat kepatuhan warga terhadap keteraturan dan harmoni sosial.',
    stemActivity: 'Menjalankan simulasi pembanding (kepatuhan rendah vs kepatuhan tinggi) di Lab Maya 3D dan menarik kesimpulan.',
    successIndicator: 'Merekam minimal 2 skenario simulasi pembanding dan menyimpan kesimpulan eksperimen.',
  },
  5: {
    id: 5,
    title: 'Misi 5 — Tantangan Master Norma',
    shortTitle: 'Master Matematika Norma',
    location: 'Ruang Tantangan & Analisis Data',
    stem: ['Mathematics'],
    stemLabel: 'Mathematics (Analisis Data & Persentase)',
    objective: 'Menghitung tingkat kepatuhan berbasis data simulasi, membaca grafik perbandingan, dan memilih solusi terbaik.',
    stemActivity: 'Menyelesaikan 4 soal analisis kuantitatif dan perhitungan persentase kepatuhan.',
    successIndicator: 'Menyelesaikan seluruh tantangan perhitungan dan analisis data kasus terpadu.',
  },
};

export interface MateriModule {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  keyPoints: {
    id: string;
    heading: string;
    detail: string;
    example: string;
    objectLabel: string;
  }[];
  quickCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const MATERI_MODULES: MateriModule[] = [
  {
    id: 'hakikat-manusia',
    title: '1. Kedudukan Manusia',
    subtitle: 'Makhluk Tuhan YME, Individu, dan Sosial',
    summary:
      'Setiap manusia memiliki tiga kodrat utama yang saling terhubung dan menjadi alasan mengapa aturan bersama diperlukan.',
    keyPoints: [
      {
        id: 'makhluk-tuhan',
        heading: 'Makhluk Tuhan Yang Maha Esa',
        detail:
          'Manusia diciptakan dengan akal budi dan hati nurani serta memiliki kewajiban beribadah, bersyukur, dan berbuat kebaikan.',
        example: 'Berdoa sebelum belajar di kelas dan jujur saat tidak diawasi.',
        objectLabel: 'Pilar Iman & Nurani (Klik di 3D)',
      },
      {
        id: 'makhluk-individu',
        heading: 'Makhluk Individu',
        detail:
          'Setiap murid memiliki keunikan sifat, bakat, hak pribadi, dan tanggung jawab atas dirinya sendiri.',
        example: 'Mengatur waktu belajar, menjaga kebersihan diri, dan mengembangkan minat.',
        objectLabel: 'Pilar Kemandirian Diri (Klik di 3D)',
      },
      {
        id: 'makhluk-sosial',
        heading: 'Makhluk Sosial (Zoon Politikon)',
        detail:
          'Manusia tidak dapat hidup sendiri dan selalu berinteraksi dengan keluarga, teman sekolah, serta masyarakat.',
        example: 'Bekerja sama dalam piket kelas dan saling menghormati antarwarga.',
        objectLabel: 'Pilar Interaksi Sosial (Klik di 3D)',
      },
    ],
    quickCheck: {
      question:
        'Mengapa manusia sebagai makhluk sosial membutuhkan norma dalam kehidupan sehari-hari?',
      options: [
        'Agar setiap orang bebas bertindak tanpa memikirkan orang lain',
        'Untuk menyelaraskan kepentingan individu sehingga tercipta ketertiban bersama',
        'Supaya semua murid memiliki hobi yang sama persis',
      ],
      correctIndex: 1,
      explanation:
        'Benar! Sebagai makhluk sosial, kepentingan antarmanusia bisa berbenturan jika tidak diatur. Norma menjaga keseimbangan hak dan kewajiban.',
    },
  },
  {
    id: 'pengertian-norma',
    title: '2. Pengertian & Pentingnya Norma',
    subtitle: 'Pedoman Perilaku dan Keteraturan Sosial',
    summary:
      'Norma adalah kaidah atau aturan yang disepakati bersama sebagai pedoman perilaku agar kehidupan berjalan tertib, adil, dan harmonis.',
    keyPoints: [
      {
        id: 'arti-norma',
        heading: 'Apa Itu Norma?',
        detail:
          'Norma merupakan tolok ukur perilaku yang berisi perintah (hal yang harus dilakukan) dan larangan (hal yang harus dihindari).',
        example: 'Perintah membuang sampah pada tempatnya dan larangan mencontek saat ujian.',
        objectLabel: 'Kompas Aturan Sosial (Klik di 3D)',
      },
      {
        id: 'fungsi-ketertiban',
        heading: 'Hubungan Norma dengan Ketertiban',
        detail:
          'Ketika norma dipatuhi, hak setiap orang terlindungi, konflik berkurang, dan lingkungan menjadi aman serta nyaman.',
        example: 'Antre tertib di kantin membuat semua murid terlayani lebih cepat dan adil.',
        objectLabel: 'Neraca Keteraturan (Klik di 3D)',
      },
      {
        id: 'dampak-pelanggaran',
        heading: 'Akibat Pelanggaran Norma',
        detail:
          'Mengabaikan norma menimbulkan kekacauan, merugikan orang lain, merusak kepercayaan, dan mendatangkan sanksi.',
        example: 'Menerobos lampu merah membahayakan keselamatan diri sendiri dan pengguna jalan lain.',
        objectLabel: 'Indikator Dampak (Klik di 3D)',
      },
    ],
    quickCheck: {
      question:
        'Manakah dampak yang langsung dirasakan jika aturan antrean di sekolah diabaikan?',
      options: [
        'Pelayanan menjadi lebih cepat dan rapi',
        'Timbul saling dorong, pertengkaran, dan kerugian bagi yang datang lebih awal',
        'Semua siswa mendapat penghargaan kedisiplinan',
      ],
      correctIndex: 1,
      explanation:
        'Tepat sekali. Tanpa kepatuhan terhadap norma antre, keteraturan hilang dan memicu konflik antarsesama murid.',
    },
  },
  {
    id: 'empat-norma',
    title: '3. Empat Jenis Norma',
    subtitle: 'Agama, Kesusilaan, Kesopanan, dan Hukum',
    summary:
      'Di masyarakat Indonesia berlaku empat macam norma yang saling melengkapi dalam kehidupan di rumah, sekolah, dan masyarakat.',
    keyPoints: [
      {
        id: 'norma-agama',
        heading: 'Norma Agama',
        detail: NORMA_LABELS.agama.source + ' ' + NORMA_LABELS.agama.sanction,
        example: 'Beribadah tepat waktu, berdoa sebelum makan, dan mengasihi sesama.',
        objectLabel: 'Pilar 1: Norma Agama',
      },
      {
        id: 'norma-kesusilaan',
        heading: 'Norma Kesusilaan',
        detail: NORMA_LABELS.kesusilaan.source + ' ' + NORMA_LABELS.kesusilaan.sanction,
        example: 'Mengembalikan barang teman yang tertinggal dan berkata jujur.',
        objectLabel: 'Pilar 2: Norma Kesusilaan',
      },
      {
        id: 'norma-kesopanan',
        heading: 'Norma Kesopanan',
        detail: NORMA_LABELS.kesopanan.source + ' ' + NORMA_LABELS.kesopanan.sanction,
        example: 'Mengucapkan permisi saat lewat di depan guru dan berbicara santun kepada orang tua.',
        objectLabel: 'Pilar 3: Norma Kesopanan',
      },
      {
        id: 'norma-hukum',
        heading: 'Norma Hukum',
        detail: NORMA_LABELS.hukum.source + ' ' + NORMA_LABELS.hukum.sanction,
        example: 'Memakai helm standar saat dibonceng motor dan mematuhi tata tertib sekolah.',
        objectLabel: 'Pilar 4: Norma Hukum',
      },
    ],
    quickCheck: {
      question:
        'Sanksi berupa rasa malu, bersalah, dan gelisah dalam hati merupakan akibat dari pelanggaran norma...',
      options: ['Norma Hukum', 'Norma Kesusilaan', 'Norma Kesopanan'],
      correctIndex: 1,
      explanation:
        'Benar! Norma kesusilaan bersumber dari suara hati nurani manusia, sehingga sanksinya berupa rasa bersalah dan penyesalan batin.',
    },
  },
];

// --- MISSION 1 DATA (Rumah & Keluarga - Science) ---
export const MISSION_1_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'm1-meja-makan',
    title: 'Meja Makan Keluarga',
    locationLabel: 'Ruang Makan',
    position: [-2.8, 1.3, -1.6],
    norma: 'agama',
    summary: 'Keluarga berkumpul untuk makan malam dan berdoa bersama sebelum makan sebagai wujud syukur.',
  },
  {
    id: 'm1-ruang-tamu',
    title: 'Ruang Tamu',
    locationLabel: 'Ruang Keluarga',
    position: [2.6, 1.4, -1.5],
    norma: 'kesopanan',
    summary: 'Kakak menyapa dan mencium tangan orang tua dengan tutur kata santun sebelum berangkat ke sekolah.',
  },
  {
    id: 'm1-kamar-belajar',
    title: 'Sudut Meja Belajar',
    locationLabel: 'Kamar Anak',
    position: [-2.8, 1.3, 2.2],
    norma: 'kesusilaan',
    summary: 'Adik sempat tergoda menyalin PR dari teman, tetapi memilih jujur mengerjakan sendiri sesuai hati nurani.',
  },
  {
    id: 'm1-teras-sampah',
    title: 'Teras & Tempat Sampah',
    locationLabel: 'Halaman Rumah',
    position: [2.7, 1.2, 2.2],
    norma: 'kesopanan',
    summary: 'Terlihat bungkus makanan berserakan di teras padahal tempat sampah terpilah tersedia di samping pintu.',
  },
];

export interface BehaviorCard {
  id: string;
  text: string;
  compliant: boolean;
  norma: NormaType;
  feedback: string;
}

export const MISSION_1_CARDS: BehaviorCard[] = [
  {
    id: 'c1',
    text: 'Berdoa bersama keluarga sebelum menyantap sarapan',
    compliant: true,
    norma: 'agama',
    feedback: 'Sesuai Norma Agama: menunjukkan rasa syukur kepada Tuhan Yang Maha Esa.',
  },
  {
    id: 'c2',
    text: 'Membuang bungkus jajanan di lantai teras padahal ada tempat sampah',
    compliant: false,
    norma: 'kesopanan',
    feedback: 'Tidak Sesuai Norma Kesopanan & Kebersihan: merepotkan anggota keluarga lain dan merusak kenyamanan rumah.',
  },
  {
    id: 'c3',
    text: 'Mengucapkan permisi dan nada lembut saat meminta izin kepada orang tua',
    compliant: true,
    norma: 'kesopanan',
    feedback: 'Sesuai Norma Kesopanan: menghormati orang tua dalam pergaulan keluarga.',
  },
  {
    id: 'c4',
    text: 'Mengakui kesalahan dengan jujur saat tidak sengaja memecahkan gelas',
    compliant: true,
    norma: 'kesusilaan',
    feedback: 'Sesuai Norma Kesusilaan: kejujuran berasal dari suara hati nurani yang baik.',
  },
  {
    id: 'c5',
    text: 'Menyetel musik keras-keras tengah malam saat anggota keluarga tidur',
    compliant: false,
    norma: 'kesopanan',
    feedback: 'Tidak Sesuai Norma Kesopanan & Kesusilaan: mengabaikan hak istirahat dan kenyamanan orang lain.',
  },
  {
    id: 'c6',
    text: 'Mematuhi kesepakatan jam belajar dan merapikan buku setelah selesai',
    compliant: true,
    norma: 'hukum',
    feedback: 'Sesuai aturan keluarga (selaras kedisiplinan norma): melatih tanggung jawab sejak di rumah.',
  },
];

// --- MISSION 2 DATA (Sekolah - Technology Decision Making) ---
export interface SchoolScenario {
  id: string;
  hotspotTitle: string;
  locationLabel: string;
  position: [number, number, number];
  norma: NormaType;
  caseText: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    consequence: string;
    feedback: string;
  }[];
}

export const MISSION_2_SCENARIOS: SchoolScenario[] = [
  {
    id: 'm2-gerbang',
    hotspotTitle: 'Gerbang Sekolah (06.58 WIB)',
    locationLabel: 'Gerbang SMP',
    position: [0, 1.6, 3.6],
    norma: 'hukum',
    caseText:
      'Bel masuk SMP Kristen Aletheia berbunyi pukul 07.00. Kamu melihat seorang teman baru datang pukul 07.12 dan berniat melompati pagar belakang agar tidak dicatat guru piket.',
    options: [
      {
        id: 'opt-a',
        label: 'Mengingatkan teman agar masuk lewat gerbang resmi dan melapor dengan jujur kepada guru piket.',
        isCorrect: true,
        consequence: 'Gerbang sekolah tertib, teman belajar bertanggung jawab dan aman dari bahaya memanjat pagar.',
        feedback: 'Tepat! Mematuhi tata tertib sekolah mencerminkan norma hukum/aturan sekolah serta kejujuran (kesusilaan).',
      },
      {
        id: 'opt-b',
        label: 'Membantunya memanjat pagar agar tidak mendapat catatan keterlambatan.',
        isCorrect: false,
        consequence: 'Teman berisiko terjatuh dan mengulang kebiasaan melanggar aturan.',
        feedback: 'Kurang tepat. Membantu teman melanggar tata tertib justru membahayakan keselamatannya dan tidak melatih disiplin.',
      },
      {
        id: 'opt-c',
        label: 'Menertawakannya dari jauh tanpa peduli.',
        isCorrect: false,
        consequence: 'Teman tetap melompat pagar dan suasana sekolah menjadi kurang peduli.',
        feedback: 'Kurang tepat. Sebagai bagian dari warga sekolah, kita sebaiknya mengingatkan teman dengan cara yang santun.',
      },
    ],
  },
  {
    id: 'm2-kelas',
    hotspotTitle: 'Ruang Kelas VII (Jadwal Piket)',
    locationLabel: 'Kelas VII',
    position: [-3.2, 1.5, -0.6],
    norma: 'kesusilaan',
    caseText:
      'Usai istirahat, beberapa lembar kertas dan botol minum tertinggal di kolong meja. Hari ini giliran kelompokmu bertugas piket kelas.',
    options: [
      {
        id: 'opt-a',
        label: 'Mengajak anggota piket memilah dan membuang sampah ke tempat sampah sebelum pelajaran dimulai.',
        isCorrect: true,
        consequence: 'Ruang kelas bersih, nyaman untuk belajar, dan jadwal piket berjalan adil.',
        feedback: 'Hebat! Menjalankan piket menunjukkan tanggung jawab, disiplin, dan kepedulian terhadap kenyamanan bersama.',
      },
      {
        id: 'opt-b',
        label: 'Menyembunyikan sampah ke laci meja supaya terlihat bersih dari depan.',
        isCorrect: false,
        consequence: 'Kelas tetap berbau dan kotor sehingga mengganggu kenyamanan belajar.',
        feedback: 'Belum tepat. Menyembunyikan sampah tidak menyelesaikan masalah dan bertentangan dengan kejujuran.',
      },
    ],
  },
  {
    id: 'm2-kantin',
    hotspotTitle: 'Kantin Sehat Sekolah',
    locationLabel: 'Kantin',
    position: [3.2, 1.5, -0.6],
    norma: 'kesopanan',
    caseText:
      'Saat jam istirahat, antrean di loket kantin cukup panjang. Seorang teman mengajakmu langsung menyelip ke barisan paling depan karena mengenal petugas kantin.',
    options: [
      {
        id: 'opt-a',
        label: 'Menolak dengan sopan dan tetap mengantre dari belakang bersama teman lainnya.',
        isCorrect: true,
        consequence: 'Barisan antrean kantin tetap teratur dan semua murid merasa diperlakukan adil.',
        feedback: 'Bagus sekali! Mengantre dengan tertib adalah wujud norma kesopanan dan penghargaan terhadap hak orang lain.',
      },
      {
        id: 'opt-b',
        label: 'Ikut menyerobot antrean supaya cepat kembali ke kelas.',
        isCorrect: false,
        consequence: 'Murid yang sudah menunggu lama merasa kesal dan terjadi keributan kecil.',
        feedback: 'Kurang tepat. Menyerobot antrean melanggar norma kesopanan dan merugikan teman yang datang lebih dahulu.',
      },
    ],
  },
  {
    id: 'm2-selasar',
    hotspotTitle: 'Selasar Persahabatan',
    locationLabel: 'Taman Sekolah',
    position: [0, 1.4, -3.2],
    norma: 'kesusilaan',
    caseText:
      'Di selasar sekolah, seorang murid baru diejek logat bicaranya oleh sekelompok siswa lain sehingga ia tampak murung.',
    options: [
      {
        id: 'opt-a',
        label: 'Mendekati murid baru tersebut, menyapanya dengan ramah, dan mengingatkan teman lain untuk saling menghargai.',
        isCorrect: true,
        consequence: 'Suasana selasar menjadi hangat, inklusif, dan bebas perundungan.',
        feedback: 'Luar biasa! Menghargai keberagaman teman adalah inti norma kesusilaan dan kesopanan di sekolah.',
      },
      {
        id: 'opt-b',
        label: 'Ikut merekam kejadian itu untuk dijadikan bahan bercanda di grup kelas.',
        isCorrect: false,
        consequence: 'Perasaan murid baru makin terluka dan iklim sekolah menjadi tidak aman.',
        feedback: 'Tidak tepat. Mengejek atau menyebarluaskan rasa malu orang lain melanggar norma kesusilaan dan etika pergaulan.',
      },
    ],
  },
];

// --- MISSION 3 DATA (Masyarakat - Engineering Problem Solving) ---
export interface EngineeringCase {
  id: string;
  title: string;
  locationLabel: string;
  position: [number, number, number];
  norma: NormaType;
  problemSummary: string;
  step1Question: string;
  step1Options: { label: string; isCorrect: boolean; hint: string }[];
  step2Question: string;
  step2Options: { label: string; isCorrect: boolean; designEffect: string; hint: string }[];
}

export const MISSION_3_CASES: EngineeringCase[] = [
  {
    id: 'm3-jalan',
    title: 'Simpang Jalan Raya Sekolah',
    locationLabel: 'Jalan Raya',
    position: [-3.0, 1.5, 1.2],
    norma: 'hukum',
    problemSummary:
      'Banyak pengendara motor tidak memakai helm dan sering berhenti melewati garis zebra cross saat lampu merah.',
    step1Question: 'Tahap 1 (Identifikasi Masalah): Norma utama apa yang dilanggar dan apa risikonya?',
    step1Options: [
      {
        label: 'Melanggar Norma Hukum lalu lintas; berisiko kecelakaan dan membahayakan pejalan kaki.',
        isCorrect: true,
        hint: '',
      },
      {
        label: 'Hanya melanggar selera warna kendaraan; tidak menimbulkan bahaya.',
        isCorrect: false,
        hint: 'Perhatikan keselamatan pejalan kaki dan aturan UU Lalu Lintas.',
      },
    ],
    step2Question: 'Tahap 2 (Perancangan & Uji Solusi Engineering): Rancangan solusi apa yang paling efektif untuk diuji di simpang jalan?',
    step2Options: [
      {
        label: 'Memperjelas marka zebra cross, memasang rambu wajib helm & garis henti, serta edukasi tertib lalu lintas.',
        isCorrect: true,
        designEffect: 'Pengendara berhenti tertib di belakang zebra cross dan seluruh pengendara memakai helm.',
        hint: '',
      },
      {
        label: 'Mematikan lampu lalu lintas agar pengendara bebas melaju tanpa berhenti.',
        isCorrect: false,
        designEffect: 'Terjadi kemacetan dan potensi tabrakan di persimpangan.',
        hint: 'Menghilangkan pengatur lalu lintas justru membuat simpang jalan makin kacau.',
      },
    ],
  },
  {
    id: 'm3-taman',
    title: 'Taman Bermain Warga',
    locationLabel: 'Taman Kota',
    position: [3.0, 1.5, 1.2],
    norma: 'kesopanan',
    problemSummary:
      'Bangku taman dicoret-coret dan sampah plastik menumpuk di sekitar kolam taman karena tempat sampah kurang terlihat.',
    step1Question: 'Tahap 1 (Identifikasi Masalah): Mengapa perilaku ini merugikan masyarakat?',
    step1Options: [
      {
        label: 'Merusak fasilitas umum, melanggar norma kesopanan serta aturan ketertiban lingkungan.',
        isCorrect: true,
        hint: '',
      },
      {
        label: 'Coretan membuat bangku lebih tahan air hujan.',
        isCorrect: false,
        hint: 'Vandalisme merusak keindahan dan hak warga menikmati taman bersih.',
      },
    ],
    step2Question: 'Tahap 2 (Perancangan & Uji Solusi Engineering): Bagaimana solusi terpadu untuk memulihkan taman?',
    step2Options: [
      {
        label: 'Menyediakan tempat sampah terpilah yang mudah dijangkau, papan ajakan santun, dan kerja bakti warga.',
        isCorrect: true,
        designEffect: 'Taman kembali bersih, bangku rapi tanpa coretan, dan warga nyaman beraktivitas.',
        hint: '',
      },
      {
        label: 'Mengunci taman selamanya sehingga tidak ada warga yang boleh masuk.',
        isCorrect: false,
        designEffect: 'Warga kehilangan ruang publik padahal masalah perilaku belum diselesaikan.',
        hint: 'Solusi terbaik harus memperbaiki perilaku dan fasilitas agar taman tetap bisa dinikmati bersama.',
      },
    ],
  },
  {
    id: 'm3-ronda',
    title: 'Pos Ronda & Lingkungan RT',
    locationLabel: 'Lingkungan RT',
    position: [0, 1.5, -3.0],
    norma: 'kesopanan',
    problemSummary:
      'Sekelompok warga menyalakan knalpot bising dan musik keras pukul 23.30 WIB ketika tetangga sedang sakit dan lansia beristirahat.',
    step1Question: 'Tahap 1 (Identifikasi Masalah): Nilai norma apa yang terabaikan dalam kasus ini?',
    step1Options: [
      {
        label: 'Norma kesopanan dan kesusilaan karena mengabaikan empati serta kenyamanan istirahat warga sekitar.',
        isCorrect: true,
        hint: '',
      },
      {
        label: 'Tidak ada norma yang dilanggar karena suara keras selalu menghibur semua orang.',
        isCorrect: false,
        hint: 'Ingat hak istirahat warga pada malam hari dan rasa empati.',
      },
    ],
    step2Question: 'Tahap 2 (Perancangan & Uji Solusi Engineering): Langkah penyelesaian apa yang paling tepat?',
    step2Options: [
      {
        label: 'Melapor ke pengurus RT/pos ronda untuk menegur secara persuasif dan menyepakati batas jam tenang malam.',
        isCorrect: true,
        designEffect: 'Suasana malam lingkungan RT kembali tenang, tetangga dapat beristirahat, dan kerukunan terjaga.',
        hint: '',
      },
      {
        label: 'Membalas dengan menyalakan suara yang lebih keras lagi ke rumah mereka.',
        isCorrect: false,
        designEffect: 'Konflik antartetangga memanas dan kebisingan makin parah.',
        hint: 'Membalas pelanggaran dengan pelanggaran baru tidak menciptakan ketertiban.',
      },
    ],
  },
];

// --- VIRTUAL LAB ACTORS (Misi 4 & Lab Maya) ---
export const INITIAL_LAB_ACTORS: Record<'sekolah' | 'masyarakat', VirtualActorConfig[]> = {
  sekolah: [
    { id: 'a1', name: 'Raka', role: 'Siswa Piket', normFocus: 'kesusilaan', compliant: false },
    { id: 'a2', name: 'Sinta', role: 'Pengantre Kantin', normFocus: 'kesopanan', compliant: true },
    { id: 'a3', name: 'Dimas', role: 'Siswa di Gerbang', normFocus: 'hukum', compliant: false },
    { id: 'a4', name: 'Nadia', role: 'Ketua Kelas', normFocus: 'agama', compliant: true },
    { id: 'a5', name: 'Bagas', role: 'Siswa Istirahat', normFocus: 'kesopanan', compliant: false },
    { id: 'a6', name: 'Lina', role: 'Teman Sebangku', normFocus: 'kesusilaan', compliant: true },
  ],
  masyarakat: [
    { id: 'm1', name: 'Pak Budi', role: 'Pengendara Motor', normFocus: 'hukum', compliant: false },
    { id: 'm2', name: 'Ibu Sari', role: 'Pejalan Kaki', normFocus: 'hukum', compliant: true },
    { id: 'm3', name: 'Andi', role: 'Pengunjung Taman', normFocus: 'kesopanan', compliant: false },
    { id: 'm4', name: 'Kakek Tono', role: 'Warga Lansia', normFocus: 'agama', compliant: true },
    { id: 'm5', name: 'Reno', role: 'Pemuda Kampung', normFocus: 'kesopanan', compliant: false },
    { id: 'm6', name: 'Maya', role: 'Relawan RT', normFocus: 'kesusilaan', compliant: true },
  ],
};

// --- MISSION 5 DATA (Mathematics & Data Analysis) ---
export interface MathChallenge {
  id: string;
  title: string;
  contextData: string;
  question: string;
  type: 'numeric' | 'choice';
  expectedNumber?: number;
  unit?: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation: string;
}

export const MISSION_5_CHALLENGES: MathChallenge[] = [
  {
    id: 'math-1',
    title: 'Menghitung Persentase Kepatuhan Kantin',
    contextData:
      'Hasil pengamatan ilustratif di kantin sekolah mencatat: dari 20 siswa yang membeli makanan saat istirahat, 15 siswa mengantre tertib dan membuang bungkus ke tempat sampah, sedangkan 5 siswa menyerobot antrean.',
    question: 'Berapakah persentase kepatuhan siswa pada data pengamatan tersebut? (Tulis angka persennya, misal 75)',
    type: 'numeric',
    expectedNumber: 75,
    unit: '%',
    explanation: 'Persentase kepatuhan = (15 / 20) × 100% = 75%. Angka ini menjadi dasar evaluasi ketertiban kantin.',
  },
  {
    id: 'math-2',
    title: 'Selisih Peningkatan Indeks Ketertiban',
    contextData:
      'Dalam simulasi Lab Maya (data ilustratif), skenario A (hanya 2 dari 6 warga patuh) menghasilkan Indeks Ketertiban 34 poin. Setelah solusi aturan diterapkan pada skenario B (6 dari 6 warga patuh), Indeks Ketertiban naik menjadi 98 poin.',
    question: 'Berapa poin peningkatan Indeks Ketertiban dari Skenario A ke Skenario B?',
    type: 'numeric',
    expectedNumber: 64,
    unit: 'poin',
    explanation: 'Selisih peningkatan = 98 - 34 = 64 poin. Kepatuhan menyeluruh meningkatkan keteraturan sosial secara signifikan.',
  },
  {
    id: 'math-3',
    title: 'Membaca Grafik Distribusi Pelanggaran',
    contextData:
      'Data mingguan ilustratif mencatat total 24 catatan pelanggaran ringan: Norma Kesopanan = 12 kasus, Norma Hukum/Tata Tertib = 6 kasus, Norma Kesusilaan = 4 kasus, dan Norma Agama = 2 kasus.',
    question: 'Kategori norma manakah yang menyumbang tepat 50% (setengah) dari seluruh catatan kasus?',
    type: 'choice',
    options: [
      'Norma Hukum / Tata Tertib (6 dari 24 kasus)',
      'Norma Kesopanan (12 dari 24 kasus)',
      'Norma Kesusilaan (4 dari 24 kasus)',
    ],
    correctOptionIndex: 1,
    explanation: 'Tepat! 12 / 24 = 0,5 = 50%. Dengan mengetahui proporsi terbesar, sekolah dapat memfokuskan program pembiasaan sopan santun.',
  },
  {
    id: 'math-4',
    title: 'Memilih Kebijakan Sosial Terbaik Berbasis Data',
    contextData:
      'Tiga rancangan solusi diuji di lingkungan masyarakat: Opsi 1 (tanpa rambu, hanya himbauan lisan) kepatuhan naik ke 45%; Opsi 2 (rambu jelas + tempat sampah terpilah + teladan warga) kepatuhan naik ke 92%; Opsi 3 (menutup taman umum) kepatuhan tidak terukur karena warga tidak bisa beraktivitas.',
    question: 'Berdasarkan prinsip efektivitas solusi dan data simulasi, kebijakan manakah yang paling tepat dipilih?',
    type: 'choice',
    options: [
      'Opsi 1 karena paling sedikit perubahannya',
      'Opsi 2 karena menggabungkan rekayasa fasilitas dan pembiasaan norma dengan kepatuhan tertinggi (92%)',
      'Opsi 3 karena menghentikan semua aktivitas warga',
    ],
    correctOptionIndex: 1,
    explanation: 'Benar! Opsi 2 memberikan peningkatan kepatuhan tertinggi (92%) sekaligus tetap menjaga hak warga beraktivitas dengan aman.',
  },
];

// --- SUMMATIVE EVALUATION (10 Questions mapped to 5 Competencies) ---
export interface EvaluationQuestion {
  id: string;
  competency:
    | 'Konsep Norma'
    | 'Identifikasi Perilaku'
    | 'Analisis Kasus'
    | 'Pengambilan Keputusan'
    | 'Penerapan Norma';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    id: 'e1',
    competency: 'Konsep Norma',
    question: 'Manusia disebut sebagai makhluk sosial karena...',
    options: [
      'Dapat memenuhi seluruh kebutuhan hidup seorang diri tanpa bantuan orang lain',
      'Selalu membutuhkan orang lain dan hidup berkelompok sehingga perlu aturan bersama',
      'Memiliki perbedaan ciri fisik dengan makhluk lainnya',
    ],
    correctIndex: 1,
    explanation: 'Sebagai makhluk sosial, manusia selalu berinteraksi dengan sesama dan membutuhkan norma untuk menjaga keharmonisan.',
  },
  {
    id: 'e2',
    competency: 'Konsep Norma',
    question: 'Berikut ini yang merupakan sumber utama dari Norma Kesusilaan adalah...',
    options: [
      'Peraturan tertulis dari pemerintah daerah',
      'Adat kebiasaan berpakaian di suatu daerah',
      'Suara hati nurani manusia tentang kebaikan dan keburukan',
    ],
    correctIndex: 2,
    explanation: 'Norma kesusilaan bersumber dari hati nurani manusia, seperti sikap jujur, adil, dan berempati.',
  },
  {
    id: 'e3',
    competency: 'Identifikasi Perilaku',
    question: 'Siswa SMP memakai helm standar SNI saat dibonceng sepeda motor menuju sekolah merupakan contoh penerapan...',
    options: ['Norma Hukum', 'Norma Agama', 'Norma Kesopanan'],
    correctIndex: 0,
    explanation: 'Kewajiban memakai helm diatur secara resmi dalam Undang-Undang Lalu Lintas dan Angkutan Jalan (Norma Hukum).',
  },
  {
    id: 'e4',
    competency: 'Identifikasi Perilaku',
    question: 'Mengucapkan salam dan berbicara dengan nada ramah ketika bertemu guru di koridor sekolah mencerminkan...',
    options: ['Norma Hukum', 'Norma Kesopanan', 'Sanksi pidana'],
    correctIndex: 1,
    explanation: 'Tata krama, sapaan santun, dan penghormatan dalam pergaulan sehari-hari merupakan wujud Norma Kesopanan.',
  },
  {
    id: 'e5',
    competency: 'Analisis Kasus',
    question: 'Apa akibat langsung jika warga di sebuah kompleks perumahan membuang sampah sembarangan ke selokan?',
    options: [
      'Saluran air tersumbat, menimbulkan bau tidak sedap, memicu banjir, dan merugikan seluruh warga',
      'Lingkungan menjadi lebih subur secara alami',
      'Hanya merugikan petugas kebersihan tanpa berdampak pada warga lain',
    ],
    correctIndex: 0,
    explanation: 'Pelanggaran norma ketertiban dan kebersihan selalu berdampak berantai (sebab-akibat) bagi kepentingan bersama.',
  },
  {
    id: 'e6',
    competency: 'Analisis Kasus',
    question: 'Berdasarkan hasil simulasi Lab Maya, apabila persentase kepatuhan warga meningkat dari 30% menjadi 95%, maka kondisi sosial yang terjadi adalah...',
    options: [
      'Konflik antarmasyarakat meningkat tajam',
      'Keteraturan, rasa aman, dan harmoni lingkungan meningkat drastis',
      'Tidak ada perbedaan kondisi lingkungan sama sekali',
    ],
    correctIndex: 1,
    explanation: 'Kepatuhan tinggi terhadap norma berbanding lurus dengan meningkatnya keteraturan dan kenyamanan sosial.',
  },
  {
    id: 'e7',
    competency: 'Pengambilan Keputusan',
    question: 'Kamu menemukan dompet berisi uang dan kartu pelajar di lapangan sekolah tanpa ada orang di sekitar. Keputusan yang sesuai norma adalah...',
    options: [
      'Menyimpannya diam-diam karena merasa beruntung',
      'Menyerahkannya kepada guru piket atau bagian kesiswaan agar dikembalikan kepada pemiliknya',
      'Membagikan isinya bersama teman-teman kelas',
    ],
    correctIndex: 1,
    explanation: 'Menyerahkan barang temuan mencerminkan kejujuran (Norma Kesusilaan) dan kepedulian terhadap hak orang lain.',
  },
  {
    id: 'e8',
    competency: 'Pengambilan Keputusan',
    question: 'Saat kelompok belajar berdiskusi, pendapatmu berbeda dengan pendapat ketua kelompok. Sikap yang paling tepat adalah...',
    options: [
      'Menyampaikan pendapat dengan sopan disertai alasan yang jelas dan menghormati keputusan bersama',
      'Meninggalkan ruang diskusi sambil membanting buku',
      'Memaksakan pendapat dengan suara keras agar semua setuju',
    ],
    correctIndex: 0,
    explanation: 'Menghargai perbedaan pendapat dengan tutur kata santun memadukan Norma Kesopanan dan nilai musyawarah.',
  },
  {
    id: 'e9',
    competency: 'Penerapan Norma',
    question: 'Di rumah, cara nyata menerapkan Norma Agama dan Norma Kesopanan sekaligus adalah...',
    options: [
      'Berdoa sebelum makan dan membantu orang tua merapikan meja dengan ucapan yang santun',
      'Bermain gim hingga larut malam tanpa izin orang tua',
      'Membiarkan adik membereskan kamar sendirian padahal kamu sedang santai',
    ],
    correctIndex: 0,
    explanation: 'Berdoa mencerminkan Norma Agama, sedangkan membantu orang tua dengan tutur kata santun mencerminkan Norma Kesopanan.',
  },
  {
    id: 'e10',
    competency: 'Penerapan Norma',
    question: 'Dari 40 siswa kelas VII, terdapat 36 siswa yang konsisten menjalankan jadwal piket kelas dengan tertib. Persentase siswa yang patuh adalah...',
    options: ['80%', '85%', '90%'],
    correctIndex: 2,
    explanation: 'Perhitungan: (36 / 40) × 100% = 90%. Pengukuran data membantu kelas mengevaluasi kedisiplinan bersama.',
  },
];
