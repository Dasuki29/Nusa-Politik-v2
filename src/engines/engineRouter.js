// src/engines/engineRouter.js — pilih enjin ikut parti & laksana tindakan deklaratif.
import { PARTIES } from "../data/parties.js";
import { store } from "../core/store.js";
import * as warlordEngine from "./warlordEngine.js";
import * as cadreEngine from "./cadreEngine.js";
import * as syuraEngine from "./syuraEngine.js";
import * as kingmakerEngine from "./kingmakerEngine.js";

const ENGINE_MAP = {
  WARLORD_MACHINE: warlordEngine,
  CADRE_MERITOCRACY: cadreEngine,
  ULAMAK_MOVEMENT: syuraEngine,
  REGIONAL_KINGMAKER: kingmakerEngine
};

export function engineFor(partyId) { return ENGINE_MAP[PARTIES[partyId].baseEngine]; }
export function getActiveEngine() { return engineFor(store.getState().player.partyId); }

/** Kos sebenar (selepas diskaun parti, contoh Unit Amal PAS). */
export function kosSebenar(act, partyConfig) {
  const c = { ...act.cost };
  if (c.discount && c.myr) c.myr = Math.round(c.myr * (partyConfig.modifiers[c.discount] || 1));
  delete c.discount;
  return c;
}

/** Senarai tindakan yang dipaparkan: tindakan dilarang perlembagaan tidak dipaparkan sebagai kad. */
export function senaraiTindakan(state) {
  const cfg = PARTIES[state.player.partyId], top = cfg.ranks.length - 1;
  if (state.kerjaya && state.kerjaya.bebas) return [];
  return getActiveEngine().ACTIONS.filter(a => !cfg.lockedActions.includes(a.id)).map(a => {
    const kos = kosSebenar(a, cfg), p = state.player, pi = state.partyInternal;
    let sebab = null;
    if (a.cond === "nearTop" && p.rankIdx < top - 1) sebab = "sebab.nearTop";
    else if ((kos.ap || 0) > p.ap) sebab = "sebab.ap";
    else if ((kos.myr || 0) > p.personalFunds) sebab = "sebab.myr";
    else if ((kos.primary || 0) > pi.primaryCurrency) sebab = "sebab.primary";
    else if ((kos.secondary || 0) > pi.secondaryCurrency) sebab = "sebab.secondary";
    else if (a.flag === "noContest" && state.partyInternal.noContest === state.election.year) sebab = "sebab.sudah";
    return { ...a, kos, sebab };
  });
}

export function executePartyAction(actionId) {
  const state = store.getState();
  const cfg = PARTIES[state.player.partyId];
  if (cfg.lockedActions.includes(actionId)) return { ok: false, reason: "CONSTITUTIONAL_LOCK" };
  const act = senaraiTindakan(state).find(a => a.id === actionId);
  if (!act || act.sebab) return { ok: false, reason: act ? act.sebab : "UNKNOWN" };

  store.update(s => {
    const p = s.player, pi = s.partyInternal, k = act.kos, e = act.effect;
    p.ap -= k.ap || 0; p.personalFunds -= k.myr || 0;
    pi.primaryCurrency -= k.primary || 0; pi.secondaryCurrency -= k.secondary || 0;
    pi.primaryCurrency += e.primary || 0; pi.secondaryCurrency += e.secondary || 0;
    pi.internalStanding = Math.min(100, Math.max(0, pi.internalStanding + (e.standing || 0)));
    p.reputation = Math.min(100, Math.max(0, p.reputation + (e.rep || 0)));
    if (e.sprm) { p.sprmHeat = Math.min(100, p.sprmHeat + e.sprm); s.meta.risikoBulanIni = true; }
    if (act.flag === "noContest") pi.noContest = s.election.year;
    s.newsFeed.unshift({ k: `berita.${act.id}`, v: { parti: cfg.shortName, mw1: cfg.primaryCurrencyLabel, mw2: cfg.secondaryCurrencyLabel }, turn: s.meta.turn });
  });
  return { ok: true };
}

// ---------- Fasa 2: Kempen Pemilihan ----------
import * as EL from "../core/election.js";

/** Tindakan kempen enjin semasa (kosong di luar tetingkap / jika tidak bertanding). */
export function senaraiKempen(state) {
  const cfg = PARTIES[state.player.partyId];
  if (!EL.bolehKempen(state)) return [];
  return (getActiveEngine().KEMPEN || []).map(a => {
    const kos = kosSebenar(a, cfg), p = state.player, pi = state.partyInternal;
    let sebab = null;
    if (a.effect.slate && !(state.election.slate && state.election.slate.pilih)) sebab = "sebab.slate";
    else if ((kos.ap || 0) > p.ap) sebab = "sebab.ap";
    else if ((kos.myr || 0) > p.personalFunds) sebab = "sebab.myr";
    else if ((kos.primary || 0) > pi.primaryCurrency) sebab = "sebab.primary";
    else if ((kos.secondary || 0) > pi.secondaryCurrency) sebab = "sebab.secondary";
    return { ...a, kos, sebab };
  });
}

export function executeKempen(id) {
  const state = store.getState(), cfg = PARTIES[state.player.partyId];
  const act = senaraiKempen(state).find(a => a.id === id);
  if (!act || act.sebab) return { ok: false, reason: act ? act.sebab : "UNKNOWN" };
  store.update(s => {
    const p = s.player, pi = s.partyInternal, k = act.kos, e = act.effect, el = s.election;
    p.ap -= k.ap || 0; p.personalFunds -= k.myr || 0; pi.primaryCurrency -= k.primary || 0; pi.secondaryCurrency -= k.secondary || 0;
    pi.secondaryCurrency += e.secondary || 0;
    p.reputation = Math.min(100, Math.max(0, p.reputation + (e.rep || 0)));
    el.kempen = (el.kempen || 0) + (e.kempen || 0);
    if (e.cenderung) el.cenderung = Math.min(100, (el.cenderung || 0) + e.cenderung);
    if (e.slate) el.slate.kuasa[el.slate.pilih] = Math.min(80, el.slate.kuasa[el.slate.pilih] + e.slate);
    if (e.sprm) { p.sprmHeat = Math.min(100, p.sprmHeat + e.sprm); s.meta.risikoBulanIni = true; }
    s.newsFeed.unshift({ k: `berita.${act.id}`, v: { parti: cfg.shortName }, turn: s.meta.turn });
  });
  return { ok: true };
}

/** Kader: sertai slate A atau B (sekali sahaja setiap kitaran). */
export function pilihSlate(v) {
  const s0 = store.getState();
  if (!s0.election.slate || s0.election.slate.pilih || !["A", "B"].includes(v) || !EL.bolehKempen(s0)) return false;
  store.update(s => { s.election.slate.pilih = v; s.partyInternal.slateTetap = v; s.newsFeed.unshift({ k: "berita.slate", v: { slate: v }, turn: s.meta.turn }); });
  return true;
}
