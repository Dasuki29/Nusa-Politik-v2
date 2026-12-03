// src/ui/pru.js — Fasa 4: kad PRU dalam tab Kawasan & sepanduk HUD.
import { PARTIES } from "../data/parties.js";
import * as PRU from "../core/pru.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

const pc = (x) => Math.round(x * 100);
const lbl = (x) => (x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar");
const nmKerusi = (s, j) => (j === "parlimen" ? "P. " + s.kawasan.parlimen : "N. " + s.kawasan.dun);
const nmGab = (g) => (g === "BEBAS" || g === "LAIN" ? L(PRU.GABUNGAN[g].nama) : g);

function langkah(n) { return `<div class="step">${[1, 2, 3].map(i => `<span class="${i < n ? "ok" : i === n ? "on" : ""}">${t(`pru.l${i}`)}</span>`).join("")}</div>`; }
function teksKos(k, cfg) {
  const x = []; if (k.myr) x.push(t("kos.myr", { n: k.myr })); if (k.primary) x.push(t("kos.mw", { n: k.primary, nama: cfg.primaryCurrencyLabel })); if (k.ap) x.push(t("kos.ap", { n: k.ap })); return x.join(" · ");
}
const btn = (act, id, sb, label = t("aksi.laksana")) => `<button data-act="${act}" data-id="${id}" ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${label}</button>`;

function pencalonan(s, cfg) {
  const P = s.pru, kp = PRU.risikoKomponen(s), E = cfg.baseEngine;
  const pilihan = ["parlimen", "dun"].map(j => { const pl = PRU.peluangCalon(s, j);
    return `<button data-act="pruPilih" data-id="${j}" class="${P.pilihan === j ? "sel" : ""}" ${pl <= 0 || P.mohon ? "disabled" : ""}><b>${t(`pru.${j}`)}</b><br>${esc(nmKerusi(s, j))}<br><small>${pl > 0 ? t("pru.peluangCalon", { p: pc(pl) }) : t("pru.tidakLayak")}</small></button>`; }).join("");
  const akt = PRU.PENCALONAN.map(a => { const sb = PRU.bolehPencalonan(s, a.id);
    return `<div class="act"><div class="row"><b>${t(a.id === "LOBI" ? `pru.LOBI.${E}` : "pru.BUKTI")}</b>${btn("pruTindak", a.id, sb)}</div><small>${teksKos(a.kos, cfg)}</small><small class="e">${t(a.komponen ? "pru.BUKTI.k" : "pru.LOBI.k", { p: pc(a.peluang), q: pc(-(a.komponen || 0)) })}</small>${sb === "sebab.sudahBuat" ? `<small class="ok">✓ ${t("sebab.sudahBuat")}</small>` : ""}</div>`; }).join("");
  const syura = E === "ULAMAK_MOVEMENT" && s.partyInternal.secondaryCurrency < PRU.CONFIG.RESTU_MIN ? `<p class="ket no">${t("pru.restu", { n: PRU.CONFIG.RESTU_MIN, r: s.partyInternal.secondaryCurrency })}</p>` : "";
  const hantar = P.mohon ? `<p class="pilihan">✓ ${t("pru.dihantar", { k: nmKerusi(s, P.pilihan) })}</p>`
    : `<button data-act="pruMohon" class="btn-primary btn-block" ${!P.pilihan || PRU.peluangCalon(s, P.pilihan) <= 0 ? "disabled" : ""}>${t("pru.hantar")}</button>`;
  return `${langkah(1)}<p class="ket">${t("pru.intro", { j: t(`kw.j.${s.kawasan.jenis}`), n: s.kawasan.pengundi })}</p>
    <div class="pick">${pilihan}</div>
    <p class="ket"><b>${t(`enjin.${E}`)}:</b> ${t(`pru.siapa.${E}`)}</p>${syura}
    ${kp.risiko > 0 ? `<p class="ket">⚠️ ${t("pru.komponen", { rakan: kp.rakan, p: pc(kp.risiko) })}</p>` : ""}
    ${akt}${hantar}<p class="ket">${t("pru.diumum")}</p>`;
}

function kempen(s, cfg) {
  const P = s.pru;
  if (!P.dicalonkan) return `${langkah(2)}<p class="ket">${t(P.mohon ? `pru.tidak.${P.sebab}` : "pru.tidak.mohon", { rakan: PRU.risikoKomponen(s).rakan })}</p>`;
  const a = PRU.anggar(s), c = P.calon;
  const baris = c.calon.map((x, i) => { const w = a.asas[i];
    return `<span class="${x.pemain ? "me" : ""}">${nmGab(x.gab)} · ${x.pemain ? t("kep.anda") : esc(x.nama)}</span><span class="bb"><i style="left:0;width:${Math.min(100, w)}%;background:${PRU.GABUNGAN[x.gab].warna}"></i></span><span>${Math.round(w)}%</span>`; }).join("");
  const akt = PRU.KEMPEN.map(k => { const sb = PRU.bolehKempen(s, k.id);
    const kes = [t("pru.k.undi", { n: k.undi }), k.rep && t("kesan.n", { t: "+", n: k.rep, nama: t("nama.rep") }), k.jentera && t("kw.k.jentera", { n: k.jentera }), k.sprm && t("pru.k.wang", { n: k.sprm, p: pc(PRU.CONFIG.PETISYEN) })].filter(Boolean).join(" · ");
    return `<div class="act"><div class="row"><b>${t(`pru.${k.id}`)}</b>${btn("pruKempen", k.id, sb)}</div><small>${teksKos(k.kos, cfg)}</small><small class="e">${kes}</small></div>`; }).join("");
  return `${langkah(2)}<p class="ket">${t("pru.penjuru", { n: c.calon.length, p: c.pemilih, k: Math.round(c.keluar * 100) })}</p>
    <div class="sh">${baris}</div>
    <div style="margin-top:8px;font-size:.82rem"><span class="lbl ${lbl(a.peluang)}">${t(`peluang.${lbl(a.peluang)}`)}</span> ${t("pru.peluang", { p: pc(a.peluang), a: pc(a.julat[0]), b: pc(a.julat[1]) })}</div>
    <p class="ket">${t("pru.tinjauan")}</p>
    <h3>${t("pru.kempen")} <small class="muted">${t("kempen.mata", { n: Math.min(PRU.CONFIG.KEMPEN_MAKS, Math.round(P.kempen * 10) / 10), m: PRU.CONFIG.KEMPEN_MAKS })}</small></h3>${akt}`;
}

function keputusan(s) {
  const P = s.pru, N = P.nasional, k = P.keputusan; if (!N) return "";
  let atas = "";
  if (k) {
    const rows = k.jadual.map(x => { const kl = x.pemain && k.menang ? "w me" : x.pemain ? "me" : (!k.menang || k.petisyen) && x === k.jadual[0] && !x.pemain ? "w" : "";
      return `<span class="${kl}">${nmGab(x.gab)} · ${x.pemain ? t("kep.anda") : esc(x.nama)}</span><span class="${kl}">${x.undi.toLocaleString("en-MY")}</span><span class="${kl}">${x === k.jadual[0] ? t("kep.menang") : ""}</span>`; }).join("");
    const st = k.petisyen ? `<b class="no">${t("pru.petisyen")}</b>` : k.menang ? `<b class="ok">${t(`pru.yb.${k.jenis}`, { k: k.kerusi })}</b> · ${t("pru.elaun", { n: PRU.CONFIG.ELAUN[k.jenis] })}` : `<b class="no">${t("pru.kalah")}</b>`;
    atas = `<b>${t("pru.kepKerusi", { k: (k.jenis === "parlimen" ? "P. " : "N. ") + k.kerusi })}</b><div class="kep"><b>${t("kep.calon")}</b><b>${t("kep.undi")}</b><b></b>${rows}</div><p class="ket">${t("pru.majoriti", { m: k.majoriti })} · ${st}</p>`;
  }
  const kr = Object.entries(N.kerusi).sort((a, b) => b[1] - a[1]);
  const bar = kr.map(([g, n]) => `<i style="width:${n / PRU.JUMLAH * 100}%;background:${PRU.GABUNGAN[g].warna}"></i>`).join("");
  const ker = N.kerajaan.map(g => nmGab(g)).join(" + "), dlm = N.kerajaan.includes(PRU.gabunganPemain(s));
  return `${atas}<b style="display:block;margin-top:10px">${t("pru.nasional", { n: N.bil, j: PRU.JUMLAH })}</b>
    <div class="kerusi">${bar}<span class="maj"></span></div>
    <p class="ket">${kr.map(([g, n]) => `${nmGab(g)} ${n}`).join(" · ")} · ${t("pru.majMudah", { n: PRU.MAJORITI })}</p>
    <p class="small" style="margin-top:6px">${t(N.tergantung ? "pru.tergantung" : "pru.majoritiJelas", { g: ker, j: N.jumlahKerajaan, pm: nmGab(N.pm) })}</p>
    <p class="ket">${t(dlm ? "pru.dlmKerajaan" : "pru.pembangkang", { g: PRU.gabunganPemain(s) })}</p>`;
}

export function kadPRU(s) {
  const P = s.pru, cfg = PARTIES[s.player.partyId], w = s.player.wakil;
  let isi;
  if (P.fasa === "pencalonan") isi = pencalonan(s, cfg);
  else if (P.fasa === "kempen") isi = kempen(s, cfg);
  else {
    const jangka = P.bil === 16 ? t("pru.jangka16") : t("pru.jangka", { y: String(P.bubar.y) });
    const baru = P.nasional && s.meta.turn - P.nasional.turn <= 2;
    isi = `${w ? `<p class="ok small">🏛️ ${t(`pru.yb.${w.jenis}`, { k: w.kerusi })}</p>` : ""}<p class="ket">${jangka}</p>
      ${P.nasional ? (baru ? `${langkah(3)}${keputusan(s)}` : `<details><summary class="small">${t("pru.lalu", { n: P.nasional.bil, y: String(P.nasional.tahun) })}</summary>${keputusan(s)}</details>`) : ""}`;
  }
  const tajuk = P.fasa === "kempen" && P.dicalonkan ? t("pru.tajukKerusi", { n: P.bil, k: P.calon.jenis === "parlimen" ? "P. " + P.calon.kerusi : "N. " + P.calon.kerusi }) : t("pru.tajuk", { n: P.fasa ? P.bil : P.nasional && s.meta.turn - P.nasional.turn <= 2 ? P.nasional.bil : P.bil });
  return `<section class="card"><h2>🗳️ ${tajuk}</h2>${isi}</section>`;
}

/** Sepanduk HUD semasa PRU. */
export function sepandukPRU(s) {
  const P = s.pru;
  if (P.fasa === "pencalonan") return t("pru.b.bubar", { n: P.bil, bulan: bulanNama((s.meta.monthIdx + 1) % 12) });
  if (P.fasa === "kempen") return P.dicalonkan ? t("pru.b.kempenCalon", { n: P.bil, k: P.calon.kerusi }) : t("pru.b.kempen", { n: P.bil });
  if (P.nasional && s.meta.turn === P.nasional.turn) return t(P.nasional.tergantung ? "pru.b.tergantung" : "pru.b.keputusan", { n: P.nasional.bil });
  return "";
}
