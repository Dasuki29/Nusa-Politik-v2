// src/core/kerjaya.js — Fasa 6: lompat parti (undang-undang antilompat Perkara 49A), keluarga, umur, gelaran, Rumusan Kerjaya.
// ⚠️ Kebarangkalian tawaran, kos lompat, keharmonian, syarat gelaran, had umur & formula Legasi ialah nilai permainan.
import { PARTIES } from "../data/parties.js";
import { GELARAN, PERISTIWA, TAHAP } from "../data/kerjaya.js";
import { PESAING } from "../data/pru.js";
import { rngBenih, namaNPC } from "./npc.js";
import { pimpinanBaharu } from "./contest.js";
import { catat } from "./riwayat.js";
import { mulaPRK } from "./pru.js";

export const CONFIG = {
  UMUR_MULA: 35, BERSARA: 60, UMUR_MAKS: 75,
  TAWARAN: { peluang: 0.08, rep: 55, kedudukan: 35, luput: 2, standing: 35, rep_kos: -8, sokongan: -15 },
  KELUAR: { standing: 15, rep: -12, sokongan: -15 }, SELANG_LOMPAT: 36,
  HARMONI: { awal: 70, sibuk: -2, masa: 8, ap: 2, skandal: 30, peluangSkandal: 0.15, kesanSkandal: { rep: -5, harmoni: 10 } },
  PERISTIWA_SETIAP: 12, PERISTIWA_LUPUT: 2, PENJARA: 2,
  MATA: { pangkat: 40, jawatan: { TM: 60, EXCO: 60, MENTERI: 150, MB: 150, TPM: 220, PM: 350 }, pru: 40, rep: 2, harmoni: 0.5, siasatan: -30, lompat: -15, penjara: -200 }
};
const had = (x, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(x)));
const berita = (s, k, v = {}) => s.newsFeed.unshift({ k, v, turn: s.meta.turn });

export function keadaanBaharu(partyId, nama) {
  const r = rngBenih(`keluarga|${partyId}|${nama}`), kom = PARTIES[partyId].komuniti;
  const anak = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, i) => ({ nama: namaNPC(r, kom, 0).replace(/^(Haji|Hajah|Datuk|Dato' Sri|Tan Sri) /, "").split(" ")[0], umur: 12 - i * 3 }));
  let pasangan = ""; for (let i = 0; i < 25; i++) { pasangan = namaNPC(r, kom, 0).replace(/^(Haji|Hajah|Datuk|Dato' Sri|Tan Sri) /, ""); if (/ binti |Siti|Norlela|Suraya|Hasnah|Rozita|Aini|Salmah|Zuraidah|Farah|Mei Ling|Siew Peng|Li Hua|Soo Lin|Pei Shan|Vasanthi|Kavitha|Rajeswari|Melanie|Sitty|Dayang/.test(pasangan)) break; }   // pasangan: nama perempuan
  return { umur: CONFIG.UMUR_MULA, pasangan, anak,
    harmoni: CONFIG.HARMONI.awal, masaBulan: null, peristiwa: null, peristiwaAkhir: 0,
    tawaran: null, lompatAkhir: null, lompat: 0, bebas: false,
    gelaran: [], bulanTM: 0, bulanMenteri: 0, bulanPM: 0,
    puncakParti: { idx: 0, pt: partyId }, puncakKerajaan: null, pruMenang: 0, pruBertanding: 0, siasatan: 0, tahan: 0, legasiBonus: 0,
    tamat: null };
}

/** Parti yang boleh disertai dari kawasan pemain (gabungan yang bertanding di wilayah itu). */
export function partiBoleh(s) {
  const g = PESAING[s.kawasan.wilayah];
  return Object.values(PARTIES).filter(p => p.id !== s.player.partyId && g.includes(p.coalition)).map(p => p.id);
}
const kini = (s) => s.meta.turn;
export function bolehKeluar(s) {
  const K = s.kerjaya; if (K.tamat) return "sebab.tiada";
  if (!K.bebas && K.lompatAkhir != null && kini(s) - K.lompatAkhir < CONFIG.SELANG_LOMPAT) return "sebab.lompat";
  return null;
}

/** Tukar parti. tawaran: { parti, pangkat } atau null (keluar sendiri). */
export function lompat(s, partiBaru, pangkat = 0, dariTawaran = false) {
  const K = s.kerjaya, p = s.player, lama = p.partyId, cfg = PARTIES[partiBaru];
  if (!cfg || partiBaru === lama || !partiBoleh(s).includes(partiBaru)) return false;
  if (!dariTawaran && bolehKeluar(s)) return false;
  const T = CONFIG.TAWARAN, C = CONFIG.KELUAR, dipecat = K.bebas;
  p.partyId = partiBaru; p.rankIdx = pangkat; p.termsServed = 0; p.adviser = false;
  Object.assign(s.partyInternal, { primaryCurrency: 25, secondaryCurrency: 30, internalStanding: dariTawaran ? T.standing : C.standing, noContest: null, slateTetap: null });
  p.reputation = had(p.reputation + (dariTawaran ? T.rep_kos : C.rep));
  s.kawasan.sokongan = had(s.kawasan.sokongan + (dariTawaran ? T.sokongan : C.sokongan));
  s.election.daftar = false; ["kempenSedia", "kempen", "adab", "cenderung", "slate"].forEach(x => delete s.election[x]);
  s.keputusan = null; s.pimpinan = pimpinanBaharu(partiBaru, p.name); s.mesyuarat.aktif = null;
  s.kerajaan.jawatan = null; s.kerajaan.isu = null;
  K.tawaran = null; K.lompatAkhir = kini(s); K.lompat += 1; K.bebas = false;
  K.puncakParti = K.puncakParti && K.puncakParti.idx >= pangkat ? K.puncakParti : { idx: pangkat, pt: partiBaru };
  catat(s, dipecat ? "rw.sertai" : "rw.lompat", { dari: lama, ke: partiBaru });
  berita(s, dipecat ? "berita.kr_sertai" : "berita.kr_lompat", { dari: PARTIES[lama].shortName, ke: cfg.shortName });
  // Perkara 49A: wakil yang keluar parti (bukan dipecat) — kerusi dikosongkan, PRK.
  if (p.wakil && !dipecat) {
    const w = p.wakil; p.wakil = null;
    if (!s.pru.fasa) mulaPRK(s, w);
    berita(s, "berita.kr_kosong", { kerusi: w.kerusi });
  }
  return true;
}
export function terimaTawaran(s) { const t = s.kerjaya.tawaran; return t ? lompat(s, t.parti, t.pangkat, true) : false; }
export function tolakTawaran(s) { if (!s.kerjaya.tawaran) return false; berita(s, "berita.kr_tolak", { ke: PARTIES[s.kerjaya.tawaran.parti].shortName }); s.kerjaya.tawaran = null; return true; }

/** Dipecat parti (contoh ingkar whip berulang): kerusi TIDAK dikosongkan (pengecualian Perkara 49A); wakil bebas. */
export function pecat(s) {
  const K = s.kerjaya; K.bebas = true; s.kerajaan.jawatan = null; s.election.daftar = false; s.partyInternal.internalStanding = 0;
  catat(s, "rw.pecat"); berita(s, "berita.kr_pecat", { parti: PARTIES[s.player.partyId].shortName });
}

// ---------- Keluarga ----------
export function bolehMasa(s) { const K = s.kerjaya; if (K.tamat) return "sebab.tiada"; if (K.masaBulan === s.meta.turn) return "sebab.sebulan"; if (s.player.ap < CONFIG.HARMONI.ap) return "sebab.ap"; return null; }
export function masaKeluarga(s) {
  if (bolehMasa(s)) return false; const K = s.kerjaya; s.player.ap -= CONFIG.HARMONI.ap; K.harmoni = had(K.harmoni + CONFIG.HARMONI.masa); K.masaBulan = s.meta.turn;
  berita(s, "berita.kr_keluarga"); return true;
}
export function bolehPeristiwa(s, ya) {
  const e = s.kerjaya.peristiwa && PERISTIWA.find(x => x.kod === s.kerjaya.peristiwa.kod); if (!e) return "sebab.tiada";
  const k = ya ? e.ya : e.tidak; if ((k.ap || 0) > s.player.ap) return "sebab.ap"; if (k.myr < 0 && s.player.personalFunds < -k.myr) return "sebab.myr"; return null;
}
export function jawabPeristiwa(s, ya) {
  if (bolehPeristiwa(s, ya)) return false;
  const K = s.kerjaya, e = PERISTIWA.find(x => x.kod === K.peristiwa.kod), k = ya ? e.ya : e.tidak, p = s.player;
  p.reputation = had(p.reputation + (k.rep || 0)); K.harmoni = had(K.harmoni + (k.harmoni || 0)); p.personalFunds += k.myr || 0; p.ap -= k.ap || 0;
  if (k.sprm) { p.sprmHeat = had(p.sprmHeat + k.sprm); s.meta.risikoBulanIni = true; }
  K.legasiBonus += k.legasi || 0; K.peristiwa = null; berita(s, "berita.kr_peristiwa", { isu: e.tajuk }); return true;
}

// ---------- Bulanan ----------
/** Dipanggil pada akhir bulan, sebelum AP diisi semula. */
export function akhirBulan(s, rng = Math.random) {
  const K = s.kerjaya; if (!K || K.tamat) return;
  if (s.player.ap === 0) K.harmoni = had(K.harmoni + CONFIG.HARMONI.sibuk);
}
/** Selepas bulan bertukar. */
export function bulan(s, rng = Math.random) {
  const K = s.kerjaya, p = s.player, cfg = PARTIES[p.partyId], j = s.kerajaan.jawatan; if (!K || K.tamat) return;
  if (s.meta.monthIdx === 0) { K.umur += 1; K.anak.forEach(a => { a.umur += 1; }); }
  // puncak & tempoh jawatan
  if (!p.adviser && p.rankIdx > K.puncakParti.idx) K.puncakParti = { idx: p.rankIdx, pt: p.partyId };
  if (j) {
    const ped = { TM: 1, EXCO: 1, MENTERI: 2, MB: 2, TPM: 3, PM: 4 }, pk = K.puncakKerajaan;
    if (!pk || ped[j.kod] > ped[pk.kod]) K.puncakKerajaan = { kod: j.kod, kem: j.kem || null, pt: p.partyId };
    K.bulanTM += 1; if (ped[j.kod] >= 2) K.bulanMenteri += 1; if (j.kod === "PM") K.bulanPM += 1;
  }
  for (const g of GELARAN) if (!K.gelaran.some(x => x.kod === g.kod) && K[g.syarat] >= g.bulan) { K.gelaran.push({ kod: g.kod, y: s.meta.year }); catat(s, "rw.gelaran", { g: g.awalan }); berita(s, "berita.kr_gelaran", { g: g.awalan }); }
  // keluarga
  if (K.harmoni < CONFIG.HARMONI.skandal && rng() < CONFIG.HARMONI.peluangSkandal) { p.reputation = had(p.reputation + CONFIG.HARMONI.kesanSkandal.rep); K.harmoni = had(K.harmoni + CONFIG.HARMONI.kesanSkandal.harmoni); berita(s, "berita.kr_skandal"); }
  if (K.peristiwa && s.meta.turn - K.peristiwa.mula >= CONFIG.PERISTIWA_LUPUT) { const e = PERISTIWA.find(x => x.kod === K.peristiwa.kod); K.harmoni = had(K.harmoni + (e.tidak.harmoni || 0)); K.peristiwa = null; }
  if (!K.peristiwa && s.meta.turn - K.peristiwaAkhir >= CONFIG.PERISTIWA_SETIAP) {
    const boleh = PERISTIWA.filter(e => !e.syarat || (e.syarat === "anak18" && K.anak.some(a => a.umur >= 18)));
    const e = boleh[Math.floor(rng() * boleh.length)]; K.peristiwa = { kod: e.kod, mula: s.meta.turn }; K.peristiwaAkhir = s.meta.turn;
  }
  // tawaran lompat
  const T = CONFIG.TAWARAN;
  if (K.tawaran && s.meta.turn - K.tawaran.mula >= T.luput) K.tawaran = null;
  if (!K.tawaran && !K.bebas && (p.reputation >= T.rep || p.wakil) && s.partyInternal.internalStanding <= T.kedudukan && (K.lompatAkhir == null || s.meta.turn - K.lompatAkhir >= CONFIG.SELANG_LOMPAT) && rng() < T.peluang) {
    const calon = partiBoleh(s).filter(id => PARTIES[id].coalition !== cfg.coalition), senarai = calon.length ? calon : partiBoleh(s);
    const parti = senarai[Math.floor(rng() * senarai.length)], pangkat = Math.max(1, Math.min(3, Math.floor((p.reputation + s.partyInternal.internalStanding) / 50), p.rankIdx + 1));
    K.tawaran = { parti, pangkat, mula: s.meta.turn }; berita(s, "berita.kr_tawaran", { ke: PARTIES[parti].shortName });
  }
  if (K.umur >= CONFIG.UMUR_MAKS) tamat(s, "umur");
}

export function bolehBersara(s) { return !s.kerjaya.tamat && s.kerjaya.umur >= CONFIG.BERSARA ? null : "sebab.umur"; }
export function bersara(s) { if (bolehBersara(s)) return false; tamat(s, "bersara"); return true; }
export function tamat(s, sebab) {
  const K = s.kerjaya; if (K.tamat) return;
  K.tamat = { sebab, y: s.meta.year, m: s.meta.monthIdx, umur: K.umur, legasi: legasi(s) };
  catat(s, `rw.tamat_${sebab}`); berita(s, `berita.kr_tamat_${sebab}`);
}
/** SPRM: dipanggil apabila ditahan reman; kali ke-2 = penjara (kerjaya tamat). */
export function ditahan(s) { const K = s.kerjaya; if (!K) return; K.tahan += 1; K.siasatan += 1; if (K.tahan >= CONFIG.PENJARA) tamat(s, "penjara"); }
export function disiasat(s) { if (s.kerjaya) s.kerjaya.siasatan += 1; }

export function legasi(s) {
  const K = s.kerjaya, M = CONFIG.MATA;
  let x = K.puncakParti.idx * M.pangkat + (K.puncakKerajaan ? M.jawatan[K.puncakKerajaan.kod] : 0) + K.pruMenang * M.pru
    + K.gelaran.reduce((a, g) => a + GELARAN.find(x => x.kod === g.kod).mata, 0) + s.player.reputation * M.rep + K.harmoni * M.harmoni
    + K.siasatan * M.siasatan + K.lompat * M.lompat + K.legasiBonus + (K.tamat && K.tamat.sebab === "penjara" ? M.penjara : 0);
  return Math.max(0, Math.round(x));
}
export const tahap = (n) => TAHAP.find(([a]) => n >= a)[1];
export function awalan(s) { const g = s.kerjaya && s.kerjaya.gelaran.length ? GELARAN.find(x => x.kod === s.kerjaya.gelaran[s.kerjaya.gelaran.length - 1].kod) : null; return g; }
export { GELARAN, PERISTIWA };
