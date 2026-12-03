// src/core/kerajaan.js — Fasa 5: lantikan kerajaan, kementerian, Dewan Rakyat / DUN, Perdana Menteri.
// ⚠️ Syarat lantikan, elaun jawatan, bulan sidang dan semua nilai meter ialah nilai permainan. Watak rekaan.
import { PARTIES } from "../data/parties.js";
import { namaJawatan, PARTI_UTAMA, SIDANG, DUN_KERUSI, KEMENTERIAN, BAJET_TAHUNAN, PILIHAN, ISU, RUU, SOALAN } from "../data/kerajaan.js";
import { CENDERUNG, JUMLAH, MAJORITI } from "../data/pru.js";
import { rngBenih, normal, namaNPC } from "./npc.js";
import { catat } from "./riwayat.js";
import { pecat } from "./kerjaya.js";

export const CONFIG = {
  ELAUN: { TM: 6000, MENTERI: 10000, TPM: 14000, PM: 20000, EXCO: 5000, MB: 9000 },
  ROMBAKAN: 18, GUGUR: 35, MENTERI_PERCAYA: 70, KEDUDUKAN_TM: 50, KEDUDUKAN_MENTERI: 70,
  LAWATAN: { ap: 2, prestasi: 2, kepercayaan: 2 },
  ISU_ABAI: { prestasi: -1, kepercayaan: -1 },
  INGKAR: { kepercayaan: -10, standing: -5, had: 3, gantung: -25 }, PONTENG: { kepercayaan: -2 },
  BENTANG: { ap: 2, lulus: { prestasi: 5, rep: 2, kepercayaan: 3 }, gagal: { prestasi: -3, kepercayaan: -5 } },
  LOBI: { myr: 10000, undi: 6 },
  SOALAN: {
    jawab: { data: { ap: 1, prestasi: 2, rep: 1 }, elak: { rep: -1 }, serang: { kepercayaan: 2, rep: -1 } },
    tanya: { tajam: { ap: 1, rep: 2, kepercayaanKerajaan: -2 }, lunak: { ap: 1, kepercayaanKerajaan: 2, rep: 1 } }
  },
  PM: { susut: 2, jatuhAmbang: 30, PENUHI: { ap: 2, kestabilan: 8, kelulusan: -1 }, ROMBAK: { ap: 2, kestabilan: 5, kelulusan: 1 }, BUBAR_SELEPAS: 36, GAGAL_RUU: -10, JATUH: { standing: -20 } }
};
const had = (x, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(x)));
const kunci = (y, m) => y * 12 + m;
const kini = (s) => kunci(s.meta.year, s.meta.monthIdx);
const berita = (s, k, v = {}) => s.newsFeed.unshift({ k, v, turn: s.meta.turn });
const gabPemain = (s) => PARTIES[s.player.partyId].coalition;
export const cariKem = (id) => KEMENTERIAN.find(k => k.id === id);
const FEDERAL = ["TM", "MENTERI", "TPM", "PM"];
export const federal = (j) => j && FEDERAL.includes(j.kod);

export function keadaanBaharu(partyId = "UMNO", nama = "x") {
  const r = rngBenih(`pm|awal|${nama}`);
  return { pm: { nama: namaNPC(r, { melayu: 1 }, 6), gab: "PH", pemain: false }, kerajaan: ["PH", "BN", "GPS", "GRS"], negeri: null,
    jawatan: null, kepercayaan: 50, prestasi: 50, bajet: BAJET_TAHUNAN, isu: null, lawatanBulan: null, rombakan: null,
    kestabilan: 60, ingkar: 0, pruTerakhir: kunci(2022, 10), rombakTahun: null, dewan: { aktif: null, lalu: null } };
}

/** Gabungan memerintah negeri kawasan pemain (anggaran daripada kecenderungan undi wilayah). */
export function penguasaNegeri(s) {
  const K = s.kawasan, W = CENDERUNG[K.wilayah], skor = {};
  for (const [kom, pc] of Object.entries(K.demografi)) for (const [g, v] of Object.entries(W[kom] || W.melayu)) skor[g] = (skor[g] || 0) + pc * v;
  return Object.keys(skor).sort((a, b) => skor[b] - skor[a])[0];
}

export function syaratPM(s, pmGab) {
  const p = s.player, cfg = PARTIES[p.partyId];
  return !!(p.wakil && p.wakil.jenis === "parlimen" && pmGab === cfg.coalition && PARTI_UTAMA[pmGab] === p.partyId && p.rankIdx === cfg.ranks.length - 1 && !p.adviser);
}

/** Lantikan selepas PRU atau semasa rombakan kabinet. */
export function lantik(s, rng = Math.random, sebab = "pru") {
  const k = s.kerajaan, p = s.player, pi = s.partyInternal, w = p.wakil, gab = gabPemain(s), lama = k.jawatan;
  if (sebab === "pru") {
    const N = s.pru.nasional; k.kerajaan = [...s.parliament.rulingCoalition]; k.negeri = penguasaNegeri(s); k.pruTerakhir = kini(s);
    if (N && N.pm !== k.pm.gab) k.pm = { nama: namaNPC(rngBenih(`pm|${N.bil}|${p.name}`), { melayu: 1 }, 6), gab: N.pm, pemain: false };
    if (N && syaratPM(s, N.pm)) k.pm = { nama: p.name, gab: N.pm, pemain: true };
    else if (k.pm.pemain) k.pm = { nama: namaNPC(rngBenih(`pm2|${kini(s)}`), { melayu: 1 }, 6), gab: N ? N.pm : k.pm.gab, pemain: false };
  }
  let baru = null;
  const bebas = s.kerjaya && s.kerjaya.bebas;
  const kp = sebab === "pru" ? had(50 + (p.reputation - 50) / 2 + (pi.internalStanding - 50) / 4) : k.kepercayaan;
  if (bebas) baru = null;
  else if (w && w.jenis === "parlimen" && k.kerajaan.includes(gab)) {
    if (k.pm.pemain) baru = { kod: "PM" };
    else if (sebab === "rombakan" && lama && kp < CONFIG.GUGUR) baru = null;
    else if (p.rankIdx >= 4 && rng() < 0.7) baru = { kod: "TPM" };
    else if (p.rankIdx >= 3 && (sebab === "pru" ? pi.internalStanding >= CONFIG.KEDUDUKAN_MENTERI : kp >= CONFIG.MENTERI_PERCAYA) && rng() < 0.8) baru = { kod: "MENTERI" };
    else if (sebab === "rombakan" && lama && federal(lama)) baru = lama;
    else if (pi.internalStanding >= CONFIG.KEDUDUKAN_TM && rng() < 0.75) baru = { kod: "TM" };
  } else if (w && w.jenis === "dun" && k.negeri === gab) {
    if (sebab === "rombakan" && lama && kp < CONFIG.GUGUR) baru = null;
    else if (p.rankIdx >= 2 && pi.internalStanding >= CONFIG.KEDUDUKAN_MENTERI && rng() < 0.6) baru = { kod: "MB" };
    else if (sebab === "rombakan" && lama) baru = lama;
    else if (pi.internalStanding >= CONFIG.KEDUDUKAN_TM && rng() < 0.8) baru = { kod: "EXCO" };
  }
  if (baru && ["TM", "MENTERI", "EXCO"].includes(baru.kod)) baru.kem = lama && lama.kem && sebab === "rombakan" ? lama.kem : KEMENTERIAN[Math.floor(rng() * KEMENTERIAN.length)].id;
  const berubah = JSON.stringify(baru) !== JSON.stringify(lama);
  k.jawatan = baru;
  if (baru && (sebab === "pru" || berubah)) { k.kepercayaan = kp; if (berubah) { k.prestasi = 50; k.bajet = BAJET_TAHUNAN; k.isu = null; } }
  if (baru && baru.kod === "PM" && berubah) k.kestabilan = 60;
  k.rombakan = (() => { const n = kini(s) + CONFIG.ROMBAKAN; return { y: Math.floor(n / 12), m: n % 12 }; })();
  if (baru && berubah) catat(s, "rw.jawatan", { j: namaJawatan(baru) });
  if (baru) berita(s, sebab === "pru" ? "berita.kj_lantik" : berubah ? "berita.kj_rombak_baru" : "berita.kj_kekal", { j: namaJawatan(baru) });
  else if (lama) berita(s, "berita.kj_gugur");
  else if (w && sebab === "pru") berita(s, "berita.kj_backbench");
}

// ---------- Kementerian ----------
export function bolehIsu(s, pil) {
  const k = s.kerajaan, e = PILIHAN[pil];
  if (!k.jawatan || !k.isu || k.isu.selesai || !e) return "sebab.tiada";
  if ((e.ap || 0) > s.player.ap) return "sebab.ap";
  if (e.bajet && k.bajet + e.bajet < 0) return "sebab.bajet";
  return null;
}
export function pilihIsu(s, pil) {
  if (bolehIsu(s, pil)) return false;
  const k = s.kerajaan, e = PILIHAN[pil], p = s.player, pa = s.parliament;
  p.ap -= e.ap || 0; k.bajet += e.bajet || 0; k.prestasi = had(k.prestasi + (e.prestasi || 0));
  pa.pmApproval = had(pa.pmApproval + (e.kelulusan || 0)); p.reputation = had(p.reputation + (e.rep || 0));
  if (e.secondary) s.partyInternal.secondaryCurrency += e.secondary;
  if (e.sprm) { p.sprmHeat = had(p.sprmHeat + e.sprm); s.meta.risikoBulanIni = true; }
  k.isu.selesai = pil; berita(s, `berita.kj_isu_${pil}`, { isu: ISU.find(i => i.kod === k.isu.kod).tajuk });
  return true;
}
export function bolehLawatan(s) {
  const k = s.kerajaan; if (!k.jawatan || k.jawatan.kod === "PM") return "sebab.tiada";
  if (k.lawatanBulan === kini(s)) return "sebab.sebulan";
  if (s.player.ap < CONFIG.LAWATAN.ap) return "sebab.ap";
  return null;
}
export function lawatan(s) {
  if (bolehLawatan(s)) return false;
  const k = s.kerajaan, L = CONFIG.LAWATAN; s.player.ap -= L.ap; k.prestasi = had(k.prestasi + L.prestasi); k.kepercayaan = had(k.kepercayaan + L.kepercayaan); k.lawatanBulan = kini(s);
  berita(s, "berita.kj_lawatan"); return true;
}

// ---------- Perdana Menteri ----------
export function bolehPM(s, id) {
  const k = s.kerajaan; if (!k.jawatan || k.jawatan.kod !== "PM") return "sebab.tiada";
  if (id === "ROMBAK" && k.rombakTahun === s.meta.year) return "sebab.setahun";
  if (id === "BUBAR") return kini(s) - k.pruTerakhir < CONFIG.PM.BUBAR_SELEPAS ? "sebab.bubar" : s.pru.fasa ? "sebab.tiada" : null;
  if ((CONFIG.PM[id].ap || 0) > s.player.ap) return "sebab.ap";
  return null;
}
export function tindakanPM(s, id) {
  if (!["PENUHI", "ROMBAK", "BUBAR"].includes(id) || bolehPM(s, id)) return false;
  const k = s.kerajaan, pa = s.parliament;
  if (id === "BUBAR") { const n = kini(s) + 1; s.pru.bubar = { y: Math.floor(n / 12), m: n % 12 }; berita(s, "berita.kj_bubar"); return true; }
  const e = CONFIG.PM[id]; s.player.ap -= e.ap; k.kestabilan = had(k.kestabilan + e.kestabilan); pa.pmApproval = had(pa.pmApproval + e.kelulusan);
  if (id === "ROMBAK") k.rombakTahun = s.meta.year;
  berita(s, `berita.kj_${id}`); return true;
}

// ---------- Dewan ----------
export const sidangBulan = (m) => SIDANG.indexOf(m);
function sebelahKerajaan(s) { const w = s.player.wakil; return w && !(s.kerjaya && s.kerjaya.bebas) && (w.jenis === "parlimen" ? s.kerajaan.kerajaan.includes(gabPemain(s)) : s.kerajaan.negeri === gabPemain(s)); }
function bolehJawab(s) { const j = s.kerajaan.jawatan, w = s.player.wakil; return !!(j && w && (w.jenis === "parlimen" ? federal(j) : ["EXCO", "MB"].includes(j.kod))); }
export function kerusiDewan(s) {
  const w = s.player.wakil; if (!w) return null;
  if (w.jenis === "parlimen") return { jumlah: JUMLAH, kerajaan: s.parliament.majoritySeats || MAJORITI };
  return { jumlah: DUN_KERUSI, kerajaan: Math.round(DUN_KERUSI * 0.62) };
}

function bukaDewan(s) {
  const i = sidangBulan(s.meta.monthIdx), w = s.player.wakil, D = s.kerajaan.dewan; if (i < 0 || !w) return;
  const r = rngBenih(`dewan|${s.meta.year}|${i}|${s.player.name}`), lalu = D.lalu ? D.lalu.ruu.map(x => x.id) : [];
  const ker = RUU.filter(x => x.kerajaan && !lalu.includes(x.id)), per = RUU.filter(x => !x.kerajaan && !lalu.includes(x.id));
  const ruu = [ker[Math.floor(r() * ker.length)], per[Math.floor(r() * per.length)]].map(x => ({ id: x.id, pilihan: null, bentang: false, lobi: false }));
  D.aktif = { sidang: i + 1, tahun: s.meta.year, badan: w.jenis, soalan: { idx: Math.floor(r() * SOALAN.length), peranan: bolehJawab(s) ? "jawab" : "tanya", pilihan: null }, ruu };
  berita(s, w.jenis === "parlimen" ? "berita.kj_dewan_buka" : "berita.kj_dun_buka", { n: i + 1 });
}
export const cariRUU = (id) => RUU.find(x => x.id === id);
/** Arahan whip bagi RUU. */
export function whip(s, ruu) { const kr = sebelahKerajaan(s); return cariRUU(ruu.id).kerajaan === kr ? "sokong" : "bantah"; }
export function jangkaUndi(s, ruu) {
  const kd = kerusiDewan(s), d = cariRUU(ruu.id); if (!kd) return null;
  const pembangkang = kd.jumlah - kd.kerajaan, lobi = ruu.lobi ? CONFIG.LOBI.undi : 0;
  const sokong = d.kerajaan ? kd.kerajaan - 3 + lobi : pembangkang + 4 + lobi;
  const perlu = Math.floor(kd.jumlah / 2) + 1;
  return { sokong, perlu, jumlah: kd.jumlah, peluang: 1 / (1 + Math.exp(-1.7 * (sokong - perlu + 0.5) / 3)) };
}
export function bolehSoalan(s, pil) {
  const a = s.kerajaan.dewan.aktif; if (!a || a.soalan.pilihan) return "sebab.tiada";
  const e = CONFIG.SOALAN[a.soalan.peranan][pil]; if (!e) return "sebab.tiada";
  if ((e.ap || 0) > s.player.ap) return "sebab.ap"; return null;
}
export function soalan(s, pil) { if (bolehSoalan(s, pil)) return false; const a = s.kerajaan.dewan.aktif; s.player.ap -= CONFIG.SOALAN[a.soalan.peranan][pil].ap || 0; a.soalan.pilihan = pil; return true; }
export function bolehBentang(s, i) {
  const a = s.kerajaan.dewan.aktif, r = a && a.ruu[i]; if (!r || r.bentang || r.pilihan || !cariRUU(r.id).kerajaan || !bolehJawab(s) || !sebelahKerajaan(s)) return "sebab.tiada";
  if (s.player.ap < CONFIG.BENTANG.ap) return "sebab.ap"; return null;
}
export function bentang(s, i) { if (bolehBentang(s, i)) return false; const r = s.kerajaan.dewan.aktif.ruu[i]; s.player.ap -= CONFIG.BENTANG.ap; r.bentang = true; r.pilihan = "sokong"; return true; }
export function bolehLobi(s, i) { const a = s.kerajaan.dewan.aktif, r = a && a.ruu[i]; if (!r || r.lobi) return "sebab.tiada"; if (s.player.personalFunds < CONFIG.LOBI.myr) return "sebab.myr"; return null; }
export function lobi(s, i) { if (bolehLobi(s, i)) return false; s.player.personalFunds -= CONFIG.LOBI.myr; s.kerajaan.dewan.aktif.ruu[i].lobi = true; return true; }
export function undi(s, i, pil) { const a = s.kerajaan.dewan.aktif, r = a && a.ruu[i]; if (!r || r.pilihan || !["sokong", "bantah", "tidak"].includes(pil)) return false; r.pilihan = pil; return true; }

export function tutupDewan(s, rng = Math.random) {
  const k = s.kerajaan, a = k.dewan.aktif; if (!a) return;
  const p = s.player, pi = s.partyInternal, pa = s.parliament, kr = sebelahKerajaan(s), C = CONFIG;
  const sq = a.soalan; if (sq.pilihan) {
    const e = C.SOALAN[sq.peranan][sq.pilihan];
    k.prestasi = had(k.prestasi + (e.prestasi || 0)); p.reputation = had(p.reputation + (e.rep || 0));
    k.kepercayaan = had(k.kepercayaan + (e.kepercayaan || 0) + (kr ? e.kepercayaanKerajaan || 0 : 0));
  }
  const hasil = a.ruu.map(r => {
    const j = jangkaUndi(s, r), d = cariRUU(r.id), sokong = j.sokong + Math.round(normal(rng, 0, 3)), lulus = sokong >= j.perlu;
    if (r.bentang) { const e = lulus ? C.BENTANG.lulus : C.BENTANG.gagal; k.prestasi = had(k.prestasi + e.prestasi); p.reputation = had(p.reputation + (e.rep || 0)); k.kepercayaan = had(k.kepercayaan + e.kepercayaan); }
    if (d.kerajaan && !lulus && k.jawatan && k.jawatan.kod === "PM") k.kestabilan = had(k.kestabilan + C.PM.GAGAL_RUU);
    const ingkar = r.pilihan && r.pilihan !== "tidak" && r.pilihan !== whip(s, r);
    if (ingkar) { if (kr) k.kepercayaan = had(k.kepercayaan + C.INGKAR.kepercayaan); pi.internalStanding = had(pi.internalStanding + C.INGKAR.standing); k.ingkar += 1; }
    else if ((!r.pilihan || r.pilihan === "tidak") && kr) k.kepercayaan = had(k.kepercayaan + C.PONTENG.kepercayaan);
    return { id: r.id, lulus, sokong, perlu: j.perlu, pilihan: r.pilihan || "tidak", ingkar };
  });
  if (k.ingkar >= C.INGKAR.had) { k.ingkar = 0; k.jawatan = null; berita(s, "berita.kj_gantung"); if (s.kerjaya) pecat(s); else pi.internalStanding = had(pi.internalStanding + C.INGKAR.gantung); }
  k.dewan.lalu = { sidang: a.sidang, tahun: a.tahun, badan: a.badan, soalan: sq.pilihan, ruu: hasil };
  k.dewan.aktif = null;
  berita(s, "berita.kj_dewan_tutup", { n: hasil.filter(h => h.lulus).length });
}

/** Tutup sidang pada akhir bulan (sebelum bulan bertukar). */
export function akhirBulan(s, rng) { tutupDewan(s, rng); }

/** Selepas bulan bertukar (selepas PRU diproses). */
export function bulan(s, rng = Math.random) {
  const k = s.kerajaan, p = s.player, pa = s.parliament;
  if (s.pru.nasional && s.pru.nasional.turn === s.meta.turn) lantik(s, rng, "pru");
  else if (k.rombakan && kini(s) === kunci(k.rombakan.y, k.rombakan.m) && !(k.jawatan && k.jawatan.kod === "PM")) lantik(s, rng, "rombakan");
  if (s.meta.monthIdx === 0) k.bajet = BAJET_TAHUNAN;
  if (k.jawatan) {
    if (k.isu && !k.isu.selesai) { k.prestasi = had(k.prestasi + CONFIG.ISU_ABAI.prestasi); k.kepercayaan = had(k.kepercayaan + CONFIG.ISU_ABAI.kepercayaan); }
    const kolam = ISU.filter(i => i.kem === (k.jawatan.kem || null) || i.kem === null), lalu = k.isu && k.isu.kod;
    const cal = kolam.filter(i => i.kod !== lalu); k.isu = { kod: cal[Math.floor(rng() * cal.length)].kod, selesai: null };
    k.kepercayaan = had(k.kepercayaan + (k.prestasi >= 60 ? 1 : k.prestasi < 40 ? -1 : 0));
    p.reputation = had(p.reputation + (k.prestasi >= 70 ? 1 : k.prestasi < 30 ? -1 : 0));
  } else k.isu = null;
  if (k.jawatan && k.jawatan.kod === "PM") {
    k.kestabilan = had(k.kestabilan - CONFIG.PM.susut);
    pa.pmApproval = had(pa.pmApproval + Math.round((55 - pa.pmApproval) / 10 + normal(rng, 0, 1)));
    if (k.kestabilan < CONFIG.PM.jatuhAmbang && rng() < (CONFIG.PM.jatuhAmbang - k.kestabilan) / 50) {
      k.jawatan = null; k.pm = { nama: namaNPC(rngBenih(`pm|jatuh|${kini(s)}`), { melayu: 1 }, 6), gab: k.pm.gab, pemain: false };
      s.partyInternal.internalStanding = had(s.partyInternal.internalStanding + CONFIG.PM.JATUH.standing); berita(s, "berita.kj_jatuh");
    }
  }
  bukaDewan(s);
}

export function elaunJawatan(s) { const j = s.kerajaan && s.kerajaan.jawatan; return j ? CONFIG.ELAUN[j.kod] : 0; }
export { KEMENTERIAN, ISU, RUU, SOALAN, PILIHAN, namaJawatan };
