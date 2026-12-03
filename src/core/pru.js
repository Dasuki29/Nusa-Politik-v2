// src/core/pru.js — Fasa 4: Pilihan Raya Umum.
// Aliran 3 bulan: (1) pembubaran & pencalonan → (2) penamaan calon & kempen → (3) keputusan kerusi & nasional.
// PRU16 dalam permainan: pembubaran Jul–Sep 2027 (mengundi Ogos–Okt). PRU seterusnya 48–58 bulan kemudian. ⚠️ nilai permainan.
import { PARTIES } from "../data/parties.js";
import { GABUNGAN, KERUSI_ASAS, MAJORITI, JUMLAH, PESAING, CENDERUNG, JENIS_MOD, RAKAN, komponen, PENCALONAN, KEMPEN } from "../data/pru.js";
import { rngBenih, normal, namaNPC } from "./npc.js";
import * as KW from "./kawasan.js";
import * as CT from "./contest.js";
import { catat } from "./riwayat.js";

export const CONFIG = {
  BUBAR_PRU16: { y: 2027, m: [6, 7, 8] }, SELANG: [48, 58],
  ELAUN: { parlimen: 13700, dun: 7000 },
  KEMPEN_MAKS: 8, AYUNAN_NASIONAL: 4, HARI_UNDI: 3, PINDAH: 0.6,   // PINDAH: undi rakan kerajaan yang tidak bertanding (Semenanjung)
  ULANGAN: 300, SEAT_PER_PP: 3,
  MENANG: { standing: 5, rep: 3, sokongan: 5 }, KALAH: { standing: -5 }, TIDAK_DICALON: { standing: -3 },
  PENYANDANG: 3, PETISYEN: 0.25, PETISYEN_REP: -10, DUN_MUDAH: 0.15, RESTU_MIN: 30
};
const had = (x, a, b) => Math.max(a, Math.min(b, x));
const kunci = (y, m) => y * 12 + m;
const berita = (s, k, v = {}) => s.newsFeed.unshift({ k, v, turn: s.meta.turn });
export const gabunganPemain = (s) => PARTIES[s.player.partyId].coalition;

export function keadaanBaharu(partyId, nama) {
  const r = rngBenih(`pru16|${partyId}|${nama}`), m = CONFIG.BUBAR_PRU16.m[Math.floor(r() * 3)];
  return { bil: 16, bubar: { y: CONFIG.BUBAR_PRU16.y, m }, fasa: null, pilihan: null, mohon: false, tindakan: [], bonus: 0, kurangKomponen: 0, calon: null, kempen: 0, wang: 0, keputusan: null, nasional: null };
}

/** Peluang dicalonkan bagi jenis kerusi. */
export function peluangCalon(s, jenis) {
  const p = s.player, pi = s.partyInternal, K = s.kawasan, E = PARTIES[p.partyId].baseEngine, P = s.pru;
  if (s.kerjaya && s.kerjaya.bebas) return 0;
  if (!KW.kelayakan(s)[jenis].layak && !(p.wakil && p.wakil.jenis === jenis)) return 0;
  if (E === "ULAMAK_MOVEMENT" && pi.secondaryCurrency < CONFIG.RESTU_MIN) return 0;
  let x = 0.25 + pi.internalStanding / 200 + (K.sokongan - 50) / 100 + P.bonus + (jenis === "dun" ? CONFIG.DUN_MUDAH : 0);
  if (E === "CADRE_MERITOCRACY") x += (p.reputation - 50) / 150;
  if (E === "REGIONAL_KINGMAKER") x += (CT.konsensus(s) - 55) / 100;
  if (p.wakil && p.wakil.jenis === jenis) x += 0.25;   // penyandang
  return had(x, 0.05, 0.95);
}
export function risikoKomponen(s) { const k = komponen(s.player.partyId, s.kawasan.demografi); return { rakan: k.rakan, risiko: had(k.risiko + s.pru.kurangKomponen, 0, 1) }; }

export function bolehPencalonan(s, id) {
  const P = s.pru, a = PENCALONAN.find(x => x.id === id), pi = s.partyInternal, p = s.player;
  if (P.fasa !== "pencalonan" || !a) return "sebab.tiada";
  if (P.tindakan.includes(id)) return "sebab.sudahBuat";
  if ((a.kos.ap || 0) > p.ap) return "sebab.ap";
  if ((a.kos.myr || 0) > p.personalFunds) return "sebab.myr";
  if ((a.kos.primary || 0) > pi.primaryCurrency) return "sebab.primary";
  return null;
}
export function pencalonan(s, id) {
  if (bolehPencalonan(s, id)) return false;
  const a = PENCALONAN.find(x => x.id === id), P = s.pru;
  s.player.ap -= a.kos.ap || 0; s.player.personalFunds -= a.kos.myr || 0; s.partyInternal.primaryCurrency -= a.kos.primary || 0;
  P.bonus += a.peluang || 0; P.kurangKomponen += a.komponen || 0; P.tindakan.push(id);
  return true;
}
export function pilih(s, jenis) { if (s.pru.fasa !== "pencalonan" || s.pru.mohon || !["parlimen", "dun"].includes(jenis)) return false; s.pru.pilihan = jenis; return true; }
export function mohon(s) {
  const P = s.pru; if (P.fasa !== "pencalonan" || P.mohon || !P.pilihan || peluangCalon(s, P.pilihan) <= 0) return false;
  P.mohon = true; berita(s, "berita.pru_mohon", { kerusi: P.pilihan === "parlimen" ? s.kawasan.parlimen : s.kawasan.dun }); return true;
}

/** Bina pertandingan kerusi (pesaing berbenih). */
function binaKerusi(s, jenis, benih = `kerusi|${s.pru.bil}|${jenis}|${s.player.name}`) {
  const K = s.kawasan, gab = gabunganPemain(s), r = rngBenih(benih);
  let senarai = [...new Set([gab, ...PESAING[K.wilayah]])];
  // ⚠️ Kerjasama kerajaan perpaduan (seperti PRN 2023): rakan sekerajaan tidak bertanding menentang anda di Semenanjung.
  const rakan = K.wilayah === "semenanjung" && s.parliament.rulingCoalition.includes(gab) ? senarai.filter(g => g !== gab && s.parliament.rulingCoalition.includes(g)) : [];
  senarai = senarai.filter(g => !rakan.includes(g));
  const kom = { melayu: 1 }; Object.assign(kom, K.demografi);
  const calon = senarai.map(g => ({ gab: g, nama: g === gab ? s.player.name : namaNPC(r, kom, 2), pemain: g === gab }));
  if (r() < 0.5) calon.push({ gab: "BEBAS", nama: namaNPC(r, kom, 0), pemain: false });
  const pemilih = jenis === "parlimen" ? K.pengundi : Math.round(K.pengundi * 0.45 / 100) * 100;
  return { jenis, kerusi: jenis === "parlimen" ? K.parlimen : K.dun, calon, pemilih, keluar: 0.7 + r() * 0.1, rakan };
}

/** Ayunan nasional (pp) bagi setiap gabungan, berbenih ikut PRU. */
export function ayunan(s) {
  const r = rngBenih(`ayunan|${s.pru.bil}|${s.player.name}`), a = {};
  for (const g of Object.keys(GABUNGAN)) a[g] = Math.round(normal(r, 0, CONFIG.AYUNAN_NASIONAL) * 10) / 10;
  const pg = (s.kerajaan && s.kerajaan.pm.gab) || "PH"; a[pg] += Math.round((s.parliament.pmApproval - 55) / 5 * 10) / 10;   // populariti kerajaan
  return a;
}

/** Bahagian undi asas (%) setiap calon. ay = ayunan nasional (null = tinjauan, ayunan belum diketahui). */
export function bahagian(s, c = s.pru.calon, ay = ayunan(s)) {
  const K = s.kawasan, W = CENDERUNG[K.wilayah], p = s.player, rakan = c.rakan || [];
  const asas = (g) => {
    let v = 0;
    for (const [kom, pc] of Object.entries(K.demografi)) {
      const row = W[kom] || W.melayu; let w = row[g] ?? 2;
      if (kom === "melayu" && K.wilayah === "semenanjung") w += JENIS_MOD[K.jenis][g] || 0;
      v += pc / 100 * Math.max(1, w);
    }
    return v + ((ay && ay[g]) || 0);
  };
  const pindah = rakan.reduce((a, g) => a + asas(g), 0);
  const ms = c.calon.map(x => {
    if (x.gab === "BEBAS") return 3;
    let v = asas(x.gab) + (x.pemain ? pindah * CONFIG.PINDAH : pindah * (1 - CONFIG.PINDAH) / Math.max(1, c.calon.length - 1));
    if (x.pemain) v += (K.sokongan - 50) / 4 + (K.jentera - 30) / 10 + (p.reputation - 50) / 10 + Math.min(CONFIG.KEMPEN_MAKS, c.kempen != null ? c.kempen : s.pru.kempen) + (p.wakil && p.wakil.jenis === c.jenis ? CONFIG.PENYANDANG : 0);
    return Math.max(1, v);
  });
  const j = ms.reduce((a, b) => a + b, 0);
  return ms.map(v => v / j * 100);
}

function undiSekali(s, c, asas, rng) {
  const v = asas.map(x => Math.max(0.5, x + normal(rng, 0, CONFIG.HARI_UNDI))), j = v.reduce((a, b) => a + b, 0);
  const keluar = Math.round(c.pemilih * c.keluar);
  return c.calon.map((x, i) => ({ ...x, undi: Math.round(keluar * v[i] / j) })).sort((a, b) => b.undi - a.undi);
}
/** Tinjauan: ayunan nasional belum diketahui (disimulasi dalam setiap larian). */
export function anggar(s, c = s.pru.calon) {
  const asas = bahagian(s, c, null), r = rngBenih(`pru-anggar|${s.meta.turn}|${c.kempen != null ? c.kempen : s.pru.kempen}`), n = CONFIG.ULANGAN, kp = []; let m = 0, mk = 0;
  for (let i = 0; i < n; i++) {
    const ay = c.calon.map(() => normal(r, 0, CONFIG.AYUNAN_NASIONAL)), a2 = asas.map((x, j) => x + ay[j]);
    if (undiSekali(s, c, a2, r)[0].pemain) { m++; mk++; } if ((i + 1) % 30 === 0) { kp.push(mk / 30); mk = 0; }
  }
  const pc = m / n, sd = Math.sqrt(kp.reduce((a, x) => a + (x - pc) ** 2, 0) / 9);
  return { asas, peluang: pc, julat: [had(pc - sd, 0, 1), had(pc + sd, 0, 1)] };
}

export function bolehKempen(s, id, prk = false) {
  const P = s.pru, a = KEMPEN.find(x => x.id === id), p = s.player;
  if (prk ? !(P.prk && P.prk.calon) : (P.fasa !== "kempen" || !P.calon) || !a) return "sebab.tiada";
  if ((a.kos.ap || 0) > p.ap) return "sebab.ap";
  if ((a.kos.myr || 0) > p.personalFunds) return "sebab.myr";
  return null;
}
export function kempen(s, id, prk = false) {
  if (bolehKempen(s, id, prk)) return false;
  const a = KEMPEN.find(x => x.id === id), P = s.pru, p = s.player;
  p.ap -= a.kos.ap || 0; p.personalFunds -= a.kos.myr || 0;
  if (prk) { P.prk.calon.kempen += a.undi; if (a.sprm) P.prk.wang = (P.prk.wang || 0) + 1; } else P.kempen += a.undi; if (a.rep) p.reputation = had(p.reputation + a.rep, 0, 100);
  if (a.jentera) s.kawasan.jentera = had(s.kawasan.jentera + a.jentera, 0, 100);
  if (a.sprm) { p.sprmHeat = had(p.sprmHeat + a.sprm, 0, 100); s.meta.risikoBulanIni = true; if (!prk) P.wang += 1; }
  berita(s, `berita.pru_${id}`); return true;
}

/** Keputusan nasional + pembentukan kerajaan. */
function nasional(s, rng) {
  const ay = ayunan(s), k = {};
  for (const [g, n] of Object.entries(KERUSI_ASAS)) k[g] = Math.max(0, Math.round(n + (["PH", "PN", "BN"].includes(g) ? ay[g] * CONFIG.SEAT_PER_PP : ay[g] / 2) + normal(rng, 0, 2)));
  let beza = JUMLAH - Object.values(k).reduce((a, b) => a + b, 0);
  const utama = ["PH", "PN", "BN"];   // baki pelarasan hanya pada gabungan Semenanjung
  for (let i = 0; beza !== 0; i++) { const g = utama[i % 3]; const d = Math.sign(beza); if (k[g] + d >= 0) { k[g] += d; beza -= d; } }
  const terbesar = Object.keys(k).filter(g => g !== "LAIN").sort((a, b) => k[b] - k[a])[0];
  const kerajaan = [terbesar]; let jum = k[terbesar];
  for (const g of RAKAN[terbesar] || RAKAN.PH) { if (jum >= MAJORITI) break; if (g !== terbesar && k[g] > 0) { kerajaan.push(g); jum += k[g]; } }
  return { kerusi: k, kerajaan, jumlahKerajaan: jum, tergantung: k[terbesar] < MAJORITI, pm: terbesar };
}

/** PRK (pilihan raya kecil) selepas kerusi dikosongkan (Perkara 49A). Pemain calon parti baharu. */
export const PRK_BULAN = 2;
export function mulaPRK(s, w) {
  const c = binaKerusi(s, w.jenis, `prk|${s.meta.turn}|${w.kerusi}`); c.kempen = 0; c.kerusi = w.kerusi;
  s.pru.prk = { jenis: w.jenis, kerusi: w.kerusi, mula: s.meta.turn, calon: c, wang: 0 };
}
function prosesPRK(s, rng) {
  const P = s.pru, k = P.prk; if (!k || s.meta.turn - k.mula < PRK_BULAN) return;
  const jadual = undiSekali(s, k.calon, bahagian(s, k.calon), rng); let menang = jadual[0].pemain;
  const petisyen = menang && k.wang > 0 && rng() < 1 - Math.pow(1 - CONFIG.PETISYEN, k.wang); if (petisyen) menang = false;
  P.prkLalu = { kerusi: k.kerusi, jenis: k.jenis, jadual, menang, petisyen, majoriti: jadual[0].undi - jadual[1].undi, turn: s.meta.turn };
  if (s.kerjaya) s.kerjaya.pruBertanding += 1;
  if (menang) { s.player.wakil = { jenis: k.jenis, kerusi: k.kerusi, sejak: s.meta.year, pru: "PRK" }; if (s.kerjaya) s.kerjaya.pruMenang += 1; catat(s, "rw.prk_menang", { kerusi: k.kerusi }); berita(s, "berita.prk_menang", { kerusi: k.kerusi, m: P.prkLalu.majoriti }); }
  else { catat(s, "rw.prk_kalah", { kerusi: k.kerusi }); berita(s, "berita.prk_kalah", { kerusi: k.kerusi }); }
  P.prk = null;
}

/** Dipanggil selepas bulan bertukar. */
export function bulan(s, rng = Math.random) {
  const P = s.pru, now = kunci(s.meta.year, s.meta.monthIdx), b = kunci(P.bubar.y, P.bubar.m);
  prosesPRK(s, rng);
  if (!P.fasa && now === b) {
    if (P.prk) P.prk = null;   // kerusi dipertandingkan dalam PRU
    Object.assign(P, { fasa: "pencalonan", pilihan: null, mohon: false, tindakan: [], bonus: 0, kurangKomponen: 0, calon: null, kempen: 0, wang: 0 });
    const ly = KW.kelayakan(s), pw = s.player.wakil;
    P.pilihan = pw ? pw.jenis : ly.parlimen.layak ? "parlimen" : ly.dun.layak ? "dun" : null;
    berita(s, "berita.pru_bubar", { n: P.bil }); return;
  }
  if (P.fasa === "pencalonan") {
    P.fasa = "kempen"; P.dicalonkan = false; P.sebab = null;
    if (P.mohon) {
      const kp = risikoKomponen(s);
      if (!(s.player.wakil && s.player.wakil.jenis === P.pilihan) && rng() < kp.risiko) { P.sebab = "komponen"; berita(s, "berita.pru_komponen", { rakan: kp.rakan }); }
      else if (rng() < peluangCalon(s, P.pilihan)) { P.dicalonkan = true; P.calon = binaKerusi(s, P.pilihan); berita(s, "berita.pru_dicalon", { kerusi: P.calon.kerusi, n: P.bil }); }
      else { P.sebab = "ditolak"; berita(s, "berita.pru_tidak_dicalon"); }
      if (!P.dicalonkan) s.partyInternal.internalStanding = had(s.partyInternal.internalStanding + CONFIG.TIDAK_DICALON.standing, 0, 100);
    }
    berita(s, "berita.pru_penamaan", { n: P.bil }); return;
  }
  if (P.fasa === "kempen") {
    const p = s.player, nas = nasional(s, rng);
    let kep = null;
    if (P.dicalonkan) {
      const jadual = undiSekali(s, P.calon, bahagian(s), rng), menang = jadual[0].pemain;
      if (s.kerjaya) s.kerjaya.pruBertanding += 1;
      kep = { kerusi: P.calon.kerusi, jenis: P.calon.jenis, pemilih: P.calon.pemilih, jadual, menang, majoriti: jadual[0].undi - jadual[1].undi, petisyen: false };
      if (menang && P.wang > 0 && rng() < 1 - Math.pow(1 - CONFIG.PETISYEN, P.wang)) { kep.petisyen = true; kep.menang = false; }
      const pi = s.partyInternal;
      if (kep.menang) {
        p.wakil = { jenis: P.calon.jenis, kerusi: P.calon.kerusi, sejak: s.meta.year, pru: P.bil };
        catat(s, "rw.pru_menang", { kerusi: kep.kerusi, n: P.bil }); if (s.kerjaya) s.kerjaya.pruMenang += 1;
        pi.internalStanding = had(pi.internalStanding + CONFIG.MENANG.standing, 0, 100); p.reputation = had(p.reputation + CONFIG.MENANG.rep, 0, 100);
        s.kawasan.sokongan = had(s.kawasan.sokongan + CONFIG.MENANG.sokongan, 0, 100);
        berita(s, "berita.pru_menang", { kerusi: kep.kerusi, m: kep.majoriti });
      } else {
        if (p.wakil && p.wakil.jenis === P.calon.jenis) p.wakil = null;
        catat(s, "rw.pru_kalah", { kerusi: kep.kerusi, n: P.bil });
        pi.internalStanding = had(pi.internalStanding + CONFIG.KALAH.standing, 0, 100);
        if (kep.petisyen) { p.reputation = had(p.reputation + CONFIG.PETISYEN_REP, 0, 100); berita(s, "berita.pru_petisyen", { kerusi: kep.kerusi }); }
        else berita(s, "berita.pru_kalah", { kerusi: kep.kerusi });
      }
    } else if (p.wakil) { berita(s, "berita.pru_berundur", { kerusi: p.wakil.kerusi }); p.wakil = null; }
    s.parliament.rulingCoalition = nas.kerajaan; s.parliament.oppositionCoalition = Object.keys(nas.kerusi).filter(g => !nas.kerajaan.includes(g) && g !== "LAIN");
    s.parliament.majoritySeats = nas.jumlahKerajaan;
    P.keputusan = kep; P.nasional = { ...nas, bil: P.bil, tahun: s.meta.year, turn: s.meta.turn };
    berita(s, "berita.pru_nasional", { n: P.bil, pm: nas.pm, j: nas.jumlahKerajaan, g: nas.kerajaan.join(" + ") });
    const r2 = rngBenih(`bubar|${P.bil}|${p.name}`), sel = CONFIG.SELANG[0] + Math.floor(r2() * (CONFIG.SELANG[1] - CONFIG.SELANG[0] + 1));
    const nx = kunci(s.meta.year, s.meta.monthIdx) + sel;
    P.bil += 1; P.bubar = { y: Math.floor(nx / 12), m: nx % 12 }; P.fasa = null; P.calon = null; P.mohon = false;
  }
}

/** Elaun wakil rakyat bulanan. */
export function elaunWakil(s) { const w = s.player.wakil; return w ? CONFIG.ELAUN[w.jenis] : 0; }
export { GABUNGAN, MAJORITI, JUMLAH, PENCALONAN, KEMPEN };
