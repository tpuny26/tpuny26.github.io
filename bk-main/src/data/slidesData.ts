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
