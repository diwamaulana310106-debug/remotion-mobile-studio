// src/ClaudeScene.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Remotion educational video: "Apa Itu Kuota Internet?"
// 1080 × 1920 px · 9:16 · 30 FPS · ~6 min 54 sec
//
// Images expected in public/:
//   smartphone.png  boxes.png  envelope.png  tower.png  traffic.png
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Sequence,
  Img,
  staticFile,
} from 'remotion';

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  bg:      '#090d16',
  card:    'rgba(255,255,255,0.05)',
  border:  'rgba(56,189,248,0.18)',
  sky:     '#38bdf8',
  gold:    '#fbbf24',
  white:   '#f1f5f9',
  muted:   '#94a3b8',
  green:   '#34d399',
  red:     '#f87171',
  glow:    'rgba(56,189,248,0.25)',
};

// ── Font stack ────────────────────────────────────────────────────────────────
const FONT: React.CSSProperties = {
  fontFamily: "'Segoe UI', 'Noto Sans', Arial, sans-serif",
};

// ── Subtitle data (frames @ 30 fps) ──────────────────────────────────────────
const SUBS = [
  { s: 0,     e: 348,   t: 'Pernahkah kamu berhenti sejenak dan berpikir: ketika kamu membeli paket data 10 gigabyte di aplikasi operator, sebenarnya benda apa yang baru saja kamu beli?' },
  { s: 348,   e: 744,   t: 'Tidak ada kurir yang mengantar kardus ke depan rumahmu. Tidak ada tangki penyimpanan rahasia yang tiba-tiba terisi penuh di dalam HP-mu. Bahkan, berat ponselmu tidak bertambah satu gram pun.' },
  { s: 744,   e: 1026,  t: 'Lalu, kalau kuota internet tidak punya wujud fisik, kenapa ia bisa habis... dan ke mana perginya 10 gigabyte itu setelah kamu pakai?' },
  { s: 1026,  e: 1470,  t: 'Semua foto, pesan chat, hingga video resolusi tinggi yang kamu tonton sebenarnya hanyalah kombinasi dari dua angka: satu dan nol.' },
  { s: 1470,  e: 1704,  t: 'Satu angka "satu" atau "nol" ini disebut bit. Kumpulkan delapan bit, maka jadilah satu byte.' },
  { s: 1704,  e: 1974,  t: 'Dan ketika kamu menumpuk sekitar satu miliar byte, barulah lahir apa yang kita kenal sebagai satu gigabyte.' },
  { s: 1974,  e: 2154,  t: 'Pernah penasaran apa yang terjadi di udara saat kamu menekan tombol play pada sebuah video?' },
  { s: 2154,  e: 2556,  t: 'Video tersebut tidak dikirim secara utuh, melainkan dipotong-potong menjadi jutaan paket data super kecil. Setiap paket diberi label alamat tujuan—seperti amplop surat digital.' },
  { s: 2556,  e: 2844,  t: 'Chip modem di dalam HP-mu lalu mengubah deretan angka satu dan nol tadi menjadi gelombang elektromagnetik tak kasat mata.' },
  { s: 2844,  e: 3045,  t: 'Sinyal radio ini ditembakkan ke segala arah hingga ditangkap oleh ante