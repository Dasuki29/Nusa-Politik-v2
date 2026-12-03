// src/engines/cadreEngine.js — PKR, DAP, AMANAH: kader & meritokrasi.
export const REFILL = { primary: 2, secondary: 4 };

export const ACTIONS = [
  { id: "CADRE_ORGANIZING", cost: { myr: 12000, ap: 2 }, effect: { primary: 13, standing: 12, rep: 4 } },
  { id: "POLICY_PLATFORM_PUSH", cost: { secondary: 10, ap: 1 }, effect: { primary: 14, standing: 10 } }
];
