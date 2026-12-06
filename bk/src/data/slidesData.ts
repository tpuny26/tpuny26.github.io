export const DEFAULT_VIDEO_TUTORIAL_URL =
  'https://drive.google.com/file/d/14BHFHKsDqhIviZPtgNigiorLk5uA8xRp/preview';
export const PADLET_URL = 'https://padlet.com/syahidahhumairoh40/refleksi-s0264m03a986usbxgn6u';

export const TOTAL_SLIDES = 12; // Slides 0 through 11

export const SADAM_MESSAGES: Record<number, string> = {
  0: 'Halo teman-teman! Namaku Sadam. Hari ini kita akan belajar Berpikir Komputasional dan membuat game Tendang Bola di PictoBlox bersama-sama!',
  1: 'Berpikir komputasional membantu kita mengelola data sederhana seperti posisi koordinat bola dan jumlah pengulangan secara logis!',
  2: 'Ayo coba klik bolanya untuk menendang ke gawang! Kira-kira bagaimana ya cara kerja game ini di balik layar?',
  3: 'Ketuk kotak besar game di atas untuk memecahnya menjadi 4 bagian kecil. Itulah Dekomposisi!',
  4: 'Lihat lintasan bolanya dari X = -50 ke -40, -30, -20! Berapa nilai X pada langkah ke-5?',
  5: 'Jangan terkecoh hiasan lapangan! Ketuk 3 data yang benar-benar penting untuk mengarahkan bola ke gawang!',
  6: 'Ketuk kartu di kiri secara berurutan dari Langkah 1 hingga Langkah 4 untuk menyusun Algoritma!',
  7: 'Sentuh bagian mana saja pada lapangan di atas untuk melihat posisi koordinat X dan Y di PictoBlox!',
  8: 'Perhatikan langkah persiapan di PictoBlox! Coba tekan tombol change x by di sebelah kiri untuk melihat cara kerja loop.',
  9: 'Ini dia susunan blok kode PictoBlox kita sesuai contoh! Perhatikan warna blok Events, Motion, dan Control.',
  10: 'Sekarang giliranmu mempraktikkan game dan mencoba Tantangan Mandiri di PictoBlox! Semangat!',
  11: 'Selamat! Kamu sudah belajar hebat hari ini. Scan QR Code Padlet untuk menulis refleksimu ya!',
};

export const SADAM_VOICE_FILES: Record<number, string> = {
  0: '/assets/aistudio/hai_839fb0a5.wav',
  1: '/assets/aistudio/berpikir_komputasional_adalah_c741c370.wav',
  2: '/assets/aistudio/ayo_klik_bola_8ce7e581.wav',
  3: '/assets/aistudio/Ketuk_kotak_besar_6ef5cf99.wav',
  4: '/assets/aistudio/Lihat_lintasan_bolanya___bola_bergerak_dari_posisi_X___-50_ke_-40_ke_-30_sampai_ke_-20__Berapa_nilai_X_pada_langkah_ke-5__8e5b4ff0.mp3',
  5: '/assets/aistudio/Jangan_terkecoh_hiasan_lapangan__Ketuk_3_data_yang_benar-benar_penting_untuk_mengarahkan_bola_ke_gawang_75fd8f6d.mp3',
  6: '/assets/aistudio/Ketuk_kartu_di_kiri_secara_berurutan_dari_Langkah_1_hingga_Langkah_4_untuk_menyusun_Algoritma__762dc4cf.mp3',
  7: '/assets/aistudio/sentuh_bagian_mana_saja_2ebbc79e.mp3',
  8: '/assets/aistudio/perhatikan_langkah_persiapan_440dcbb3.mp3',
  9: '/assets/aistudio/ini_dia_susunan_block_code_604e2ce8.mp3',
  10: '/assets/aistudio/Sekarang_giliranmu_mempraktikkan_game_dan_mencoba_Tantangan_Mandiri_di_PictoBlox__Semangat__f061bb67.mp3',
  11: '/assets/aistudio/Selamat__Kamu_sudah_belajar_hebat_hari_ini._Scan_QR_Code_Padlet_untuk_menulis_refleksimu_ya__03f52015.mp3',
};

export const DEKOMPOSISI_VOICE_FILES: Record<number, string> = {
  1: '/assets/aistudio/Saat_bendera_hijau_diklik_5abad503.wav',
  2: '/assets/aistudio/Bola_digeser_bolak-balik_menggunakan_blok_forever_dan_repeat_20._c493d78d.mp3',
  3: '/assets/aistudio/Saat_bola_diklik__when_this_sprite_clicked___bola_meluncur_menuju_gawang._cbb46d76.mp3',
  4: '/assets/aistudio/Kita_periksa_apakah_luncuran_bola_berhasil_masuk_tepat_ke_dalam_jaring_gawang._7a9ffe2d.mp3',
};

export const FEEDBACK_VOICE_FILES = {
  patternSolved:
    '/assets/aistudio/Tepat_sekali__Bolanya_bergerak_teratur_dengan_pola__10_sampai_ke_X___-10__a26f39eb.mp3',
  abstractionSolved:
    '/assets/aistudio/Hebat__Kamu_sudah_menerapkan_Abstraksi_dengan_memilih_data_inti_saja__def428d5.mp3',
  algorithmSolved:
    '/assets/aistudio/Mantap__Urutan_algoritma_kamu_sudah_benar_100___fb647b2a.mp3',
} as const;

export const TEXT_TO_VOICE_FILE: Record<string, string> = {
  [SADAM_MESSAGES[0]]: SADAM_VOICE_FILES[0],
  [SADAM_MESSAGES[1]]: SADAM_VOICE_FILES[1],
  [SADAM_MESSAGES[2]]: SADAM_VOICE_FILES[2],
  [SADAM_MESSAGES[3]]: SADAM_VOICE_FILES[3],
  [SADAM_MESSAGES[4]]: SADAM_VOICE_FILES[4],
  [SADAM_MESSAGES[5]]: SADAM_VOICE_FILES[5],
  [SADAM_MESSAGES[6]]: SADAM_VOICE_FILES[6],
  [SADAM_MESSAGES[7]]: SADAM_VOICE_FILES[7],
  [SADAM_MESSAGES[8]]: SADAM_VOICE_FILES[8],
  [SADAM_MESSAGES[9]]: SADAM_VOICE_FILES[9],
  [SADAM_MESSAGES[10]]: SADAM_VOICE_FILES[10],
  [SADAM_MESSAGES[11]]: SADAM_VOICE_FILES[11],
};

export interface PhaseInfo {
  id: 1 | 2 | 3;
  label: string;
  active: boolean;
  colorClass: string;
  numColorClass: string;
}

export function getLearningPhases(slideIndex: number): PhaseInfo[] {
  const phase1Active = slideIndex >= 1 && slideIndex <= 7;
  const phase2Active = slideIndex >= 8 && slideIndex <= 10;
  const phase3Active = slideIndex === 11;

  return [
    {
      id: 1,
      label: 'Memahami',
      active: phase1Active,
      colorClass: 'bg-blue-600 border-blue-400 text-white shadow-md scale-105',
      numColorClass: 'bg-white text-blue-700',
    },
    {
      id: 2,
      label: 'Mengaplikasi',
      active: phase2Active,
      colorClass: 'bg-emerald-600 border-emerald-400 text-white shadow-md scale-105',
      numColorClass: 'bg-white text-emerald-700',
    },
    {
      id: 3,
      label: 'Merefleksi',
      active: phase3Active,
      colorClass: 'bg-pink-600 border-pink-400 text-white shadow-md scale-105',
      numColorClass: 'bg-white text-pink-700',
    },
  ];
}
