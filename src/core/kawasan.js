// src/core/kawasan.js — Fasa 3: kerusi rumah, Sokongan Kawasan, Jentera, Isu Tempatan, Aktiviti, kelayakan calon PRU.
import { WILAYAH, NAMA_KERUSI, DEMOGRAFI, JENIS_PARTI, PENGUNDI, ISU, AKTIVITI } from "../data/kawasan.js";
import { rngBenih } from "./npc.js";

export const CONFIG = {
  SOKONGAN_AWAL: 40, JENTERA_AWAL: 30, SUSUT: 1,
  ISU_SETIAP: 2, ISU_MAKS: 3, LUPUT: 3,
  SELESAI: { sokongan: 4, rep: 1, ap: 1 }, ABAI: { sokongan: -3 }, LUPUT_KESAN: { sokongan: -3 },
  USUL_LULUS: { sokongan: 5 }, USUL_DITOLAK: { sokongan: -1 },
  AKTIVITI_AP: 2,
  LAYAK: { dun: { pangkat: 1, sokongan: 50 }, parlimen: { pangkat: 2, sokongan: 60 } }
};
const had = (x) => Math.max(0, Math.min(100, Math.round(x)));
const pilih = (r, a) => a[Math.floor(r() * a.length)];
const kunciBulan = (s) => `${s.meta.year}-${s.meta.monthIdx}`;

/** Kerusi rumah rekaan (berbenih ikut parti + nama pemain). */
export function kawasanBaharu(partyId, nama) {
  const r = rngBenih(`kawasan|${partyId}|${nama}`), w = WILAYAH[partyId] || "semenanjung";
  const jenis = pilih(r, JENIS_PARTI[partyId] || ["luar", "luar", "separa"]);
  const asas = DEMOGRAFI[w][jenis], demografi = {}; let baki = 100;
  const k = Object.keys(asas);
  k.forEach((x, i) => { const v = i === k.length - 1 ? baki : Math.max(3, Math.round(asas[x] + (r() - 0.5) * 10)); demografi[x] = v; baki -= v; });
  const [a, b] = PENGUNDI[jenis];
  return { wilayah: w, parlimen: pilih(r, NAMA_KERUSI[w].parlimen), dun: pilih(r, NAMA_KERUSI[w].dun), jenis, demografi,
    pengundi: Math.round((a + r() * (b - a)) / 100) * 100, sokongan: CONFIG.SOKONGAN_AWAL, jentera: CONFIG.JENTERA_AWAL,
    isu: [], aktivitiBulan: null, giat: false };
}

export const cariIsu = (kod) => ISU.find(x => x.kod === kod);
const berita = (s, k, v = {}) => s.newsFeed.unshift({ k, v, turn: s.meta.turn });

/** Bulanan: susut jika tiada kegiatan, isu baharu, isu luput. */
export function bulan(s, rng = Math.random) {
  const K = s.kawasan; if (!K) return;
  if (!K.giat) { K.sokongan = had(K.sokongan - CONFIG.SUSUT); K.jentera = had(K.jentera - CONFIG.SUSUT); }
  K.giat = false;
  for (const i of [...K.isu]) {
    if (!i.dibawa && s.meta.turn - i.mula >= CONFIG.LUPUT) { K.isu = K.isu.filter(x => x !== i); K.sokongan = had(K.sokongan + CONFIG.LUPUT_KESAN.sokongan); berita(s, "berita.isu_luput", { isu: cariIsu(i.kod).tajuk }); }
  }
  if (s.meta.turn % CONFIG.ISU_SETIAP === 0 && K.isu.length < CONFIG.ISU_MAKS) {
    const ada = new Set(K.isu.map(x => x.kod)), calon = ISU.filter(x => !ada.has(x.kod));
    if (calon.length) { const i = calon[Math.floor(rng() * calon.length)]; K.isu.push({ kod: i.kod, mula: s.meta.turn, dibawa: false }); berita(s, "berita.isu_baharu", { isu: i.tajuk }); }
  }
}

export function bolehSelesai(s, kod) {
  const i = s.kawasan && s.kawasan.isu.find(x => x.kod === kod), d = cariIsu(kod);
  if (!i || i.dibawa) return "sebab.tiada";
  if (s.player.ap < CONFIG.SELESAI.ap) return "sebab.ap";
  if (s.player.personalFunds < d.kos) return "sebab.myr";
  return null;
}
export function selesai(s, kod) {
  if (bolehSelesai(s, kod)) return false;
  const K = s.kawasan, d = cariIsu(kod);
  s.player.ap -= CONFIG.SELESAI.ap; s.player.personalFunds -= d.kos;
  K.isu = K.isu.filter(x => x.kod !== kod); K.sokongan = had(K.sokongan + CONFIG.SELESAI.sokongan); K.giat = true;
  s.player.reputation = had(s.player.reputation + CONFIG.SELESAI.rep);
  berita(s, "berita.isu_selesai", { isu: d.tajuk });
  return true;
}
export function bawa(s, kod) {
  const i = s.kawasan && s.kawasan.isu.find(x => x.kod === kod);
  if (!i || i.dibawa) return false;
  i.dibawa = true; berita(s, "berita.isu_bawa", { isu: cariIsu(kod).tajuk }); return true;
}
export function abai(s, kod) {
  const K = s.kawasan; if (!K || !K.isu.some(x => x.kod === kod && !x.dibawa)) return false;
  K.isu = K.isu.filter(x => x.kod !== kod); K.sokongan = had(K.sokongan + CONFIG.ABAI.sokongan);
  berita(s, "berita.isu_abai", { isu: cariIsu(kod).tajuk }); return true;
}
/** Dipanggil apabila usul lokaliti daripada isu ditutup dalam mesyuarat. */
export function hasilUsul(s, kod, lulus) {
  const K = s.kawasan; if (!K) return;
  K.isu = K.isu.filter(x => x.kod !== kod);
  K.sokongan = had(K.sokongan + (lulus ? CONFIG.USUL_LULUS.sokongan : CONFIG.USUL_DITOLAK.sokongan)); if (lulus) K.giat = true;
}

export function bolehAktiviti(s, id) {
  const a = AKTIVITI.find(x => x.id === id); if (!a || !s.kawasan) return "sebab.tiada";
  if (s.kawasan.aktivitiBulan === kunciBulan(s)) return "sebab.sebulan";
  if (s.player.ap < CONFIG.AKTIVITI_AP) return "sebab.ap";
  if (s.player.personalFunds < a.myr) return "sebab.myr";
  return null;
}
export function aktiviti(s, id) {
  if (bolehAktiviti(s, id)) return false;
  const a = AKTIVITI.find(x => x.id === id), K = s.kawasan;
  s.player.ap -= CONFIG.AKTIVITI_AP; s.player.personalFunds -= a.myr;
  K.sokongan = had(K.sokongan + (a.kesan.sokongan || 0)); K.jentera = had(K.jentera + (a.kesan.jentera || 0));
  s.player.reputation = had(s.player.reputation + (a.kesan.rep || 0));
  K.aktivitiBulan = kunciBulan(s); K.giat = true;
  berita(s, "berita.aktiviti", { nama: a.nama });
  return true;
}

/** Kelayakan calon PRU (pencalonan sebenar dalam Fasa 4). */
export function kelayakan(s) {
  const p = s.player, K = s.kawasan, L = CONFIG.LAYAK;
  const semak = (x) => ({ layak: p.rankIdx >= x.pangkat && K.sokongan >= x.sokongan, pangkat: x.pangkat, sokongan: x.sokongan, cukupPangkat: p.rankIdx >= x.pangkat });
  return { dun: semak(L.dun), parlimen: semak(L.parlimen) };
}
