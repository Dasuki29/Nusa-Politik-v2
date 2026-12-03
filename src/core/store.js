// src/core/store.js — stor keadaan reaktif + simpanan automatik (Fasa 1).
import { PARTIES } from "../data/parties.js";
import { pimpinanBaharu } from "./contest.js";
import { kawasanBaharu } from "./kawasan.js";
import { keadaanBaharu as msBaharu } from "./mesyuarat.js";
import { keadaanBaharu as pruBaharu } from "./pru.js";
import { keadaanBaharu as kjBaharu } from "./kerajaan.js";
import { keadaanBaharu as krBaharu } from "./kerjaya.js";

export const VERSI = "2.6.0";
const KUNCI = "nusa2_simpan";

export function keadaanBaharu(partyId = "UMNO", name = "Ahmad Razak") {
  return {
    meta: { version: VERSI, turn: 1, monthIdx: 0, year: 2026, risikoBulanIni: false },
    player: { name, partyId, rankIdx: 0, termsServed: 0, adviser: false, wakil: null, personalFunds: 60000, reputation: 45, sprmHeat: 5, ap: 6, apMax: 6 },
    partyInternal: { primaryCurrency: 25, secondaryCurrency: 30, internalStanding: 15, noContest: null },
    election: { year: 2028, month: 4, daftar: false },
    parliament: { rulingCoalition: ["PH", "BN", "GPS", "GRS"], oppositionCoalition: ["PN"], pmApproval: 62, majoritySeats: 147, nextElectionTurns: 48 },
    pimpinan: pimpinanBaharu(partyId, name), keputusan: null,
    kawasan: kawasanBaharu(partyId, name), mesyuarat: msBaharu(), pru: pruBaharu(partyId, name), kerajaan: kjBaharu(partyId, name), kerjaya: krBaharu(partyId, name),
    riwayat: [{ y: 2026, m: 0, pt: partyId, k: "rw.mula", v: { jawatan: PARTIES[partyId].ranks[0] } }],
    newsFeed: [{ k: "berita.mula", v: { parti: PARTIES[partyId].shortName }, turn: 1 }]
  };
}

/** Migrasi simpanan lama (2.1.x / 2.2.x): isi medan Fasa 2–6. */
function migrasi(x) {
  if (!x.pimpinan) x.pimpinan = pimpinanBaharu(x.player.partyId, x.player.name);
  if (!("keputusan" in x)) x.keputusan = null;
  if (!x.kawasan) x.kawasan = kawasanBaharu(x.player.partyId, x.player.name);
  if (!x.mesyuarat) x.mesyuarat = msBaharu();
  if (!x.pru) x.pru = pruBaharu(x.player.partyId, x.player.name);
  if (!("wakil" in x.player)) x.player.wakil = null;
  if (!x.kerajaan) x.kerajaan = kjBaharu(x.player.partyId, x.player.name);
  if (!x.kerjaya) x.kerjaya = krBaharu(x.player.partyId, x.player.name);
  if (!x.riwayat) x.riwayat = [{ y: x.meta.year, m: x.meta.monthIdx, pt: x.player.partyId, k: "rw.migrasi", v: {} }];
  x.meta.version = VERSI;
  return x;
}

function sah(x) {
  return x && x.meta && x.player && PARTIES[x.player.partyId] && x.partyInternal && x.election && Array.isArray(x.newsFeed);
}

class GameStore {
  constructor() {
    this.listeners = new Set();
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KUNCI) || "null"); } catch (_) { s = null; }
    this.state = sah(s) ? migrasi(s) : keadaanBaharu();
    this.simpan();
  }
  getState() { return this.state; }
  update(fn) { fn(this.state); this.state.newsFeed = this.state.newsFeed.slice(0, 60); this.simpan(); this.notify(); }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  notify() { for (const l of this.listeners) l(this.state); }
  simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(this.state)); return true; } catch (_) { return false; } }
  /** Eksport sebagai teks JSON (untuk fail muat turun). */
  eksport() { return JSON.stringify(this.state, null, 1); }
  /** Import daripada teks JSON; pulang true jika sah. */
  importJSON(teks) {
    let s; try { s = JSON.parse(teks); } catch (_) { return false; }
    if (!sah(s)) return false;
    this.state = migrasi(s); this.simpan(); this.notify(); return true;
  }
  baharu(partyId, name) { this.state = keadaanBaharu(partyId, name); this.simpan(); this.notify(); }
}

export const store = new GameStore();
