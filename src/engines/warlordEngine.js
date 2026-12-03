// src/engines/warlordEngine.js — UMNO, BERSATU: jentera bahagian & naungan.
// Fasa 1: tindakan deklaratif (kos AP), mata wang diisi semula setiap bulan, kad mati dibuang.
export const REFILL = { primary: 3, secondary: 4 };

export const ACTIONS = [
  { id: "BAHAGIAN_LOBBY", cost: { myr: 20000, ap: 2 }, effect: { primary: 14, standing: 12, sprm: 4 } },
  { id: "DIRECT_CASH_PATRONAGE", cost: { secondary: 15, ap: 1 }, effect: { standing: 16, sprm: 8 } },
  // Usul Tiada Pertandingan: pangkat 2 teratas; pertahankan jawatan tanpa pertandingan pada Pemilihan Parti seterusnya
  { id: "NO_CONTEST_MOTION", cost: { primary: 25, ap: 2 }, effect: { standing: 22, rep: -5 }, cond: "nearTop", flag: "noContest" }
];

// Fasa 2: Kempen Pemilihan (6 bulan sebelum, selepas mendaftar / ketika mempertahankan).
// cenderung = % perwakilan yang cenderung kepada pemain; kempen = mata kekuatan (had 15).
export const KEMPEN = [
  { id: "JELAJAH_PERWAKILAN", cost: { primary: 8, ap: 2 }, effect: { cenderung: 6.5, kempen: 2 } },
  { id: "PAKATAN_PENYANDANG", cost: { secondary: 10, ap: 1 }, effect: { kempen: 3, sprm: 3 } }
];
