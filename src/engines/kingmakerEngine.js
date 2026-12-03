// src/engines/kingmakerEngine.js — GPS, GRS, WARISAN: penentu serantau.
export const REFILL = { primary: 2, secondary: 3 };

export const ACTIONS = [
  { id: "STATE_AUTONOMY_PUSH", cost: { myr: 15000, ap: 2 }, effect: { primary: 14, standing: 12, rep: 3 } },
  { id: "REGIONAL_BLOC_CAUCUS", cost: { primary: 10, ap: 1 }, effect: { secondary: 14, standing: 12 } }
];

// Fasa 2: Kempen Pemilihan. Skor konsensus = 0.6 Kedudukan + 0.4 mata wang kedua.
export const KEMPEN = [
  { id: "LOBI_PIMPINAN", cost: { primary: 8, ap: 1 }, effect: { secondary: 6 } },
  { id: "HIMPUN_BLOK", cost: { myr: 8000, ap: 2 }, effect: { kempen: 3 } }
];
