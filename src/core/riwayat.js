// src/core/riwayat.js — Fasa 6: Riwayat Kerjaya. Setiap peristiwa direkod dengan parti PADA MASA ITU (pt),
// supaya sejarah tidak dijenamakan semula ke parti semasa selepas lompat parti.
export const MAKS = 120;
export function catat(s, k, v = {}, pt = s.player.partyId) {
  if (!s.riwayat) s.riwayat = [];
  s.riwayat.push({ y: s.meta.year, m: s.meta.monthIdx, pt, k, v });
  if (s.riwayat.length > MAKS) s.riwayat.splice(1, s.riwayat.length - MAKS);   // kekalkan peristiwa pertama (mula)
}
