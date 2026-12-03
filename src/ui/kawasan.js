// src/ui/kawasan.js — Fasa 3: tab Kawasan.
import { AKTIVITI } from "../data/kawasan.js";
import { PARTIES } from "../data/parties.js";
import * as KW from "../core/kawasan.js";
import { kadPRU } from "./pru.js";
import { kadPRK } from "./kerjaya.js";
import { t, L } from "../i18n/i18n.js";
import { esc } from "./util.js";

const WARNA = { melayu: "#16a34a", cina: "#f59e0b", india: "#a855f7", dayak: "#0ea5e9", kadazan: "#ec4899" };

export function renderKawasan(s) {
  const K = s.kawasan, el = document.getElementById("panel-kawasan"); if (!K) { el.innerHTML = ""; return; }
  const demo = Object.entries(K.demografi), C = KW.CONFIG;
  const warna = K.sokongan >= 60 ? "var(--success)" : K.sokongan >= 40 ? "var(--warning)" : "var(--danger)";
  const isu = K.isu.length ? K.isu.map(i => {
    const d = KW.cariIsu(i.kod), baki = C.LUPUT - (s.meta.turn - i.mula), sb = KW.bolehSelesai(s, i.kod);
    const bawah = i.dibawa ? `<small class="pilihan">${t("kw.dibawa")}</small>`
      : `<div class="bar2"><button data-act="isu" data-v="selesai" data-id="${i.kod}" ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${t("kw.selesai", { n: d.kos.toLocaleString("en-MY"), ap: C.SELESAI.ap })}</button><button data-act="isu" data-v="bawa" data-id="${i.kod}">${t("kw.bawa")}</button><button data-act="isu" data-v="abai" data-id="${i.kod}">${t("kw.abai")}</button></div>
         <small class="e">${t("kw.kesanIsu", { a: C.SELESAI.sokongan, b: C.USUL_LULUS.sokongan, c: -C.ABAI.sokongan })}</small>`;
    return `<div class="act"><div class="row"><b>${d.ikon} ${esc(L(d.tajuk))}</b>${i.dibawa ? "" : `<small class="muted">${t("kw.baki", { n: Math.max(1, baki) })}</small>`}</div><small>${esc(L(d.d))}</small>${bawah}</div>`;
  }).join("") : `<p class="ket">${t("kw.tiadaIsu")}</p>`;
  const akt = AKTIVITI.map(a => {
    const sb = KW.bolehAktiviti(s, a.id), k = a.kesan;
    const kesan = [k.sokongan && t("kw.k.sokongan", { n: k.sokongan }), k.jentera && t("kw.k.jentera", { n: k.jentera }), k.rep && t("kesan.n", { t: "+", n: k.rep, nama: t("nama.rep") })].filter(Boolean).join(" · ");
    return `<div class="act"><div class="row"><b>${esc(L(a.nama))}</b><button data-act="aktiviti" data-id="${a.id}" ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${t("aksi.laksana")}</button></div><small>${t("kos.myr", { n: a.myr })} · ${t("kos.ap", { n: C.AKTIVITI_AP })}</small><small class="e">${kesan}</small>${sb && sb !== "sebab.tiada" && sb !== "sebab.sebulan" ? `<small class="why">${esc(t(sb))}</small>` : ""}</div>`;
  }).join("");
  const ly = KW.kelayakan(s);
  const baris = (jenis, nama) => { const x = ly[jenis]; return `<div class="kv"><span>${t(`kw.${jenis}`)} ${esc(nama)}</span><b class="${x.layak ? "ok" : "no"}">${x.layak ? t("kw.layak") : t("kw.perlu", { j: L(PARTIES[s.player.partyId].ranks[x.pangkat]), n: x.sokongan })}</b></div>`; };
  el.innerHTML = `${kadPRK(s)}${kadPRU(s)}
    <section class="card"><h2>📍 ${t("kw.tajuk")}</h2>
      <div class="kv"><span>${t("kw.parlimen")}</span><b>P. ${esc(K.parlimen)}</b></div>
      <div class="kv"><span>${t("kw.dun")}</span><b>N. ${esc(K.dun)}</b></div>
      <div class="kv"><span>${t("kw.jenis")}</span><b>${t(`kw.j.${K.jenis}`)} · ${t("kw.pengundi", { n: K.pengundi })}</b></div>
      <div class="demo" role="img" aria-label="${demo.map(([k, v]) => `${t(`kom.${k}`)} ${v}%`).join(", ")}">${demo.map(([k, v]) => `<i style="width:${v}%;background:${WARNA[k]}"></i>`).join("")}</div>
      <p class="ket">${demo.map(([k, v]) => `${t(`kom.${k}`)} ${v}%`).join(" · ")}</p>
      <div style="margin-top:8px;font-size:.85rem">${t("kw.sokongan")} <b>${K.sokongan}</b> / 100 · ${t("kw.jentera")} <b>${K.jentera}</b></div>
      <div class="meter"><i style="width:${K.sokongan}%;background:${warna}"></i></div>
      <p class="ket">${t("kw.susut", { n: C.SUSUT })}</p>
    </section>
    <section class="card"><h3 style="margin-top:0">🗣️ ${t("kw.isu")} <small class="muted">${t("kw.isuKira", { n: K.isu.length, m: C.ISU_MAKS })}</small></h3>${isu}</section>
    <section class="card"><h3 style="margin-top:0">🤝 ${t("kw.aktiviti")} <small class="muted">${t("kw.sebulan", { n: C.AKTIVITI_AP })}</small></h3>${KW.bolehAktiviti(s, AKTIVITI[0].id) === "sebab.sebulan" ? `<p class="ket ok">✓ ${t("sebab.sebulan")}</p>` : ""}${akt}</section>
    <section class="card"><h3 style="margin-top:0">🗳️ ${t("kw.kelayakan")}</h3>${baris("dun", K.dun)}${baris("parlimen", K.parlimen)}</section>`;
}
