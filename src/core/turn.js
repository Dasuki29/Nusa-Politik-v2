// src/core/turn.js — bulan seterusnya: AP, elaun, mata wang diisi semula, SPRM, Pemilihan Parti.
import { PARTIES } from "../data/parties.js";
import { engineFor } from "../engines/engineRouter.js";
import * as EL from "./election.js";
import * as CT from "./contest.js";
import * as MS from "./mesyuarat.js";
import * as KW from "./kawasan.js";
import * as PRU from "./pru.js";
import * as KJ from "./kerajaan.js";
import * as KR from "./kerjaya.js";

export const CONFIG = {
  ELAUN: 12000,
  SPRM: { SIASAT: 60, TAHAN: 90, BAHAGI: 50, SUSUT: 2, SIASAT_KESAN: { standing: -10, rep: -5, heat: -10 }, TAHAN_KESAN: { standing: -30, rep: -15, heatSelepas: 50 } }
};
const had = (x, a, b) => Math.max(a, Math.min(b, x));

/** Risiko siasatan sebulan pada tahap panas h (0 di bawah ambang). */
export function risikoSiasatan(h) { const S = CONFIG.SPRM; return h >= S.TAHAN ? 1 : h >= S.SIASAT ? (h - S.SIASAT) / S.BAHAGI : 0; }

export function bulanSeterusnya(s, rng = Math.random) {
  if (s.kerjaya && s.kerjaya.tamat) return;   // kerjaya tamat: permainan beku (Rumusan Kerjaya)
  const p = s.player, pi = s.partyInternal, cfg = PARTIES[p.partyId], S = CONFIG.SPRM;
  KR.akhirBulan(s, rng);
  const berita = (k, v = {}) => s.newsFeed.unshift({ k, v: { parti: cfg.shortName, ...v }, turn: s.meta.turn });
  // SPRM (dinilai atas bulan yang baru tamat)
  if (p.sprmHeat >= S.TAHAN) {
    pi.internalStanding = had(pi.internalStanding + S.TAHAN_KESAN.standing, 0, 100); p.reputation = had(p.reputation + S.TAHAN_KESAN.rep, 0, 100); p.sprmHeat = S.TAHAN_KESAN.heatSelepas;
    berita("berita.sprm_tahan"); KR.ditahan(s);
  } else if (p.sprmHeat >= S.SIASAT && rng() < risikoSiasatan(p.sprmHeat)) {
    const k = S.SIASAT_KESAN;
    pi.internalStanding = had(pi.internalStanding + k.standing, 0, 100); p.reputation = had(p.reputation + k.rep, 0, 100); p.sprmHeat = had(p.sprmHeat + k.heat, 0, 100);
    berita("berita.sprm_siasat"); KR.disiasat(s);
  } else if (!s.meta.risikoBulanIni) {
    p.sprmHeat = had(p.sprmHeat - S.SUSUT, 0, 100);
  }
  s.meta.risikoBulanIni = false;
  MS.tutup(s, rng);   // mesyuarat bulan yang baru tamat
  KJ.akhirBulan(s, rng);   // sidang Dewan bulan yang baru tamat
  // masa
  s.meta.turn += 1; s.meta.monthIdx += 1;
  if (s.meta.monthIdx > 11) { s.meta.monthIdx = 0; s.meta.year += 1; }
  // sumber
  const elaun = CONFIG.ELAUN + PRU.elaunWakil(s) + KJ.elaunJawatan(s);
  p.ap = p.apMax; p.personalFunds += elaun;
  const R = engineFor(p.partyId).REFILL; pi.primaryCurrency += R.primary; pi.secondaryCurrency += R.secondary;
  berita("berita.bulan", { elaun, mi: s.meta.monthIdx, y: s.meta.year });
  KW.bulan(s, rng);
  PRU.bulan(s, rng);
  KJ.bulan(s, rng);
  KR.bulan(s, rng);
  if (EL.bolehKempen(s) && s.player.rankIdx === cfg.ranks.length - 1) CT.sedia(s, s.player.rankIdx, true);   // mempertahankan: kempen dibuka automatik
  EL.proses(s, rng);
  MS.buka(s);
}
