// src/core/contest.js — Fasa 2: pertandingan sebenar menentang pesaing NPC.
// Pesaing berbenih (stabil sepanjang kitaran), kerusi berbilang, ayunan hari mengundi, anggaran peluang + julat.
import { PARTIES } from "../data/parties.js";
import { rngBenih, normal, namaNPC } from "./npc.js";

export const CONFIG = {
  AYUNAN: 6, SKALA: 10, ULANGAN: 300, KEMPEN_MAKS: 10,
  PENYANDANG: 6,                         // kelebihan penyandang (NPC atau pemain yang mempertahankan)
  ADAB: -10, RESTU_ASAS: 10, RESTU_LANGKAH: 8,   // PAS: mencabar penyandang pangkat 4-5; tapisan Syura
  KONSENSUS: 55, KONSENSUS_LANGKAH: 5, PECAH: -5, KONSENSUS_DARI: 2    // Penentu Serantau: senarai konsensus pangkat 2 ke atas (indeks); ambang = 55 + 5 × pangkat
};
const had = (x, a, b) => Math.max(a, Math.min(b, x));
const enjin = (s) => PARTIES[s.player.partyId].baseEngine;

/** PAS: Restu Ulamak minimum untuk lulus tapisan Majlis Syura. */
export function restuMin(sasaran) { return CONFIG.RESTU_ASAS + CONFIG.RESTU_LANGKAH * sasaran; }
/** Penentu Serantau: skor konsensus pimpinan. */
export function konsensus(s) { return Math.round(0.6 * s.partyInternal.internalStanding + 0.4 * s.partyInternal.secondaryCurrency); }
export function ambangKonsensus(sasaran) { return CONFIG.KONSENSUS + CONFIG.KONSENSUS_LANGKAH * sasaran; }
export function guna_konsensus(s, sasaran) { return enjin(s) === "REGIONAL_KINGMAKER" && sasaran >= CONFIG.KONSENSUS_DARI; }

/** Sediakan keadaan kempen apabila pemain mula bertanding (daftar / mempertahankan). */
export function sedia(s, sasaran, pertahan) {
  const e = s.election, cfg = PARTIES[s.player.partyId];
  if (e.kempenSedia === e.year) return;
  e.kempenSedia = e.year; e.kempen = 0; e.adab = 0;
  if (cfg.baseEngine === "WARLORD_MACHINE") e.cenderung = Math.round(20 + s.partyInternal.internalStanding / 5);
  if (cfg.baseEngine === "CADRE_MERITOCRACY") { const r = rngBenih(`slate|${cfg.id}|${e.year}`); e.slate = { kuasa: { A: Math.round(40 + r() * 20), B: Math.round(40 + r() * 20) }, pilih: null }; }
  if (cfg.baseEngine === "ULAMAK_MOVEMENT" && !pertahan && sasaran >= 4) { e.adab = CONFIG.ADAB; s.partyInternal.secondaryCurrency = Math.max(0, s.partyInternal.secondaryCurrency + CONFIG.ADAB); }
}
export function kosongkan(e) { delete e.kempenSedia; delete e.kempen; delete e.adab; delete e.cenderung; delete e.slate; }

/** Bonus enjin pemain. */
export function bonusEnjin(s) {
  const e = s.election, pi = s.partyInternal;
  switch (enjin(s)) {
    case "WARLORD_MACHINE": return Math.round(((e.cenderung || 0) / 100 - 0.3) * 20);
    case "CADRE_MERITOCRACY": return e.slate && e.slate.pilih ? Math.round((e.slate.kuasa[e.slate.pilih] - 50) / 4) : -3;
    case "ULAMAK_MOVEMENT": return Math.round((pi.secondaryCurrency - 30) / 6);
    default: return Math.round((pi.secondaryCurrency - 30) / 8);
  }
}

export function kekuatanPemain(s, pertahan = false) {
  const e = s.election;
  return Math.round(18 + 0.45 * s.partyInternal.internalStanding + 0.2 * s.player.reputation + bonusEnjin(s)
    + Math.min(CONFIG.KEMPEN_MAKS, e.kempen || 0) + (e.adab || 0) + (pertahan ? CONFIG.PENYANDANG : 0));
}

/** Bina pertandingan bagi jawatan `sasaran` (berbenih ikut parti + tahun + jawatan + nama pemain). */
export function bina(s, sasaran, pertahan = false) {
  const cfg = PARTIES[s.player.partyId], kerusi = cfg.kerusi[sasaran];
  const rng = rngBenih(`${cfg.id}|${s.election.year}|${sasaran}|${s.player.name}`);
  const bil = kerusi > 1 ? kerusi + Math.max(3, Math.round(kerusi * 0.6)) : 2 + Math.floor(rng() * 2);
  const calon = [{ nama: s.player.name, pemain: true, kekuatan: kekuatanPemain(s, pertahan), penyandang: pertahan }];
  const pimp = s.pimpinan && sasaran >= 4 ? (sasaran === 5 ? s.pimpinan.presiden : s.pimpinan.timbalan) : null;
  for (let i = 0; i < bil; i++) {
    const peny = !pertahan && i === 0 && kerusi === 1;
    let nama = peny && pimp && pimp !== s.player.name ? pimp : namaNPC(rng, cfg.komuniti, sasaran);
    for (let c = 0; c < 10 && calon.some(x => x.nama === nama); c++) nama = namaNPC(rng, cfg.komuniti, sasaran);   // tiada nama berganda
    calon.push({ nama, pemain: false, kekuatan: Math.round(38 + sasaran * 3 + rng() * 22 + (peny ? CONFIG.PENYANDANG : 0)), penyandang: peny });
  }
  return { sasaran, kerusi, calon, pemilih: cfg.pemilih[sasaran] };
}

/** Satu pengundian: undi ∝ exp((kekuatan + ayunan) / SKALA); menang jika dalam kedudukan kerusi teratas. */
export function undi(p, rng = Math.random) {
  const w = p.calon.map(c => Math.exp((c.kekuatan + normal(rng, 0, CONFIG.AYUNAN)) / CONFIG.SKALA)), j = w.reduce((a, b) => a + b, 0);
  const jadual = p.calon.map((c, i) => ({ nama: c.nama, pemain: c.pemain, penyandang: c.penyandang, undi: Math.max(1, Math.round(p.pemilih * w[i] / j)) }))
    .sort((a, b) => b.undi - a.undi || (a.pemain ? -1 : 1));
  jadual.forEach((c, i) => { c.menang = i < p.kerusi; });
  return { jadual, pemain: jadual.find(c => c.pemain) };
}

/** Anggaran peluang + julat (±1 sisihan piawai antara 10 kumpulan larian), berbenih supaya stabil dalam sebulan. */
export function anggar(p, benih = "x") {
  const rng = rngBenih("anggar|" + benih), n = CONFIG.ULANGAN, k = 10, sz = n / k, kp = [];
  let m = 0, mk = 0;
  for (let i = 0; i < n; i++) { if (undi(p, rng).pemain.menang) { m++; mk++; } if ((i + 1) % sz === 0) { kp.push(mk / sz); mk = 0; } }
  const pc = m / n, sd = Math.sqrt(kp.reduce((a, x) => a + (x - pc) ** 2, 0) / (k - 1));
  return { peluang: pc, julat: [had(pc - sd, 0, 1), had(pc + sd, 0, 1)] };
}

/** Barisan pimpinan NPC awal. */
export function pimpinanBaharu(partyId, benih = "awal") {
  const cfg = PARTIES[partyId], r = rngBenih(`pimpinan|${partyId}|${benih}`);
  return { presiden: namaNPC(r, cfg.komuniti, 6), timbalan: namaNPC(r, cfg.komuniti, 5) };
}

/** Nama lokaliti rekaan untuk jawatan peringkat cawangan / bahagian / negeri (stabil bagi setiap pemain). */
const LOKALITI = ["Bukit Cempaka", "Sungai Damar", "Padang Seri", "Kuala Merbau", "Teluk Kenari", "Batu Lintang Jaya", "Bandar Seri Mawar", "Ulu Kemuning", "Tanjung Selasih", "Permatang Delima"];
export function lokaliti(s) { const r = rngBenih(`lokaliti|${s.player.partyId}|${s.player.name}`); return LOKALITI[Math.floor(r() * LOKALITI.length)]; }
