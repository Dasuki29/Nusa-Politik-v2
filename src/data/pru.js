// src/data/pru.js — Fasa 4: data PRU (gabungan, kecenderungan komuniti, kerusi asas PRU15, rakan komponen).
// ⚠️ Kecenderungan undi, ayunan dan kerusi selepas PRU15 ialah nilai permainan (rujukan kasar PRU15, Nov 2022).
const R = (bm, en = bm) => ({ bm, en });

export const GABUNGAN = {
  BN: { warna: "#2563eb", nama: R("Barisan Nasional") }, PH: { warna: "#dc2626", nama: R("Pakatan Harapan") },
  PN: { warna: "#16a34a", nama: R("Perikatan Nasional") }, GPS: { warna: "#b45309", nama: R("Gabungan Parti Sarawak") },
  GRS: { warna: "#0ea5e9", nama: R("Gabungan Rakyat Sabah") }, WARISAN: { warna: "#0369a1", nama: R("Parti Warisan") },
  BEBAS: { warna: "#94a3b8", nama: R("Bebas", "Independent") }, LAIN: { warna: "#64748b", nama: R("Lain-lain", "Others") }
};
/** Kerusi Parlimen selepas PRU15 (222). */
export const KERUSI_ASAS = { PH: 82, PN: 74, BN: 30, GPS: 23, GRS: 6, WARISAN: 3, LAIN: 4 };
export const MAJORITI = 112, JUMLAH = 222;
/** Pesaing utama ikut wilayah (gabungan pemain sentiasa ditambah). */
export const PESAING = { semenanjung: ["BN", "PH", "PN"], sarawak: ["GPS", "PH", "PN"], sabah: ["GRS", "WARISAN", "PH", "BN"] };
/** Kecenderungan undi (%) ikut wilayah & komuniti. */
export const CENDERUNG = {
  semenanjung: { melayu: { BN: 30, PH: 18, PN: 50 }, cina: { BN: 8, PH: 85, PN: 5 }, india: { BN: 20, PH: 65, PN: 13 } },
  sarawak: { dayak: { GPS: 70, PH: 15, PN: 10 }, melayu: { GPS: 80, PH: 10, PN: 8 }, cina: { GPS: 35, PH: 60, PN: 3 } },
  sabah: { kadazan: { GRS: 35, WARISAN: 30, PH: 15, BN: 15 }, melayu: { GRS: 30, WARISAN: 35, PH: 10, BN: 22 }, cina: { GRS: 15, WARISAN: 25, PH: 55, BN: 3 } }
};
/** Ubah suai jenis kawasan bagi undi Melayu di Semenanjung. */
export const JENIS_MOD = { luar: { PN: 5, BN: 3, PH: -8 }, separa: {}, bandar: { PH: 6, PN: -4, BN: -2 } };
/** Keutamaan rakan apabila membentuk kerajaan. */
export const RAKAN = { PH: ["BN", "GPS", "GRS", "WARISAN", "LAIN"], PN: ["GPS", "GRS", "BN", "LAIN"], BN: ["PH", "GPS", "GRS", "LAIN"], GPS: ["PH", "BN", "GRS", "LAIN"] };
/** Rakan komponen yang menuntut kerusi bercampur. Pulangkan { rakan, risiko }. */
export function komponen(partyId, demo) {
  const c = demo.cina || 0, i = demo.india || 0, m = demo.melayu || 0;
  switch (partyId) {
    case "UMNO": return c + i >= 30 ? { rakan: c >= i ? "MCA" : "MIC", risiko: 0.25 } : { rakan: "MCA", risiko: 0.05 };
    case "PKR": return c >= 40 ? { rakan: "DAP", risiko: 0.35 } : { rakan: "AMANAH", risiko: 0.1 };
    case "DAP": return m >= 60 ? { rakan: "PKR", risiko: 0.35 } : { rakan: "PKR", risiko: 0.05 };
    case "AMANAH": return { rakan: "PKR", risiko: 0.2 };
    case "PAS": return { rakan: "BERSATU", risiko: 0.15 };
    case "BERSATU": return { rakan: "PAS", risiko: 0.15 };
    case "GPS": return c >= 40 ? { rakan: "SUPP", risiko: 0.3 } : { rakan: "PRS", risiko: 0.1 };
    default: return { rakan: R("komponen", "a component party"), risiko: 0.1 };
  }
}
/** Tindakan pencalonan & kempen. */
export const PENCALONAN = [
  { id: "LOBI", kos: { primary: 12, ap: 2 }, peluang: 0.10 },
  { id: "BUKTI", kos: { myr: 4000, ap: 1 }, peluang: 0.06, komponen: -0.10 }
];
export const KEMPEN = [
  { id: "CERAMAH", kos: { myr: 5000, ap: 2 }, undi: 1.5, rep: 1 },
  { id: "RUMAH", kos: { ap: 2 }, undi: 1, jentera: 4 },
  { id: "MEDSOS", kos: { myr: 8000, ap: 1 }, undi: 1 },
  { id: "WANG", kos: { myr: 20000, ap: 1 }, undi: 2.5, sprm: 15 }
];
