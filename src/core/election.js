// src/core/election.js — Pemilihan Parti setiap 3 tahun (Fasa 2: pertandingan sebenar, lihat contest.js).
// Pangkat naik hanya melalui pemilihan; penggal dikira setiap kemenangan di pangkat tertinggi.
import { PARTIES } from "../data/parties.js";
import * as CT from "./contest.js";
import { namaNPC, rngBenih } from "./npc.js";
import { catat } from "./riwayat.js";

export const CONFIG = {
  KITARAN: 3, BULAN: 4, TETINGKAP: 6,               // Mei; pendaftaran dibuka 6 bulan sebelum
  AMBANG: [0, 55, 70, 80, 90, 95],                   // Kedudukan minimum untuk bertanding pangkat ke-n
  KEDUDUKAN_MENANG: 40, KEDUDUKAN_KALAH: -15, KEDUDUKAN_PERTAHAN: 60
};
const had = (x, a, b) => Math.max(a, Math.min(b, x));

export function bulanLagi(s) { return (s.election.year - s.meta.year) * 12 + (s.election.month - s.meta.monthIdx); }
export function tetingkapDibuka(s) { const n = bulanLagi(s); return n > 0 && n <= CONFIG.TETINGKAP; }

/** Status pemain untuk pemilihan akan datang. Fasa 2: peluang dianggar daripada pertandingan sebenar (CT.anggar). */
export function status(s) {
  const cfg = PARTIES[s.player.partyId], top = cfg.ranks.length - 1, p = s.player, pi = s.partyInternal;
  if (p.adviser) return { jenis: "penasihat" };
  if (s.kerjaya && s.kerjaya.bebas) return { jenis: "bebas" };
  const benih = `${s.meta.turn}|${s.election.year}`;
  const nilai = (sasaran, pertahan) => {
    if (CT.guna_konsensus(s, sasaran) && CT.konsensus(s) >= CT.ambangKonsensus(sasaran)) return { peluang: 1, julat: [1, 1], konsensus: true };
    const pt = CT.bina(s, sasaran, pertahan); return { ...CT.anggar(pt, benih), pertandingan: pt };
  };
  if (p.rankIdx === top) {
    if (cfg.termLimit && p.termsServed >= cfg.termLimit) return { jenis: "had_penggal" };
    if (pi.noContest === s.election.year) return { jenis: "pertahan", sasaran: top, peluang: 1, julat: [1, 1], tiadaLawan: true };
    return { jenis: "pertahan", sasaran: top, ...nilai(top, true) };
  }
  const sasaran = p.rankIdx + 1, ambang = CONFIG.AMBANG[sasaran];
  if (pi.internalStanding < ambang && !s.election.daftar) return { jenis: "belum", sasaran, ambang };
  if (cfg.baseEngine === "ULAMAK_MOVEMENT" && pi.secondaryCurrency < CT.restuMin(sasaran)) return { jenis: "tapisan", sasaran, ambang, restu: CT.restuMin(sasaran) };
  return { jenis: "layak", sasaran, ambang, ...nilai(sasaran, false) };
}

/** Adakah pemain sedang bertanding pada pemilihan akan datang (tanpa anggaran)? */
export function bertanding(s) {
  const cfg = PARTIES[s.player.partyId], top = cfg.ranks.length - 1, p = s.player;
  if (p.adviser || (s.kerjaya && s.kerjaya.bebas)) return false;
  if (p.rankIdx === top) return !(cfg.termLimit && p.termsServed >= cfg.termLimit) && s.partyInternal.noContest !== s.election.year;
  return !!s.election.daftar;
}
/** Kempen Pemilihan dibuka dalam tetingkap 6 bulan bagi pemain yang bertanding. */
export function bolehKempen(s) { return tetingkapDibuka(s) && bertanding(s); }

export function labelPeluang(x) { return x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar"; }

export function daftar(s) {
  const st = status(s);
  if (st.jenis !== "layak" || !tetingkapDibuka(s) || s.election.daftar) return false;
  s.election.daftar = true; CT.sedia(s, st.sasaran, false);
  s.newsFeed.unshift({ k: "berita.daftar", v: { jawatan: PARTIES[s.player.partyId].ranks[st.sasaran] }, turn: s.meta.turn });
  return true;
}

/** Rekod jadual undi ringkas (8 teratas + pemain). */
function rekod(s, st, r, extra = {}) {
  const atas = r ? r.jadual.slice(0, 8) : [];
  if (r && !atas.includes(r.pemain)) atas.push(r.pemain);
  s.keputusan = { tahun: s.meta.year, jawatan: st.sasaran, kerusi: r ? st.pertandingan.kerusi : 1, pemilih: r ? st.pertandingan.pemilih : 0, calon: atas, bilCalon: r ? r.jadual.length : 1, ...extra };
}

/** Kemas kini barisan pimpinan NPC selepas pemilihan. */
function kemasPimpinan(s, cfg, menangJawatan, rng, tetap = false) {
  const P = s.pimpinan || (s.pimpinan = CT.pimpinanBaharu(cfg.id)), top = cfg.ranks.length - 1, nm = s.player.name;
  const baru = (pangkat) => namaNPC(rngBenih(`pimpinan|${cfg.id}|${s.meta.year}|${pangkat}|${rng()}`), cfg.komuniti, pangkat);
  if (menangJawatan === top) { if (P.timbalan === nm) P.timbalan = baru(5); P.presiden = nm; }
  else if (menangJawatan === top - 1) P.timbalan = nm;
  else if (!tetap) {
    if (P.presiden !== nm && rng() < 0.25) { P.presiden = P.timbalan !== nm ? P.timbalan : baru(6); if (P.timbalan !== nm) P.timbalan = baru(5); }
    else if (P.timbalan !== nm && rng() < 0.25) P.timbalan = baru(5);
  }
}

/** Dipanggil apabila bulan bertukar; menyelesaikan pemilihan pada bulan pemilihan. */
export function proses(s, rng = Math.random) {
  if (s.meta.year !== s.election.year || s.meta.monthIdx !== s.election.month) return;
  const cfg = PARTIES[s.player.partyId], top = cfg.ranks.length - 1, p = s.player, pi = s.partyInternal, st = status(s);
  const berita = (k, v = {}) => s.newsFeed.unshift({ k, v: { parti: cfg.shortName, ...v }, turn: s.meta.turn });
  let menangJawatan = null;
  /** Jalankan pengundian; pulang true jika menang. */
  const lawan = () => {
    if (st.tiadaLawan || st.konsensus) { rekod(s, st, null, { menang: true, konsensus: !!st.konsensus, tiadaLawan: !!st.tiadaLawan }); return true; }
    const r = CT.undi(st.pertandingan, rng); rekod(s, st, r, { menang: r.pemain.menang });
    if (CT.guna_konsensus(s, st.sasaran)) { pi.internalStanding = had(pi.internalStanding + CT.CONFIG.PECAH, 0, 100); berita("berita.pecah", { n: -CT.CONFIG.PECAH }); }
    berita("berita.undi", { undi: r.pemain.undi, pemilih: st.pertandingan.pemilih, kedudukan: r.jadual.indexOf(r.pemain) + 1, kerusi: st.pertandingan.kerusi });
    return r.pemain.menang;
  };
  if (st.jenis === "had_penggal") {
    p.adviser = true; catat(s, "rw.penasihat");
    berita("berita.had_penggal", { n: cfg.termLimit, jawatan: cfg.ranks[top] });
    if (s.pimpinan) { s.pimpinan.presiden = s.pimpinan.timbalan; s.pimpinan.timbalan = namaNPC(rngBenih(`ganti|${s.meta.year}`), cfg.komuniti, 5); }
  } else if (st.jenis === "pertahan") {
    if (lawan()) { p.termsServed += 1; pi.internalStanding = CONFIG.KEDUDUKAN_PERTAHAN; menangJawatan = top; berita(st.tiadaLawan ? "berita.tiada_lawan" : st.konsensus ? "berita.konsensus" : "berita.pertahan_menang", { jawatan: cfg.ranks[top], penggal: p.termsServed }); catat(s, "rw.pertahan", { jawatan: cfg.ranks[top], penggal: p.termsServed }); }
    else {
      p.rankIdx = 3; pi.internalStanding = 30; berita("berita.pertahan_kalah", { jawatan: cfg.ranks[top], baru: cfg.ranks[3] }); catat(s, "rw.pertahan_kalah", { jawatan: cfg.ranks[top] });   // ⚠️ kalah: kekal ahli majlis pusat
      if (s.pimpinan && s.keputusan) s.pimpinan.presiden = s.keputusan.calon[0].nama;
    }
  } else if (s.election.daftar && st.jenis === "tapisan") {
    berita("berita.tapisan_gagal", { jawatan: cfg.ranks[st.sasaran], n: st.restu });
  } else if (s.election.daftar) {
    const j = cfg.ranks[st.sasaran];
    if (lawan()) {
      p.rankIdx = st.sasaran; pi.internalStanding = CONFIG.KEDUDUKAN_MENANG; menangJawatan = st.sasaran;
      if (st.sasaran === top) p.termsServed = 1;
      berita(st.konsensus ? "berita.konsensus_naik" : "berita.menang", { jawatan: j }); catat(s, "rw.pangkat", { jawatan: j });
    } else {
      pi.internalStanding = had(pi.internalStanding + CONFIG.KEDUDUKAN_KALAH, 0, 100); berita("berita.kalah", { jawatan: j });
      if (st.sasaran >= 4 && s.pimpinan && s.keputusan) s.pimpinan[st.sasaran === top ? "presiden" : "timbalan"] = s.keputusan.calon[0].nama;
    }
  } else {
    berita("berita.tidak_bertanding");
  }
  kemasPimpinan(s, cfg, menangJawatan, rng, st.sasaran >= 4 && (st.jenis === "pertahan" || s.election.daftar));
  s.election.year += CONFIG.KITARAN; s.election.daftar = false; pi.noContest = null; CT.kosongkan(s.election);
}
