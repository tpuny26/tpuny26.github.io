import type {
  AppPermissionScenario,
  ArcadeGateItem,
  BugSpawnSpec,
  CaseStudyStep,
  DewOrbItem,
  EthicsScenario,
  FootprintSortItem,
  HoaxCase,
  LearningProgress,
  PermissionItem,
  PhishingCase,
  PillarItem,
  PillarMatchItem,
  QuizQuestion,
  ThinkKey,
  WebNodeDefinition,
} from '../types/learning';

export const SESSION_DURATION_MINUTES = 90;

export const ASSETS = {
  cakapAman: './src/assets/images/pilar_cakap_aman_1796995745147.jpg',
  budayaEtis: './src/assets/images/pilar_budaya_etis_1796995746139.jpg',
  evaluasi: './src/assets/images/ilustrasi_evaluasi_1796995746407.jpg',
} as const;

// 8 mission nodes arranged as an inward luminous spiral ending at the central Crown Hub (0, 0).
// Total classroom pacing: 10 + 12 + 12 + 14 + 10 + 14 + 8 + 10 = 90 menit (1,5 jam).
export const WEB_NODES: WebNodeDefinition[] = [
  {
    id: 0,
    code: '01',
    realmName: 'Gerbang Embun',
    missionTitle: 'Empat Pilar Literasi Digital',
    shortLabel: 'Empat Pilar',
    kind: 'materi',
    kindLabel: 'Ekspedisi Konsep',
    durationMinutes: 10,
    timeRange: '00–10 mnt',
    teaser: 'Pelajari empat kompas utama sebelum melangkah lebih jauh melintasi jaring.',
    objective: 'Membandingkan kebiasaan bijak dan kurang tepat pada Cakap, Aman, Budaya, dan Etis Digital.',
    position: [0.0, 9.2],
    accentHex: 0x38bdf8,
  },
  {
    id: 1,
    code: '02',
    realmName: 'Menara Sinyal',
    missionTitle: 'Jejak Digital & Izin Perangkat',
    shortLabel: 'Izin & Jejak',
    kind: 'simulasi',
    kindLabel: 'Lab Interaktif',
    durationMinutes: 12,
    timeRange: '10–22 mnt',
    teaser: 'Lacak aliran data sensor kamera, mikrofon, dan lokasi serta pilah 6 jejak digital.',
    objective: 'Menerapkan prinsip minimum izin pada aplikasi serta membedakan jejak aktif dan pasif.',
    position: [-7.9, 5.2],
    accentHex: 0x0ea5e9,
  },
  {
    id: 2,
    code: '03',
    realmName: 'Lembah Bisikan',
    missionTitle: 'Misi Detektor Hoaks',
    shortLabel: 'Lab Hoaks',
    kind: 'simulasi',
    kindLabel: 'Investigasi',
    durationMinutes: 12,
    timeRange: '22–34 mnt',
    teaser: 'Periksa 5 pesan viral termasuk modus suara tiruan sebelum getarannya menyebar.',
    objective: 'Memverifikasi sumber, nada emosional, serta fakta dan tanggal suatu informasi.',
    position: [-8.6, -2.8],
    accentHex: 0x0284c7,
  },
  {
    id: 3,
    code: '04',
    realmName: 'Jembatan Tautan',
    missionTitle: 'Bedah Phishing & Tempa Sandi',
    shortLabel: 'Phishing & Sandi',
    kind: 'simulasi',
    kindLabel: 'Bengkel Keamanan',
    durationMinutes: 14,
    timeRange: '34–48 mnt',
    teaser: 'Pecahkan 5 alamat mencurigakan dan tempa frasa sandi kuat sebagai perisai akun.',
    objective: 'Mengidentifikasi domain utama asli pada URL dan menyusun frasa sandi yang kuat.',
    position: [-3.2, -8.4],
    accentHex: 0x38bdf8,
  },
  {
    id: 4,
    code: '05',
    realmName: 'Balai Gema',
    missionTitle: 'Etika Chat & Bengkel Netiket',
    shortLabel: 'Etika & Netiket',
    kind: 'simulasi',
    kindLabel: 'Simulasi Sosial',
    durationMinutes: 10,
    timeRange: '48–58 mnt',
    teaser: 'Redam 3 konflik grup kelas dengan filter T.H.I.N.K. lalu susun pesan santun ke guru.',
    objective: 'Menerapkan empati daring, privasi teman, hak cipta, dan netiket komunikasi sekolah.',
    position: [5.4, -7.2],
    accentHex: 0x0ea5e9,
  },
  {
    id: 5,
    code: '06',
    realmName: 'Jaring Kabut',
    missionTitle: 'Sinyal Misterius di Ujung Kabut',
    shortLabel: 'Portal Misteri',
    kind: 'misteri',
    kindLabel: 'Ujian Lapangan',
    durationMinutes: 14,
    timeRange: '58–72 mnt',
    teaser: 'Seutas benang bergetar membawa undangan cepat yang tak dikenal. Selidiki lalu bedah risikonya.',
    objective: 'Mengalami simulasi lapangan secara langsung lalu menulis refleksi kritis empat tahap.',
    position: [7.8, 1.4],
    accentHex: 0xf59e0b,
  },
  {
    id: 6,
    code: '07',
    realmName: 'Benteng Fakta',
    missionTitle: 'Kasus Berantai: Akun Raka Terkunci',
    shortLabel: 'Studi Kasus',
    kind: 'kasus',
    kindLabel: 'Misi Detektif',
    durationMinutes: 8,
    timeRange: '72–80 mnt',
    teaser: 'Hubungkan semua pelajaranmu untuk menyelamatkan akun teman melalui 4 babak kritis.',
    objective: 'Mengambil keputusan tanggap insiden saat menghadapi tautan jebakan, izin, dan OTP.',
    position: [3.2, 4.4],
    accentHex: 0x38bdf8,
  },
  {
    id: 7,
    code: '08',
    realmName: 'Mahkota Jaring',
    missionTitle: 'Evaluasi Akhir & Rapor Petualangan',
    shortLabel: 'Evaluasi Akhir',
    kind: 'evaluasi',
    kindLabel: 'Penilaian 10 Soal',
    durationMinutes: 10,
    timeRange: '80–90 mnt',
    teaser: 'Tuntaskan 10 soal skenario di pusat jaring dan simpan rapor perjalanan 90 menitmu.',
    objective: 'Mengukur ketuntasan literasi digital dan mendokumentasikan hasil belajar kelas.',
    position: [0.0, 0.0],
    accentHex: 0xeab308,
  },
];

export const PILLARS: PillarItem[] = [
  {
    id: 'cakap',
    number: '01',
    title: 'Cakap Digital',
    summary:
      'Kemampuan mengetahui, memahami, dan menggunakan perangkat keras, aplikasi, serta mesin pencari untuk belajar dan berkarya secara efektif.',
    focus: 'Navigasi cermat · Seleksi informasi · Kolaborasi tugas',
    image: ASSETS.cakapAman,
    imageAlt: 'Ilustrasi laptop, kaca pembesar, perisai gembok, dan kunci bergaya editorial',
    practices: [
      {
        situation: 'Mencari referensi tugas IPA di internet',
        unwise: 'Menyalin langsung paragraf pertama dari blog tanpa tanggal atau penulis.',
        wise: 'Membandingkan minimal dua situs resmi, buku teks, atau lembaga riset lalu merangkumnya.',
      },
      {
        situation: 'Mengelola file proyek kelompok',
        unwise: 'Menyimpan file dengan nama acak di satu ponsel tanpa cadangan.',
        wise: 'Memberi nama file rapi dan menyimpannya di folder bersama dengan izin akses terbatas.',
      },
    ],
    keyHabit: 'Gunakan kata kunci spesifik dan periksa tanggal terbit setiap sumber belajar.',
  },
  {
    id: 'aman',
    number: '02',
    title: 'Aman Digital',
    summary:
      'Kesadaran melindungi data pribadi, kata sandi, kode OTP, keamanan tautan, serta izin perangkat seperti kamera, mikrofon, dan lokasi.',
    focus: 'Proteksi akun · Verifikasi tautan · Kontrol izin browser',
    image: ASSETS.cakapAman,
    imageAlt: 'Ilustrasi keamanan perangkat dengan simbol gembok perisai dan verifikasi',
    practices: [
      {
        situation: 'Situs baru meminta izin kamera atau lokasi',
        unwise: 'Langsung menekan Izinkan (Allow) agar tampilan cepat terbuka.',
        wise: 'Menanyakan tujuan izin tersebut; tolak atau tutup jika tidak relevan dengan fungsi situs.',
      },
      {
        situation: 'Menerima pesan hadiah dan tautan login mendesak',
        unwise: 'Memasukkan email, sandi, atau kode OTP karena takut hadiah hangus.',
        wise: 'Memeriksa domain utama terlebih dahulu dan tidak pernah membagikan kode OTP ke siapa pun.',
      },
    ],
    keyHabit: 'Anggap izin browser dan kode OTP sama berharganya dengan kunci rumahmu.',
  },
  {
    id: 'budaya',
    number: '03',
    title: 'Budaya Digital',
    summary:
      'Kemampuan membaca, membiasakan, dan membangun nilai Pancasila, toleransi keberagaman, serta penghargaan hak cipta karya di ruang siber.',
    focus: 'Hak cipta · Toleransi keberagaman · Konten positif',
    image: ASSETS.budayaEtis,
    imageAlt: 'Ilustrasi tangan berbagi buku sketsa, kartu pesan, burung kertas, dan timbangan',
    practices: [
      {
        situation: 'Memakai gambar atau musik untuk video presentasi',
        unwise: 'Mengunduh karya ilustrator lalu menghapus tanda air (watermark) miliknya.',
        wise: 'Memilih aset bebas lisensi atau mencantumkan nama pencipta dan sumber aslinya.',
      },
      {
        situation: 'Menjumpai perbedaan adat atau logat di kolom komentar',
        unwise: 'Ikut menertawakan karena menganggapnya sekadar candaan internet.',
        wise: 'Menghormati keberagaman daerah dan menuliskan komentar yang membangun.',
      },
    ],
    keyHabit: 'Hargai karya orang lain sebagaimana kamu ingin karyamu dihargai.',
  },
  {
    id: 'etis',
    number: '04',
    title: 'Etis Digital',
    summary:
      'Kesadaran menerapkan tata krama berkomunikasi (netiket), empati, dan perlindungan privasi agar ruang digital aman dari perundungan.',
    focus: 'Netiket pesan · Antipundungan siber · Empati daring',
    image: ASSETS.budayaEtis,
    imageAlt: 'Ilustrasi komunikasi digital yang santun, seimbang, dan penuh empati',
    practices: [
      {
        situation: 'Menghubungi guru melalui pesan singkat',
        unwise: 'Mengirim pesan larut malam hanya bertuliskan "P" atau "Bu tugasnya apa?".',
        wise: 'Mengirim pada jam wajar disertai salam, nama, kelas, dan pertanyaan yang jelas.',
      },
      {
        situation: 'Melihat foto memalukan teman beredar di grup',
        unwise: 'Menyimpannya atau meneruskan ke grup lain agar ikut ramai.',
        wise: 'Tidak ikut menyebarkan, mengingatkan pengirim dengan tenang, dan melapor bila perlu.',
      },
    ],
    keyHabit: 'Di balik setiap layar dan akun, selalu ada perasaan manusia yang nyata.',
  },
];

export const PERMISSIONS: PermissionItem[] = [
  {
    id: 'camera',
    label: 'Kamera',
    dataCaptured: 'Foto wajah, latar belakang ruangan, seragam sekolah',
    footprintType: 'Aktif',
  },
  {
    id: 'mic',
    label: 'Mikrofon',
    dataCaptured: 'Rekaman suara dan percakapan di sekitar perangkat',
    footprintType: 'Aktif',
  },
  {
    id: 'location',
    label: 'Lokasi GPS',
    dataCaptured: 'Titik koordinat rumah, sekolah, dan rute harian',
    footprintType: 'Pasif',
  },
  {
    id: 'contacts',
    label: 'Galeri & Kontak',
    dataCaptured: 'Nomor keluarga, teman kelas, dan metadata foto lama',
    footprintType: 'Pasif',
  },
  {
    id: 'notifications',
    label: 'Notifikasi',
    dataCaptured: 'Menampilkan pengingat atau pesan pop-up ke layar',
    footprintType: 'Pasif',
  },
];

export const APP_SCENARIOS: AppPermissionScenario[] = [
  {
    id: 'quiz-viral',
    name: 'Kuis Kepribadian Viral',
    category: 'Tautan browser anonim',
    purpose: 'Menjawab 5 soal pilihan ganda untuk melihat tipe karakter.',
    defaultEnabled: ['camera', 'location', 'contacts'],
    assessment: {
      camera: {
        level: 'danger',
        reason: 'Kuis teks tidak memerlukan kamera; berisiko memotret wajah diam-diam.',
      },
      mic: {
        level: 'danger',
        reason: 'Tidak ada fitur suara sehingga akses mikrofon sangat mencurigakan.',
      },
      location: {
        level: 'danger',
        reason: 'Koordinat lokasi bisa melacak posisi rumah atau sekolah tanpa alasan jelas.',
      },
      contacts: {
        level: 'danger',
        reason: 'Rawan menyedot nomor teman untuk pengiriman pesan spam otomatis.',
      },
      notifications: {
        level: 'warn',
        reason: 'Sering dimanfaatkan untuk mengirim iklan palsu atau tautan pancingan.',
      },
    },
  },
  {
    id: 'photo-filter',
    name: 'Situs Filter Foto Gratis',
    category: 'Hiburan & media',
    purpose: 'Menerapkan bingkai lucu pada swafoto singkat.',
    defaultEnabled: ['camera', 'location', 'mic'],
    assessment: {
      camera: {
        level: 'warn',
        reason: 'Sesuai fungsi utama, tetapi aktifkan hanya pada situs tepercaya dan sementara.',
      },
      mic: {
        level: 'danger',
        reason: 'Filter foto statis tidak butuh rekaman suara sekitar.',
      },
      location: {
        level: 'danger',
        reason: 'Mengedit foto tidak perlu menempelkan alamat GPS akuratmu.',
      },
      contacts: {
        level: 'danger',
        reason: 'Daftar kontak tidak berhubungan dengan penyuntingan gambar.',
      },
      notifications: {
        level: 'warn',
        reason: 'Opsional; lebih aman ditolak jika hanya dipakai sesekali.',
      },
    },
  },
  {
    id: 'school-portal',
    name: 'Portal Tugas Sekolah',
    category: 'Pendidikan (.sch.id / belajar.id)',
    purpose: 'Mengumpulkan dokumen tugas dan mengikuti jadwal pelajaran.',
    defaultEnabled: ['notifications'],
    assessment: {
      camera: {
        level: 'warn',
        reason: 'Hanya diperlukan saat memindai tugas tulis atau bergabung kelas video.',
      },
      mic: {
        level: 'warn',
        reason: 'Cukup diaktifkan ketika sesi diskusi suara atau presentasi berlangsung.',
      },
      location: {
        level: 'warn',
        reason: 'Umumnya tidak dibutuhkan untuk mengunggah lembar tugas biasa.',
      },
      contacts: {
        level: 'danger',
        reason: 'Portal belajar tidak memerlukan akses ke seluruh kontak pribadimu.',
      },
      notifications: {
        level: 'safe',
        reason: 'Wajar diaktifkan untuk pengingat tenggat tugas dan pengumuman guru.',
      },
    },
  },
];

export const FOOTPRINT_SORT_ITEMS: FootprintSortItem[] = [
  {
    id: 'fp-1',
    statement: 'Mengunggah foto berseragam di depan gerbang sekolah ke Story media sosial.',
    answer: 'Aktif',
    explanation: 'Kamu secara sadar memilih dan menekan tombol unggah. Ingat, nama sekolah dan badge juga terlihat jelas.',
  },
  {
    id: 'fp-2',
    statement: 'Server mencatat alamat IP, jenis ponsel, dan versi browser saat kamu membuka sebuah halaman web.',
    answer: 'Pasif',
    explanation: 'Data teknis ini terekam otomatis oleh sistem tanpa kamu mengetikkan formulir apa pun.',
  },
  {
    id: 'fp-3',
    statement: 'Menuliskan komentar pada kolom video pendek menggunakan akun pribadi.',
    answer: 'Aktif',
    explanation: 'Komentar, balasan, dan tanda suka dibuat secara sengaja sehingga termasuk jejak aktif.',
  },
  {
    id: 'fp-4',
    statement: 'Cookie pelacak merekam berapa lama kamu menonton topik gim tertentu untuk menentukan iklan.',
    answer: 'Pasif',
    explanation: 'Riwayat durasi tonton dan klik dikumpulkan di balik layar sebagai jejak pasif.',
  },
  {
    id: 'fp-5',
    statement: 'Mengisi nama lengkap, kelas, dan nomor telepon pada formulir undian daring.',
    answer: 'Aktif',
    explanation: 'Data dimasukkan langsung oleh pengguna. Pastikan formulir berasal dari penyelenggara resmi.',
  },
  {
    id: 'fp-6',
    statement: 'Koordinat GPS dan jam pemotretan tersimpan di dalam file foto (metadata EXIF) secara otomatis.',
    answer: 'Pasif',
    explanation: 'Kamera ponsel menanamkan data lokasi otomatis bila fitur penanda lokasi kamera dibiarkan aktif.',
  },
];

export const HOAX_CASES: HoaxCase[] = [
  {
    id: 'kuota-gratis',
    channel: 'Pesan Teruskan Grup',
    sender: 'Diteruskan berkali-kali',
    timestamp: '07.14 WIB',
    headline: 'BAGIKAN SEKARANG! Kuota Belajar 50 GB Gratis untuk Semua Pelajar SMP',
    body: 'Hari ini TERAKHIR!! Klik kuota-pelajar50gb.top lalu kirim tangkapan layar ke 5 grup kelas agar langsung cair dalam 2 menit. Jangan sampai telat!',
    sourceLine: 'Tautan: kuota-pelajar50gb.top (bukan .go.id)',
    verdict: 'hoaks',
    clues: {
      source: 'Domain .top tidak resmi dan tidak berasal dari kementerian (.go.id) atau sekolah.',
      tone: 'Huruf kapital, tanda seru berlebih, dan perintah meneruskan ke 5 grup memicu panik.',
      fact: 'Tidak mencantumkan tanggal resmi, nomor surat, atau kanal konfirmasi yang dapat dicek.',
    },
    explanation:
      'Pesan berantai berhadiah dengan batas waktu mendesak dan syarat meneruskan ke banyak grup adalah pola klasik hoaks sekaligus umpan phishing.',
  },
  {
    id: 'jadwal-bmkg',
    channel: 'Kanal Berita Resmi',
    sender: 'Portal Edukasi BMKG',
    timestamp: '10.30 WIB · 4 Nov 2026',
    headline: 'Prakiraan Cuaca: Potensi Hujan Sedang di Beberapa Wilayah pada Sore Hari',
    body: 'Masyarakat dan pelajar yang pulang sekolah pukul 15.00–17.00 WIB diimbau membawa jas hujan atau payung. Pembaruan tiap jam dapat dipantau melalui aplikasi resmi.',
    sourceLine: 'Sumber: bmkg.go.id · Rilis Humas',
    verdict: 'fakta',
    clues: {
      source: 'Berakhir dengan domain resmi pemerintah .go.id yang jelas penanggung jawabnya.',
      tone: 'Bahasa tenang, informatif, tidak menakut-nakuti, dan tidak memaksa diteruskan.',
      fact: 'Memuat rentang waktu jelas, tanggal terbit, serta cara memeriksa pembaruan resmi.',
    },
    explanation:
      'Informasi ini terverifikasi karena sumbernya kredibel, bahasanya objektif, memiliki penanda waktu jelas, dan dapat dibandingkan pada kanal resmi.',
  },
  {
    id: 'libur-mendadak',
    channel: 'Tangkapan Layar Story',
    sender: 'Akun anonim @infosekolah.viral',
    timestamp: '21.48 WIB',
    headline: 'Katanya Besok Semua SMP Diliburkan 3 Hari karena Server Rapor Gangguan',
    body: 'Dapat info dari sepupunya teman sebelah, suratnya belum keluar sih tapi mending nggak usah bawa buku besok. Repost biar satu angkatan tahu!',
    sourceLine: 'Sumber: "sepupunya teman sebelah" · Tanpa surat edaran',
    verdict: 'hoaks',
    clues: {
      source: 'Akun anonim tanpa identitas resmi sekolah atau dinas pendidikan setempat.',
      tone: 'Menggunakan kata "katanya" namun tetap mengajak langsung repost ke satu angkatan.',
      fact: 'Gangguan server rapor tidak pernah diumumkan tanpa edaran resmi wali kelas/kepala sekolah.',
    },
    explanation:
      'Kabar yang hanya mengandalkan desas-desus tanpa pengumuman resmi wali kelas atau situs sekolah tidak boleh langsung dipercaya maupun diteruskan.',
  },
  {
    id: 'suara-tiruan',
    channel: 'Pesan Suara Nomor Baru',
    sender: '+62 851-0000-xxxx (mengaku bendahara)',
    timestamp: '18.55 WIB',
    headline: 'Pesan Suara Mirip Teman: "Tolong Transfer Iuran Lomba Sekarang ke E-Wallet Baru!"',
    body: 'HP utamaku rusak jadi pakai nomor ini dulu. Suaranya agak putus-putus tapi buruan ya, 5 menit lagi pendaftaran ditutup. Jangan telepon balik karena lagi rapat.',
    sourceLine: 'Nomor asing · Rekening atas nama orang lain',
    verdict: 'hoaks',
    clues: {
      source: 'Nomor tidak tersimpan dan tujuan rekening bukan milik bendahara atau sekolah.',
      tone: 'Melarang menelepon balik sambil menekan waktu 5 menit agar korban tidak sempat cek.',
      fact: 'Kini suara singkat dari media sosial dapat ditiru menggunakan teknologi rekayasa audio.',
    },
    explanation:
      'Modus penipuan suara tiruan selalu menghindari verifikasi langsung. Selalu konfirmasi lewat nomor lama teman, grup resmi kelas, atau orang tua.',
  },
  {
    id: 'update-sandi-sekolah',
    channel: 'Papan Pengumuman Digital',
    sender: 'Wali Kelas VIII-B · Grup Resmi',
    timestamp: '13.05 WIB · 9 Des 2026',
    headline: 'Pengingat Praktik Informatika: Siapkan Akun belajar.id Sebelum Jam Lab',
    body: 'Besok kita akan belajar literasi digital di laboratorium komputer. Pastikan ingat email belajar.id masing-masing. Jangan tulis kata sandi di grup ini; temui guru jika lupa.',
    sourceLine: 'Pengirim: Terverifikasi wali kelas · Tanpa tautan aneh',
    verdict: 'fakta',
    clues: {
      source: 'Dikirim langsung oleh pengirim yang dikenal dan terverifikasi di grup resmi kelas.',
      tone: 'Instruksi jelas, sopan, dan justru mengingatkan siswa agar menjaga kerahasiaan sandi.',
      fact: 'Sesuai jadwal mata pelajaran Informatika dan tidak meminta data rahasia lewat tautan luar.',
    },
    explanation:
      'Pengumuman ini aman dan valid karena datang dari pihak berwenang, masuk akal sesuai jadwal, serta menjaga prinsip keamanan akun.',
  },
];

export const PHISHING_CASES: PhishingCase[] = [
  {
    id: 'belajar-typo',
    context: 'Pesan DM mengaku admin akun sekolah',
    sender: 'admin_akun_pelajar09',
    message: 'Akun belajarmu akan dinonaktifkan dalam 1 jam. Verifikasi sekarang di sini:',
    fullUrl: 'http://belajar-id.verifikasi-akun.xyz/login',
    verdict: 'phishing',
    segments: [
      {
        label: 'Protokol',
        value: 'http://',
        note: 'Tidak terenkripsi (tanpa huruf "s"). Halaman login resmi wajib menggunakan https://.',
        suspicious: true,
      },
      {
        label: 'Subdomain',
        value: 'belajar-id.',
        note: 'Trik umum penipu: meletakkan nama familiar di depan agar terlihat meyakinkan.',
        suspicious: true,
      },
      {
        label: 'Domain Utama',
        value: 'verifikasi-akun.xyz',
        note: 'Inilah pemilik situs sebenarnya—bukan belajar.id, melainkan domain .xyz tidak dikenal.',
        suspicious: true,
      },
      {
        label: 'Jalur',
        value: '/login',
        note: 'Mengarahkan langsung ke formulir pencurian email dan kata sandi.',
        suspicious: false,
      },
    ],
    explanation:
      'Selalu baca nama domain tepat sebelum tanda garis miring pertama (/). Pemilik situs ini adalah verifikasi-akun.xyz, bukan belajar.id.',
  },
  {
    id: 'pusdatin-resmi',
    context: 'Tautan materi pada lembar tugas Informatika',
    sender: 'Guru Informatika',
    message: 'Silakan baca panduan resmi penggunaan akun pembelajaran melalui situs berikut:',
    fullUrl: 'https://www.belajar.id/panduan',
    verdict: 'aman',
    segments: [
      {
        label: 'Protokol',
        value: 'https://',
        note: 'Koneksi terenkripsi sehingga data yang dikirim tidak mudah disadap di jaringan umum.',
        suspicious: false,
      },
      {
        label: 'Subdomain',
        value: 'www.',
        note: 'Subdomain standar situs utama.',
        suspicious: false,
      },
      {
        label: 'Domain Utama',
        value: 'belajar.id',
        note: 'Ejaan tepat dan merupakan domain resmi akun pembelajaran Indonesia.',
        suspicious: false,
      },
      {
        label: 'Jalur',
        value: '/panduan',
        note: 'Menuju halaman bacaan dokumentasi, bukan formulir mencurigakan.',
        suspicious: false,
      },
    ],
    explanation:
      'Tautan memakai HTTPS, ejaan domain utama tepat (belajar.id), dan konteks pengirimnya sesuai tugas resmi.',
  },
  {
    id: 'game-diamond',
    context: 'Komentar di bawah video pendek gim',
    sender: 'TopUpKilat_Gratis',
    message: 'Klaim 1.000 koin gratis cukup login email & izinkan verifikasi kamera!',
    fullUrl: 'https://klaim-hadiah.g4me-resmi.click/bonus',
    verdict: 'phishing',
    segments: [
      {
        label: 'Protokol',
        value: 'https://',
        note: 'Hati-hati: ikon gembok HTTPS hanya mengenkripsi koneksi, bukan jaminan situs jujur.',
        suspicious: false,
      },
      {
        label: 'Subdomain',
        value: 'klaim-hadiah.',
        note: 'Memanfaatkan kata iming-iming hadiah gratis agar pengguna terburu-buru.',
        suspicious: true,
      },
      {
        label: 'Domain Utama',
        value: 'g4me-resmi.click',
        note: 'Mengganti huruf "a" dengan angka "4" (typosquatting) dan memakai ekstensi .click.',
        suspicious: true,
      },
      {
        label: 'Jalur',
        value: '/bonus',
        note: 'Umumnya berujung formulir sandi palsu atau permintaan izin perangkat berlebihan.',
        suspicious: true,
      },
    ],
    explanation:
      'Meskipun memakai HTTPS, domain g4me-resmi.click memakai angka pengganti huruf dan menjanjikan hadiah tidak masuk akal.',
  },
  {
    id: 'perpustakaan-resmi',
    context: 'Daftar bacaan proyek literasi kelas',
    sender: 'Perpustakaan Sekolah',
    message: 'Katalog buku digital gratis dapat diakses langsung lewat Perpusnas:',
    fullUrl: 'https://www.perpusnas.go.id/koleksi',
    verdict: 'aman',
    segments: [
      {
        label: 'Protokol',
        value: 'https://',
        note: 'Menggunakan koneksi terenkripsi standar.',
        suspicious: false,
      },
      {
        label: 'Subdomain',
        value: 'www.',
        note: 'Subdomain standar tanpa nama tiruan.',
        suspicious: false,
      },
      {
        label: 'Domain Utama',
        value: 'perpusnas.go.id',
        note: 'Domain resmi lembaga pemerintah Indonesia (.go.id) dengan ejaan benar.',
        suspicious: false,
      },
      {
        label: 'Jalur',
        value: '/koleksi',
        note: 'Halaman informasi koleksi perpustakaan nasional.',
        suspicious: false,
      },
    ],
    explanation:
      'Domain .go.id hanya dapat didaftarkan oleh instansi resmi pemerintah Indonesia dan ejaannya sesuai tanpa manipulasi karakter.',
  },
  {
    id: 'short-redirect',
    context: 'Pesan singkat dari akun baru mengaku panitia olimpiade',
    sender: 'info.lomba.pelajar',
    message: 'Selamat kamu masuk final! Lihat foto namamu lewat tautan pendek ini sekarang:',
    fullUrl: 'https://cek-nama.pemendek-cepat.site/f9k2x',
    verdict: 'phishing',
    segments: [
      {
        label: 'Protokol',
        value: 'https://',
        note: 'HTTPS bisa dibuat gratis oleh siapa saja dalam hitungan menit.',
        suspicious: false,
      },
      {
        label: 'Subdomain',
        value: 'cek-nama.',
        note: 'Memancing rasa penasaran ("lihat foto namamu") agar langsung diklik.',
        suspicious: true,
      },
      {
        label: 'Domain Utama',
        value: 'pemendek-cepat.site',
        note: 'Tujuan akhir disembunyikan di balik domain generik tanpa identitas panitia resmi.',
        suspicious: true,
      },
      {
        label: 'Jalur',
        value: '/f9k2x',
        note: 'Kode acak menutupi apakah tautan menuju halaman web, file APK, atau jebakan izin.',
        suspicious: true,
      },
    ],
    explanation:
      'Tautan samar yang menyembunyikan halaman tujuan apalagi disertai rasa penasaran harus dikonfirmasi dulu ke guru pembina sebelum dibuka.',
  },
];

export const PASSPHRASE_WORDS = [
  'langit',
  'kompas',
  'sepeda',
  'embun',
  'hujan',
  'batik',
  'pelangi',
  'bintang',
  'taman',
  'perahu',
  'jaring',
  'awan',
  'gitar',
  'kertas',
  'lentera',
  'ombak',
  'pohon',
  'buku',
  'angin',
  'merpati',
];

export const THINK_LABELS: Record<ThinkKey, {word: string; meaning: string}> = {
  T: {word: 'True', meaning: 'Benar & sesuai fakta'},
  H: {word: 'Helpful', meaning: 'Bermanfaat bagi orang lain'},
  I: {word: 'Inspiring', meaning: 'Mendorong sikap positif'},
  N: {word: 'Necessary', meaning: 'Perlu disampaikan sekarang'},
  K: {word: 'Kind', meaning: 'Santun & menjaga perasaan'},
};

export const ETHICS_SCENARIOS: EthicsScenario[] = [
  {
    id: 'typo-presentasi',
    groupName: 'Grup Kelas VIII-A',
    context: 'Saat presentasi tadi, Raka sempat salah ucap istilah bahasa Inggris. Di grup kelas, seorang teman mengirim stiker mengejek.',
    messages: [
      {sender: 'Dimas', time: '14.12', text: 'Hahaha tadi Raka baca "network" lucu banget, bikin stiker ah!'},
      {sender: 'Raka', time: '14.13', text: 'Maaf ya guys tadi aku grogi...'},
    ],
    options: [
      {
        id: 'opt-join',
        text: 'Kirim dong stikernya, lumayan buat ramein grup kelas.',
        rating: 'buruk',
        ratingLabel: 'Memperburuk',
        outcome: 'Raka langsung keluar dari grup dan enggan tampil presentasi lagi di pertemuan berikutnya.',
        replyReaction: 'Dimas mengirim dua stiker tambahan. Grup menjadi tidak nyaman.',
        thinkPass: [],
      },
      {
        id: 'opt-angry',
        text: 'Kamu sendiri juga sering salah baca, nggak usah sok paling pintar!',
        rating: 'kurang',
        ratingLabel: 'Memicu konflik',
        outcome: 'Niatmu membela teman baik, tetapi nada menyerang membuat pertengkaran makin panjang di grup.',
        replyReaction: 'Dimas tersinggung dan membalas dengan huruf kapital.',
        thinkPass: ['T'],
      },
      {
        id: 'opt-empathy',
        text: 'Jangan dibikin stiker ya, wajar kok grogi pas presentasi. Semangat Raka, materimu tadi jelas!',
        rating: 'bijak',
        ratingLabel: 'Tanggapan bijak',
        outcome: 'Suasana grup kembali hangat, Dimas menghapus pesannya, dan Raka merasa didukung oleh teman-temannya.',
        replyReaction: 'Raka membalas: "Makasih banyak ya sudah bantu!"',
        thinkPass: ['T', 'H', 'I', 'N', 'K'],
      },
    ],
  },
  {
    id: 'sebar-screenshot',
    groupName: 'Obrolan Regu Pramuka',
    context: 'Nadia mengirim tangkapan layar percakapan pribadi milik Sari tanpa seizin Sari.',
    messages: [
      {sender: 'Nadia', time: '16.40', text: 'Lihat nih curhatan Sari barusan, jangan bilang-bilang aku yang kirim ya.'},
    ],
    options: [
      {
        id: 'opt-forward',
        text: 'Wah serius? Bentar aku teruskan ke sahabatku juga biar tahu.',
        rating: 'buruk',
        ratingLabel: 'Melanggar privasi',
        outcome: 'Rahasia pribadi Sari menyebar luas dan merusak kepercayaan antaranggota regu.',
        replyReaction: 'Tangkapan layar tersebar ke dua grup lain dalam 10 menit.',
        thinkPass: [],
      },
      {
        id: 'opt-silent-laugh',
        text: 'Waduh parah sih, lanjutannya gimana tuh?',
        rating: 'kurang',
        ratingLabel: 'Mendorong gosip',
        outcome: 'Walau tidak ikut meneruskan, rasa ingin tahu tersebut mendorong pelanggaran privasi berlanjut.',
        replyReaction: 'Nadia mengirim satu tangkapan layar pribadi lagi.',
        thinkPass: [],
      },
      {
        id: 'opt-boundary',
        text: 'Sebaiknya dihapus ya Nad, itu chat pribadi Sari. Kalau ada masalah lebih baik dibicarakan baik-baik langsung.',
        rating: 'bijak',
        ratingLabel: 'Menjaga privasi',
        outcome: 'Nadia menyadari tindakannya kurang tepat dan segera menarik pesan tangkapan layar tersebut.',
        replyReaction: 'Nadia membalas: "Iya benar, maaf ya, aku hapus sekarang."',
        thinkPass: ['T', 'H', 'I', 'N', 'K'],
      },
    ],
  },
  {
    id: 'karya-poster',
    groupName: 'Kelompok Poster IPA',
    context: 'Tenggat tugas tinggal 30 menit. Temanmu menemukan poster bagus buatan siswa sekolah lain di media sosial.',
    messages: [
      {sender: 'Bagas', time: '19.25', text: 'Tim, pakai poster ini aja yuk, tinggal kita hapus nama pembuatnya di pojok bawah.'},
    ],
    options: [
      {
        id: 'opt-crop',
        text: 'Boleh banget, potong aja bagian bawahnya biar nggak ketahuan guru.',
        rating: 'buruk',
        ratingLabel: 'Plagiarisme',
        outcome: 'Menghapus kredit karya orang lain melanggar etika dan hak cipta; nilai kelompok berisiko dibatalkan.',
        replyReaction: 'Poster diunggah tanpa sumber dan akhirnya dikenali saat pemeriksaan.',
        thinkPass: [],
      },
      {
        id: 'opt-repost-no-work',
        text: 'Ya sudah nggak usah dipotong, kumpulkan saja gambar itu apa adanya sebagai tugas kita.',
        rating: 'kurang',
        ratingLabel: 'Kurang tepat',
        outcome: 'Walau tidak menghapus nama pembuat, mengumpulkan karya penuh milik orang lain tetap bukan hasil belajar tim.',
        replyReaction: 'Guru meminta kelompok membuat ulang dengan gagasan sendiri.',
        thinkPass: ['T'],
      },
      {
        id: 'opt-inspire',
        text: 'Jadikan inspirasi tata letak saja yuk. Kita buat versi kita sendiri pakai data dari buku dan cantumkan sumber gambarnya.',
        rating: 'bijak',
        ratingLabel: 'Menghargai hak cipta',
        outcome: 'Kelompok belajar menyusun karya orisinal secara jujur dan aman secara etika maupun hak cipta.',
        replyReaction: 'Bagas setuju: "Siap, aku bantu rapikan teksnya sekarang!"',
        thinkPass: ['T', 'H', 'I', 'N', 'K'],
      },
    ],
  },
];

export const PORTAL_REACTIONS = [
  'Penasaran ingin mencoba',
  'Curiga sejak awal',
  'Hampir langsung menekan tombol',
  'Ragu saat melihat izin / tampilan',
  'Membaca pelan sebelum bertindak',
  'Terkejut dengan hasilnya',
];

export const PORTAL_DETECTIONS = [
  'Permintaan izin kamera',
  'Permintaan izin lokasi',
  'Permintaan izin mikrofon',
  'Ajakan / tombol mendesak',
  'Data perangkat atau tampilan cepat',
  'Tidak ada izin yang muncul',
];

export const CASE_STUDY_STEPS: CaseStudyStep[] = [
  {
    id: 'cs-1',
    stageNumber: 'Babak 01',
    timestamp: '19.04 WIB',
    title: 'Umpan Tautan di Grup Turnamen',
    situation:
      'Raka mendapat pesan dari akun asing yang mengaku panitia turnamen antar-SMP. Pesan itu menyertakan tautan singkat untuk "mengambil kartu peserta sebelum pukul 19.15".',
    evidence: 'Pengirim: akun baru tanpa foto · Alamat domain tidak memakai situs resmi sekolah/panitia.',
    options: [
      {
        id: 'cs1-click',
        label: 'Langsung membuka tautan karena takut waktu habis dalam 10 menit.',
        quality: 'berisiko',
        qualityLabel: 'Berisiko tinggi',
        consequence: 'Raka terdorong rasa panik (social engineering) sehingga masuk ke halaman tiruan.',
      },
      {
        id: 'cs1-forward',
        label: 'Meneruskan tautan ke grup kelas sambil bertanya apakah ada yang mau coba klik dulu.',
        quality: 'sebagian',
        qualityLabel: 'Kurang aman',
        consequence: 'Bertanya itu baik, tetapi meneruskan tautan aktif berisiko membuat teman lain ikut terjebak.',
      },
      {
        id: 'cs1-verify',
        label: 'Menahan diri tidak mengklik lalu mengonfirmasi ke guru pembina atau kanal resmi panitia.',
        quality: 'tepat',
        qualityLabel: 'Langkah tepat',
        consequence: 'Benar! Memutus rasa tergesa-gesa dan mengecek ke kanal resmi menghentikan serangan sejak awal.',
      },
    ],
  },
  {
    id: 'cs-2',
    stageNumber: 'Babak 02',
    timestamp: '19.06 WIB',
    title: 'Pop-Up Izin Perangkat Tak Wajar',
    situation:
      'Andai seorang teman telanjur membuka halaman tersebut, browser mendadak menampilkan permintaan izin Kamera dan Lokasi GPS hanya untuk "mengunduh kartu PDF".',
    evidence: 'Fungsi yang dijanjikan: file PDF · Izin diminta: Kamera + Lokasi akurat.',
    options: [
      {
        id: 'cs2-allow',
        label: 'Menekan "Izinkan" supaya pop-up cepat hilang dan halaman lanjut.',
        quality: 'berisiko',
        qualityLabel: 'Berisiko tinggi',
        consequence: 'Situs asing dapat memotret wajah dan mencatat lokasi rumah tanpa disadari pengguna.',
      },
      {
        id: 'cs2-deny-stay',
        label: 'Menolak izin namun tetap mengisi formulir email dan kata sandi di bawahnya.',
        quality: 'sebagian',
        qualityLabel: 'Kurang aman',
        consequence: 'Sensor memang terlindungi, tetapi akun tetap terancam karena sandi diberikan ke situs asing.',
      },
      {
        id: 'cs2-close',
        label: 'Menekan "Blokir/Tolak", segera menutup tab, dan memeriksa pengaturan izin situs di browser.',
        quality: 'tepat',
        qualityLabel: 'Langkah tepat',
        consequence: 'Tepat! Prinsip minimum izin melindungi kamera, lokasi, sekaligus mencegah pencurian akun.',
      },
    ],
  },
  {
    id: 'cs-3',
    stageNumber: 'Babak 03',
    timestamp: '19.09 WIB',
    title: 'Pesan SMS Berisi 6 Digit OTP',
    situation:
      'Tiga menit kemudian, ponsel Raka menerima SMS berisi 6 digit kode verifikasi (OTP). Akun panitia palsu kembali mengirim pesan: "Kirim kodenya cepat untuk cetak kartu!"',
    evidence: 'Isi SMS: "Jangan bagikan kode 849201 kepada siapa pun, termasuk pihak kami."',
    options: [
      {
        id: 'cs3-share',
        label: 'Membagikan kode karena mengira itu kode nomor antrean lomba.',
        quality: 'berisiko',
        qualityLabel: 'Berisiko tinggi',
        consequence: 'Penipu langsung mengambil alih akun Raka dan mengubah kata sandinya.',
      },
      {
        id: 'cs3-screenshot',
        label: 'Mengirim tangkapan layar SMS ke grup kelas untuk pamer lolos lomba.',
        quality: 'berisiko',
        qualityLabel: 'Berisiko tinggi',
        consequence: 'Tangkapan layar tetap memperlihatkan kode rahasia OTP yang bisa disalahgunakan.',
      },
      {
        id: 'cs3-guard',
        label: 'Menolak membagikan kode, memblokir pengirim, dan menganggap ada percobaan masuk ilegal.',
        quality: 'tepat',
        qualityLabel: 'Langkah tepat',
        consequence: 'Sempurna! OTP adalah kunci sekali pakai; siapa pun yang memintanya lewat chat patut dicurigai.',
      },
    ],
  },
  {
    id: 'cs-4',
    stageNumber: 'Babak 04',
    timestamp: '19.15 WIB',
    title: 'Pemulihan & Empati di Grup Kelas',
    situation:
      'Akun media sosial temanmu ternyata sempat mengirim pesan penipuan ke grup kelas sebelum dipulihkan. Beberapa anggota mulai mengejeknya ceroboh.',
    evidence: 'Korban merasa malu dan panik; akun perlu diamankan segera.',
    options: [
      {
        id: 'cs4-mock',
        label: 'Ikut menertawakan di grup agar menjadi pelajaran keras baginya.',
        quality: 'berisiko',
        qualityLabel: 'Tidak etis',
        consequence: 'Menyalahkan korban membuat teman takut melapor saat terjadi insiden keamanan siber.',
      },
      {
        id: 'cs4-ignore',
        label: 'Diam saja dan tidak memberi tahu grup bahwa tautan dari akun itu adalah penipuan.',
        quality: 'sebagian',
        qualityLabel: 'Kurang lengkap',
        consequence: 'Teman lain di grup berpotensi ikut mengklik tautan berbahaya dari akun yang dibajak.',
      },
      {
        id: 'cs4-recover',
        label: 'Mengingatkan grup dengan tenang agar tidak mengklik tautan, lalu membantu korban ganti sandi & lapor orang tua/guru.',
        quality: 'tepat',
        qualityLabel: 'Langkah tepat',
        consequence: 'Inilah wujud lengkap literasi digital: aman secara teknis sekaligus empatik secara etika.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Aman Digital',
    prompt: 'Pada tautan https://belajar-id.bonus-kuota.xyz/login, bagian mana yang menunjukkan pemilik asli situs tersebut?',
    options: [
      'Kata "https://" di bagian paling depan',
      'Subdomain "belajar-id" sebelum titik pertama',
      'Domain utama "bonus-kuota.xyz" sebelum garis miring pertama',
      'Jalur "/login" di bagian paling akhir',
    ],
    correctIndex: 2,
    explanation:
      'Pemilik asli sebuah situs ditentukan oleh domain utama tepat sebelum garis miring tunggal pertama (/). Penipu sering menyisipkan nama resmi di subdomain.',
  },
  {
    id: 'q2',
    topic: 'Izin Perangkat',
    prompt: 'Ketika membuka halaman kuis hiburan atau undangan misterius, browser memunculkan permintaan izin kamera dan lokasi. Langkah paling tepat adalah...',
    options: [
      'Menekan Izinkan agar halaman bisa langsung terlihat penuh',
      'Menolak izin karena tidak relevan dengan fungsi dasar lalu menutup situs jika memaksa',
      'Mengizinkan lokasi saja lalu mengecilkan volume ponsel',
      'Memasukkan email pribadi agar jendela izin hilang',
    ],
    correctIndex: 1,
    explanation:
      'Terapkan prinsip minimum izin: hanya berikan akses kamera, mikrofon, atau lokasi pada situs tepercaya yang memang memerlukannya.',
  },
  {
    id: 'q3',
    topic: 'Jejak Digital',
    prompt: 'Manakah yang termasuk contoh jejak digital PASIF?',
    options: [
      'Mengunggah foto kegiatan ekstrakurikuler ke media sosial',
      'Menulis ulasan buku di blog kelas',
      'Alamat IP, jenis perangkat, dan koordinat EXIF yang terekam otomatis saat mengakses web',
      'Mengirim komentar ucapan selamat di grup kelas',
    ],
    correctIndex: 2,
    explanation:
      'Jejak pasif terekam otomatis di balik layar tanpa pengguna mengetik atau mengunggah secara sadar.',
  },
  {
    id: 'q4',
    topic: 'Saring Sebelum Sharing',
    prompt: 'Ciri utama pesan berantai yang patut dicurigai sebagai hoaks adalah...',
    options: [
      'Mencantumkan tanggal terbit dan domain resmi lembaga terkait',
      'Menggunakan bahasa informatif dan tenang tanpa desakan',
      'Memakai desakan waktu mendadak, huruf kapital berlebih, dan perintah meneruskan ke banyak grup',
      'Diumumkan langsung oleh wali kelas pada kanal resmi sekolah',
    ],
    correctIndex: 2,
    explanation:
      'Pembuat hoaks memicu emosi panik atau tergiur agar penerima langsung meneruskan pesan tanpa memverifikasi.',
  },
  {
    id: 'q5',
    topic: 'Rekayasa Sosial',
    prompt: 'Kamu menerima pesan suara dari nomor baru yang mirip suara teman dekat, meminta transfer dana dalam 5 menit dan melarang menelepon balik. Sikap paling aman adalah...',
    options: [
      'Langsung mengirim karena suaranya terdengar sangat mirip',
      'Membalas chat dengan menanyakan nama panggilannya saja',
      'Menunda dan mengonfirmasi lewat nomor lama teman, grup resmi, atau panggilan langsung/orang tua',
      'Meneruskan pesan suara itu ke semua kontak agar ikut membantu',
    ],
    correctIndex: 2,
    explanation:
      'Suara dapat ditiru secara digital. Verifikasi melalui jalur komunikasi terpisah (out-of-band) adalah cara terbaik mencegah penipuan.',
  },
  {
    id: 'q6',
    topic: 'Keamanan Tautan',
    prompt: 'Apakah ikon gembok atau awalan "https://" menjamin sebuah situs pasti jujur dan bebas penipuan?',
    options: [
      'Ya, karena situs palsu tidak pernah bisa menggunakan HTTPS',
      'Tidak; HTTPS hanya mengenkripsi koneksi, bukan menjamin kejujuran pemilik situs',
      'Ya, asalkan situs tersebut memiliki warna dan logo yang rapi',
      'Ya, selama dibuka menggunakan ponsel bukan komputer',
    ],
    correctIndex: 1,
    explanation:
      'Sertifikat HTTPS bisa dipasang siapa saja, termasuk pembuat situs phishing. Selalu periksa domain utama dan konteks pengirimnya.',
  },
  {
    id: 'q7',
    topic: 'Keamanan Akun',
    prompt: 'Manakah contoh kata sandi yang paling kuat sekaligus relatif mudah diingat?',
    options: [
      '14072012 (tanggal lahir lengkap)',
      'pelajarsmp123',
      'Lentera-Embun-Kompas!74',
      'namakelas8b',
    ],
    correctIndex: 2,
    explanation:
      'Frasa sandi panjang yang menggabungkan beberapa kata acak, huruf kapital, simbol, dan angka sangat tangguh terhadap tebakan otomatis.',
  },
  {
    id: 'q8',
    topic: 'Tanggap Insiden',
    prompt: 'Apa langkah pertama jika kamu telanjur menekan "Izinkan" kamera pada situs yang mencurigakan?',
    options: [
      'Membiarkannya karena izin otomatis terhapus setiap ganti hari',
      'Segera menutup tab, mencabut izin situs di pengaturan browser, dan memberi tahu guru/orang tua bila ragu',
      'Mengganti wallpaper ponsel agar data terreset',
      'Membagikan tautannya kepada teman untuk mengecek apakah berbahaya',
    ],
    correctIndex: 1,
    explanation:
      'Menutup tab menghentikan sesi aktif, lalu mencabut izin pada pengaturan browser mencegah situs memakai sensor lagi saat terbuka kembali.',
  },
  {
    id: 'q9',
    topic: 'Budaya Digital',
    prompt: 'Saat menggunakan ilustrasi dari internet untuk presentasi tugas kelompok, perilaku yang mencerminkan Budaya Digital adalah...',
    options: [
      'Memotong nama pembuat agar desain tampak lebih bersih',
      'Memilih gambar berlisensi terbuka dan mencantumkan sumber atau nama penciptanya',
      'Mengaku bahwa gambar tersebut digambar sendiri',
      'Mengunggah ulang tanpa keterangan karena banyak orang melakukannya',
    ],
    correctIndex: 1,
    explanation:
      'Mencantumkan kredit karya menghargai hak cipta pencipta dan melatih kejujuran akademik.',
  },
  {
    id: 'q10',
    topic: 'Etis Digital',
    prompt: 'Dalam prinsip T.H.I.N.K. sebelum mengirim pesan di grup kelas, huruf "K" (Kind) mengingatkan kita untuk...',
    options: [
      'Mengirim pesan dengan sangat cepat agar menjadi yang pertama',
      'Mengetik dengan huruf kapital penuh supaya semua membaca',
      'Menjaga kesantunan bahasa serta perasaan orang lain di balik layar',
      'Menyimpan tangkapan layar semua kesalahan teman',
    ],
    correctIndex: 2,
    explanation:
      'Prinsip Kind menekankan empati dan kesopanan agar ruang digital tetap sehat dan bebas dari perundungan.',
  },
];

export const DEW_ORBS: DewOrbItem[] = [
  {id: 'dew-1', position: [-4.2, 7.6], tip: 'Jeda 5 detik sebelum menekan tautan berhadiah.'},
  {id: 'dew-2', position: [-8.9, 1.4], tip: 'Cek tanggal terbit berita agar tidak terjebak kabar lama.'},
  {id: 'dew-3', position: [-6.4, -6.2], tip: 'Subdomain bisa menipu; baca domain sebelum garis miring.'},
  {id: 'dew-4', position: [1.2, -8.3], tip: 'Frasa 3–4 kata acak jauh lebih kuat dari tanggal lahir.'},
  {id: 'dew-5', position: [7.4, -3.2], tip: 'Jangan sebar tangkapan layar chat pribadi tanpa izin.'},
  {id: 'dew-6', position: [5.6, 5.8], tip: 'Tolak izin kamera pada situs yang hanya berisi teks.'},
  {id: 'dew-7', position: [-3.9, 2.1], tip: 'Foto ponsel bisa menyimpan lokasi GPS secara otomatis.'},
  {id: 'dew-8', position: [-3.4, -3.4], tip: 'Ikon gembok HTTPS belum menjamin pemilik situs jujur.'},
  {id: 'dew-9', position: [2.6, -3.2], tip: 'Cantumkan kredit pencipta saat memakai ilustrasi tugas.'},
  {id: 'dew-10', position: [0.3, 4.9], tip: 'Kode OTP adalah kunci rahasia—jangan kirim ke siapa pun.'},
];

export const BUG_SPAWNS: BugSpawnSpec[] = [
  {id: 'bug-kuota', name: 'Kutu Kuota Palsu', orbitRadius: 10.6, startAngle: 0.9, speed: 0.24},
  {id: 'bug-typo', name: 'Kutu Tautan Tiruan', orbitRadius: 7.35, startAngle: 2.8, speed: -0.29},
  {id: 'bug-izin', name: 'Kutu Intip Kamera', orbitRadius: 5.6, startAngle: 4.5, speed: 0.34},
  {id: 'bug-spam', name: 'Kutu Pesan Berantai', orbitRadius: 9.15, startAngle: 5.4, speed: -0.22},
];

export const PILLAR_MATCH_ITEMS: PillarMatchItem[] = [
  {
    id: 'pm-1',
    scenario: 'Menolak permintaan izin lokasi pada situs kalkulator online dan menyalakan verifikasi dua langkah.',
    pillarId: 'aman',
    feedback: 'Melindungi izin sensor dan akun termasuk pilar Aman Digital.',
  },
  {
    id: 'pm-2',
    scenario: 'Mencantumkan nama ilustrator dan tautan sumber gambar bebas lisensi di pojok poster kelompok.',
    pillarId: 'budaya',
    feedback: 'Menghargai hak cipta dan karya orang lain mencerminkan Budaya Digital.',
  },
  {
    id: 'pm-3',
    scenario: 'Menggunakan kata kunci khusus dan membandingkan dua situs resmi saat merangkum tugas IPA.',
    pillarId: 'cakap',
    feedback: 'Terampil menelusuri dan menyaring referensi belajar adalah ciri Cakap Digital.',
  },
  {
    id: 'pm-4',
    scenario: 'Mengingatkan teman dengan tenang agar berhenti mengirim stiker ejekan di grup kelas.',
    pillarId: 'etis',
    feedback: 'Menjaga empati dan melawan perundungan siber merupakan pilar Etis Digital.',
  },
];

export const ARCADE_GATE_ITEMS: ArcadeGateItem[] = [
  {
    id: 'ag-1',
    category: 'Izin',
    prompt: 'Situs kuis tebak karakter meminta akses KAMERA.',
    leftLabel: 'Blokir',
    rightLabel: 'Izinkan',
    answer: 'left',
    reason: 'Kuis teks tidak memerlukan kamera; langsung tolak.',
  },
  {
    id: 'ag-2',
    category: 'Jejak',
    prompt: 'Server mencatat alamat IP & jenis ponselmu otomatis.',
    leftLabel: 'Pasif',
    rightLabel: 'Aktif',
    answer: 'left',
    reason: 'Terekam otomatis di balik layar tanpa kamu mengisi formulir.',
  },
  {
    id: 'ag-3',
    category: 'Izin',
    prompt: 'Portal kelas resmi meminta NOTIFIKASI tenggat tugas.',
    leftLabel: 'Blokir',
    rightLabel: 'Izinkan',
    answer: 'right',
    reason: 'Wajar dan berguna untuk mengingatkan jadwal belajar.',
  },
  {
    id: 'ag-4',
    category: 'Jejak',
    prompt: 'Kamu mengunggah Story foto berseragam di depan sekolah.',
    leftLabel: 'Pasif',
    rightLabel: 'Aktif',
    answer: 'right',
    reason: 'Sengaja kamu pilih dan tekan tombol unggah.',
  },
  {
    id: 'ag-5',
    category: 'Izin',
    prompt: 'Game puzzle offline meminta akses DAFTAR KONTAK.',
    leftLabel: 'Blokir',
    rightLabel: 'Izinkan',
    answer: 'left',
    reason: 'Permainan tunggal tidak membutuhkan nomor teman dan keluargamu.',
  },
  {
    id: 'ag-6',
    category: 'Jejak',
    prompt: 'Koordinat GPS tertanam otomatis di dalam file foto (EXIF).',
    leftLabel: 'Pasif',
    rightLabel: 'Aktif',
    answer: 'left',
    reason: 'Metadata EXIF ditulis otomatis oleh kamera bila penanda lokasi menyala.',
  },
  {
    id: 'ag-7',
    category: 'Izin',
    prompt: 'Aplikasi senter gratis meminta akses MIKROFON & GPS.',
    leftLabel: 'Blokir',
    rightLabel: 'Izinkan',
    answer: 'left',
    reason: 'Lampu senter tidak butuh merekam suara maupun melacak lokasi.',
  },
  {
    id: 'ag-8',
    category: 'Jejak',
    prompt: 'Mengisi nama lengkap dan nomor HP di formulir lomba.',
    leftLabel: 'Pasif',
    rightLabel: 'Aktif',
    answer: 'right',
    reason: 'Data sengaja diketik dan dikirim langsung oleh pengguna.',
  },
];

export const INITIAL_PROGRESS: LearningProgress = {
  studentName: '',
  studentClass: '',
  xp: 0,
  collectedDewIds: [],
  caughtBugIds: [],
  understoodPillars: [],
  pillarMatchResults: {},
  footprintSortResults: {},
  arcadeBestScore: 0,
  hoaxResults: {},
  hoaxCluesFound: 0,
  phishingResults: {},
  strongPasswordForged: false,
  ethicsCompleted: [],
  netiquetteDraft: '',
  netiquetteSent: false,
  portalOpened: false,
  portalReactions: [],
  portalDetections: [],
  portalRiskNote: '',
  portalReflection: '',
  caseStudyChoices: {},
  quizAnswers: {},
};

export function evaluateNetiquette(text: string): Array<{label: string; passed: boolean}> {
  const clean = text.trim().toLowerCase();
  const hasGreeting =
    /(assalamu|asalamu|selamat pagi|selamat siang|selamat sore|selamat malam|halo|salam)/.test(
      clean,
    );
  const hasIdentity = /(nama saya|saya |kelas |vii|viii|ix)/.test(clean);
  const hasPoliteWord = /(maaf|mohon|izin|permisi|terima kasih|makasih)/.test(clean);
  const noRudePattern =
    clean.length >= 25 && !/^p\b/.test(clean) && !/\?\?/.test(clean) && !/cepet|buruan/.test(clean);

  return [
    {label: 'Diawali salam pembuka', passed: hasGreeting},
    {label: 'Menyebutkan identitas / kelas', passed: hasIdentity},
    {label: 'Memuat ungkapan sopan', passed: hasPoliteWord},
    {label: 'Bahasa jelas tanpa desakan kasar', passed: noRudePattern},
  ];
}

export function getCompletedNodeIds(progress: LearningProgress): number[] {
  const done: number[] = [];
  if (
    progress.understoodPillars.length >= 4 ||
    Object.keys(progress.pillarMatchResults).length >= 4
  ) {
    done.push(0);
  }
  if (
    Object.keys(progress.footprintSortResults).length >= 4 ||
    progress.arcadeBestScore >= 4
  ) {
    done.push(1);
  }
  if (Object.keys(progress.hoaxResults).length >= 4) done.push(2);
  if (Object.keys(progress.phishingResults).length >= 4 && progress.strongPasswordForged) {
    done.push(3);
  }
  const netPass = evaluateNetiquette(progress.netiquetteDraft).filter((c) => c.passed).length;
  if (progress.ethicsCompleted.length >= 2 && netPass >= 3) done.push(4);
  if (
    progress.portalOpened &&
    (progress.portalReactions.length > 0 || progress.portalDetections.length > 0) &&
    (progress.portalReflection.trim().length >= 8 || progress.portalRiskNote.trim().length >= 8)
  ) {
    done.push(5);
  }
  if (Object.keys(progress.caseStudyChoices).length >= CASE_STUDY_STEPS.length) done.push(6);
  if (Object.keys(progress.quizAnswers).length >= QUIZ_QUESTIONS.length) done.push(7);
  return done;
}
