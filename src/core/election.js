// src/core/election.js — Pemilihan Parti setiap 3 tahun (Fasa 1).
// Pangkat naik hanya melalui pemilihan; penggal dikira setiap kemenangan di pangkat tertinggi.
import { PARTIES } from "../data/parties.js";

export const CONFIG = {
  KITARAN: 3, BULAN: 4, TETINGKAP: 6,               // Mei; pendaftaran dibuka 6 bulan sebelum
  AMBANG: [0, 55, 70, 80, 90, 95],                   // Kedudukan minimum untuk bertanding pangkat ke-n
  KEDUDUKAN_MENANG: 40, KEDUDUKAN_KALAH: -15, KEDUDUKAN_PERTAHAN: 60
};
const had = (x, a, b) => Math.max(a, Math.min(b, x));

export function bulanLagi(s) { return (s.election.year - s.meta.year) * 12 + (s.election.month - s.meta.monthIdx); }
export function tetingkapDibuka(s) { const n = bulanLagi(s); return n > 0 && n <= CONFIG.TETINGKAP; }

/** Status pemain untuk pemilihan akan datang. */
export function status(s) {
  const cfg = PARTIES[s.player.partyId], top = cfg.ranks.length - 1, p = s.player, pi = s.partyInternal;
  if (p.adviser) return { jenis: "penasihat" };
  if (p.rankIdx === top) {
    if (cfg.termLimit && p.termsServed >= cfg.termLimit) return { jenis: "had_penggal" };
    const peluang = pi.noContest === s.election.year ? 1 : had(0.55 + (pi.internalStanding - 60) / 80 + (p.reputation - 50) / 150, 0.1, 0.95);
    return { jenis: "pertahan", sasaran: top, peluang, tiadaLawan: peluang === 1 };
  }
  const sasaran = p.rankIdx + 1, ambang = CONFIG.AMBANG[sasaran];
  const layak = pi.internalStanding >= ambang;
  const peluang = had(0.45 + (pi.internalStanding - ambang) / 60 + (p.reputation - 50) / 150 - sasaran * 0.03, 0.08, 0.92);
  return { jenis: layak ? "layak" : "belum", sasaran, ambang, peluang };
}

export function labelPeluang(x) { return x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar"; }

export function daftar(s) {
  const st = status(s);
  if (st.jenis !== "layak" || !tetingkapDibuka(s) || s.election.daftar) return false;
  s.election.daftar = true;
  s.newsFeed.unshift({ k: "berita.daftar", v: { jawatan: PARTIES[s.player.partyId].ranks[st.sasaran] }, turn: s.meta.turn });
  return true;
}

/** Dipanggil apabila bulan bertukar; menyelesaikan pemilihan pada bulan pemilihan. */
export function proses(s, rng = Math.random) {
  if (s.meta.year !== s.election.year || s.meta.monthIdx !== s.election.month) return;
  const cfg = PARTIES[s.player.partyId], top = cfg.ranks.length - 1, p = s.player, pi = s.partyInternal, st = status(s);
  const berita = (k, v = {}) => s.newsFeed.unshift({ k, v: { parti: cfg.shortName, ...v }, turn: s.meta.turn });
  if (st.jenis === "had_penggal") {
    p.adviser = true;
    berita("berita.had_penggal", { n: cfg.termLimit, jawatan: cfg.ranks[top] });
  } else if (st.jenis === "pertahan") {
    if (rng() < st.peluang) { p.termsServed += 1; pi.internalStanding = CONFIG.KEDUDUKAN_PERTAHAN; berita(st.tiadaLawan ? "berita.tiada_lawan" : "berita.pertahan_menang", { jawatan: cfg.ranks[top], penggal: p.termsServed }); }
    else { p.rankIdx = 3; pi.internalStanding = 30; berita("berita.pertahan_kalah", { jawatan: cfg.ranks[top], baru: cfg.ranks[3] }); }   // ⚠️ kalah: kekal ahli majlis pusat
  } else if (s.election.daftar) {
    const j = cfg.ranks[st.sasaran];
    if (rng() < st.peluang) {
      p.rankIdx = st.sasaran; pi.internalStanding = CONFIG.KEDUDUKAN_MENANG;
      if (st.sasaran === top) p.termsServed = 1;
      berita("berita.menang", { jawatan: j });
    } else { pi.internalStanding = had(pi.internalStanding + CONFIG.KEDUDUKAN_KALAH, 0, 100); berita("berita.kalah", { jawatan: j }); }
  } else {
    berita("berita.tidak_bertanding");
  }
  s.election.year += CONFIG.KITARAN; s.election.daftar = false; pi.noContest = null;
}
