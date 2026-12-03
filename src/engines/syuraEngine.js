// src/engines/syuraEngine.js — PAS: tarbiyah & Majlis Syura.
export const REFILL = { primary: 2, secondary: 3 };

export const ACTIONS = [
  { id: "TARBIYAH_USRAH_DRIVE", cost: { myr: 10000, ap: 2, discount: "campaignCostDiscount" }, effect: { primary: 14, standing: 12 } },
  { id: "SYURA_CONSULTATION", cost: { primary: 12, ap: 1 }, effect: { secondary: 15, standing: 14 } }
];

// Fasa 2: Kempen Pemilihan. Tapisan Majlis Syura memerlukan Restu Ulamak minimum (contest.restuMin).
export const KEMPEN = [
  { id: "ZIARAH_ULAMAK", cost: { primary: 8, ap: 1 }, effect: { secondary: 6, kempen: 2 } },
  { id: "CERAMAH_MUKTAMAR", cost: { myr: 5000, ap: 2 }, effect: { kempen: 3, rep: 1 } }
];
