// src/core/mesyuarat.js — Fasa 3: Mesyuarat Tahunan (Cawangan Feb · Bahagian Jun · Pusat Nov).
// 3 usul setiap mesyuarat; peranan Bawa (2 AP, satu usul sahaja) / Bahas (1 AP) / Undi (percuma).
// Kesan dikira apabila mesyuarat ditutup pada akhir bulan; tiada pilihan = berkecuali.
import { PARTIES } from "../data/parties.js";
import { JADUAL, PERINGKAT, NAMA, USUL } from "../data/mesyuarat.js";
import { rngBenih, normal } from "./npc.js";
import * as KW from "./kawasan.js";

export const CONFIG = {
  BIL_USUL: 3, SISIHAN: 8, ULANG_TAHUN: 2,
  AP: { pembawa: 2, pembahas: 1, undi: 0 },
  SKALA: { cawangan: 1, bahagian: 0.7, pusat: 0.45 },
  PENGARUH: 12, BAHAS: 0.6,
  PEMBAWA: { lulus: 6, ditolak: -2, rep: 1 }, PEMBAHAS: { padan: 3, tidak: 1 }, UNDI: { padan: 1 },
  KESUKARAN: { min: 0.6, maks: 1.5, bahagi: 40 },
  WARLORD: { blok: 8, pembaharuan: -6, bantahRep: 2, bantahKedudukan: -4, undiBantah: -1 },
  KADER: { slate: 10, dasar: 4 }, SYURA: { sekat: 0.6, restu: -6 }, SERANTAU: { ma63: 5, pecah: -3 },
  HADIR_PUSAT: { pangkat: 3, kedudukan: 60 }, HADIR_BAHAGIAN: 1
};
const had = (x, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(x)));
const enjin = (s) => PARTIES[s.player.partyId].baseEngine;
export const cariUsul = (id) => USUL.find(u => u.id === id);
export const namaMesyuarat = (partyId, p) => NAMA[partyId][p];
/** Peringkat mesyuarat pada bulan semasa (atau null). */
export const peringkatBulan = (m) => PERINGKAT.find(p => JADUAL[p] === m) || null;

export function hadir(s, p) {
  const r = s.player.rankIdx, pi = s.partyInternal;
  if (s.kerjaya && s.kerjaya.bebas) return false;
  if (p === "cawangan") return true;
  if (p === "bahagian") return r >= CONFIG.HADIR_BAHAGIAN;
  return r >= CONFIG.HADIR_PUSAT.pangkat || pi.internalStanding >= CONFIG.HADIR_PUSAT.kedudukan;
}

/** Data usul (pool atau daripada isu tempatan). */
export function defUsul(u) {
  if (u.isu) { const i = KW.cariIsu(u.isu); return { id: u.id, jenis: "lokaliti", aliran: "netral", asas: u.asas, tajuk: i.tajuk, isu: true }; }
  return cariUsul(u.id);
}

/** Pengubah enjin pada sokongan dewan (sebelum tindakan pemain). */
function modEnjin(s, u, d) {
  const E = enjin(s);
  if (E === "WARLORD_MACHINE") return d.aliran === "pimpinan" ? CONFIG.WARLORD.blok : d.aliran === "pembaharuan" ? CONFIG.WARLORD.pembaharuan : 0;
  if (E === "CADRE_MERITOCRACY" && u.slate && u.slate === s.partyInternal.slateTetap) return CONFIG.KADER.slate;
  return 0;
}
export function asasDewan(s, u) { const d = defUsul(u); return u.asas + modEnjin(s, u, d); }
export function labelPenentang(asas) { return asas < 45 ? "kuat" : asas < 55 ? "sederhana" : "lemah"; }

/** Sokongan dewan dijangka termasuk pilihan pemain. */
export function sokongan(s, u, pilihan = u.pilihan) {
  const ms = s.mesyuarat.aktif, pg = CONFIG.PENGARUH * CONFIG.SKALA[ms.peringkat] * (s.partyInternal.internalStanding / 100) + s.player.reputation / 25;
  let x = asasDewan(s, u);
  if (pilihan) {
    const arah = pilihan.pendirian === "sokong" ? 1 : pilihan.pendirian === "bantah" ? -1 : 0;
    if (pilihan.peranan === "pembawa") x += pg;
    else if (pilihan.peranan === "pembahas") x += arah * pg * CONFIG.BAHAS;
    else x += arah;
  }
  return x;
}
const phi = (z) => 1 / (1 + Math.exp(-1.702 * z));
export function peluangLulus(s, u, pilihan) { return phi((sokongan(s, u, pilihan) - 50) / CONFIG.SISIHAN); }

/** Buka mesyuarat pada bulan berjadual. */
export function buka(s) {
  const p = peringkatBulan(s.meta.monthIdx); if (!p) return;
  const M = s.mesyuarat, cfg = PARTIES[s.player.partyId], E = cfg.baseEngine;
  const v = { mesyuarat: namaMesyuarat(cfg.id, p) };
  if (!hadir(s, p)) { M.aktif = null; s.newsFeed.unshift({ k: "berita.ms_tidak_hadir", v, turn: s.meta.turn }); return; }
  const r = rngBenih(`ms|${cfg.id}|${s.meta.year}|${p}|${s.player.name}`), usul = [];
  const isu = p !== "pusat" && s.kawasan ? s.kawasan.isu.find(i => i.dibawa) : null;
  if (isu) usul.push({ id: `isu_${isu.kod}`, isu: isu.kod, asas: had(52 + s.kawasan.jentera / 10) });
  const segar = (u) => !(M.sejarah[u.id] && s.meta.year - M.sejarah[u.id] < CONFIG.ULANG_TAHUN);
  const khas = USUL.filter(u => u.p === p && u.enjin && u.enjin.includes(E) && segar(u));
  const umum = USUL.filter(u => u.p === p && !u.enjin && segar(u));
  const ambil = (a) => { if (!a.length) return; const u = a.splice(Math.floor(r() * a.length), 1)[0]; usul.push({ id: u.id, asas: u.asas }); };
  if (khas.length && usul.length < CONFIG.BIL_USUL) ambil(khas);
  while (usul.length < CONFIG.BIL_USUL && umum.length) ambil(umum);
  while (usul.length < CONFIG.BIL_USUL && khas.length) ambil(khas);
  if (E === "CADRE_MERITOCRACY") usul.forEach(u => { if (!u.isu && cariUsul(u.id).aliran !== "netral") u.slate = r() < 0.5 ? "A" : "B"; });
  usul.forEach(u => { u.pilihan = null; });
  M.aktif = { peringkat: p, tahun: s.meta.year, usul };
  s.newsFeed.unshift({ k: "berita.ms_buka", v, turn: s.meta.turn });
}

export function sebabPilih(s, idx, peranan) {
  const ms = s.mesyuarat.aktif; if (!ms || !ms.usul[idx]) return "sebab.tiada";
  if (ms.usul[idx].pilihan) return "sebab.sudah";
  if (peranan === "pembawa" && ms.usul.some(u => u.pilihan && u.pilihan.peranan === "pembawa")) return "sebab.satuBawa";
  if (s.player.ap < CONFIG.AP[peranan]) return "sebab.ap";
  return null;
}
/** Pilih peranan (muktamad). pendirian: sokong | bantah | kecuali (pembawa sentiasa sokong). */
export function pilih(s, idx, peranan, pendirian = "sokong") {
  if (!["pembawa", "pembahas", "undi"].includes(peranan) || sebabPilih(s, idx, peranan)) return false;
  if (peranan === "pembawa") pendirian = "sokong";
  if (peranan === "pembahas" && pendirian === "kecuali") return false;
  s.player.ap -= CONFIG.AP[peranan];
  s.mesyuarat.aktif.usul[idx].pilihan = { peranan, pendirian };
  return true;
}

/** Tutup mesyuarat (akhir bulan): undian & kesan. */
export function tutup(s, rng = Math.random) {
  const M = s.mesyuarat, ms = M.aktif; if (!ms) return;
  const p = s.player, pi = s.partyInternal, E = enjin(s), cfg = PARTIES[p.partyId], C = CONFIG;
  const hasil = [];
  for (const u of ms.usul) {
    const d = defUsul(u), pil = u.pilihan, sok = sokongan(s, u);
    let lulus = sok + normal(rng, 0, C.SISIHAN) >= 50, disekat = false;
    if (lulus && E === "ULAMAK_MOVEMENT" && d.tag === "bercanggah" && rng() < C.SYURA.sekat) { lulus = false; disekat = true; }
    let dk = 0, dr = 0;
    if (pil) {
      const sokong = pil.pendirian === "sokong", padan = (sokong && lulus) || (pil.pendirian === "bantah" && !lulus);
      if (pil.peranan === "pembawa") {
        const k = Math.max(C.KESUKARAN.min, Math.min(C.KESUKARAN.maks, 1 + (50 - asasDewan(s, u)) / C.KESUKARAN.bahagi));
        if (lulus) { dk += Math.round(C.PEMBAWA.lulus * k); dr += C.PEMBAWA.rep; } else dk += C.PEMBAWA.ditolak;
      } else if (pil.peranan === "pembahas") {
        if (E === "WARLORD_MACHINE" && d.aliran === "pimpinan" && pil.pendirian === "bantah") { dk += C.WARLORD.bantahKedudukan; dr += C.WARLORD.bantahRep; }
        else dk += padan ? C.PEMBAHAS.padan : C.PEMBAHAS.tidak;
      } else {
        if (E === "WARLORD_MACHINE" && d.aliran === "pimpinan" && pil.pendirian === "bantah") dk += C.WARLORD.undiBantah;
        else if (padan) dk += C.UNDI.padan;
      }
      if (E === "CADRE_MERITOCRACY" && d.jenis === "dasar" && lulus && sokong) pi.primaryCurrency += C.KADER.dasar;
      if (E === "ULAMAK_MOVEMENT" && d.tag === "bercanggah" && pil.peranan === "pembawa") pi.secondaryCurrency = Math.max(0, pi.secondaryCurrency + C.SYURA.restu);
      if (E === "REGIONAL_KINGMAKER" && d.tag === "ma63" && lulus && sokong) pi.primaryCurrency += C.SERANTAU.ma63;
      if (E === "REGIONAL_KINGMAKER" && d.tag === "pecah" && sokong && pil.peranan !== "undi") dk += C.SERANTAU.pecah;
    }
    pi.internalStanding = had(pi.internalStanding + dk); p.reputation = had(p.reputation + dr);
    if (u.isu) KW.hasilUsul(s, u.isu, lulus); else M.sejarah[u.id] = ms.tahun;
    hasil.push({ id: u.id, isu: u.isu || null, lulus, disekat, peranan: pil ? pil.peranan : null, pendirian: pil ? pil.pendirian : null, dk, dr });
  }
  M.lalu = { peringkat: ms.peringkat, tahun: ms.tahun, hasil };
  M.aktif = null;
  const n = hasil.filter(h => h.lulus).length, jk = hasil.reduce((a, h) => a + h.dk, 0);
  s.newsFeed.unshift({ k: "berita.ms_tutup", v: { mesyuarat: namaMesyuarat(cfg.id, ms.peringkat), n, k: (jk >= 0 ? "+" : "−") + Math.abs(jk) }, turn: s.meta.turn });
}

export function keadaanBaharu() { return { aktif: null, lalu: null, sejarah: {} }; }
