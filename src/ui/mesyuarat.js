// src/ui/mesyuarat.js — Fasa 3: kad Mesyuarat Tahunan dalam tab Parti.
import { PARTIES } from "../data/parties.js";
import { JADUAL, PERINGKAT } from "../data/mesyuarat.js";
import * as MS from "../core/mesyuarat.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

const pc = (x) => Math.round(x * 100);
const tajuk = (d, cfg) => esc(L(d.tajuk).replace(/\{parti\}/g, cfg.shortName));
const lblPeluang = (x) => (x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar");

/** Mesyuarat berjadual seterusnya selepas bulan semasa. */
function seterusnya(s) {
  const m = s.meta.monthIdx, p = PERINGKAT.find(x => JADUAL[x] > m) || PERINGKAT[0];
  return { p, bulan: JADUAL[p] };
}

function notaEnjin(s, cfg, u, d) {
  const E = cfg.baseEngine, C = MS.CONFIG, x = [];
  if (E === "WARLORD_MACHINE" && d.aliran === "pimpinan") x.push(t("ms.n.warlord", { r: C.WARLORD.bantahRep, k: -C.WARLORD.bantahKedudukan }));
  if (E === "CADRE_MERITOCRACY" && u.slate) x.push(t(u.slate === s.partyInternal.slateTetap ? "ms.n.slateAnda" : "ms.n.slate", { v: u.slate, n: C.KADER.slate }));
  if (E === "CADRE_MERITOCRACY" && d.jenis === "dasar") x.push(t("ms.n.dasar", { n: C.KADER.dasar, mw: cfg.primaryCurrencyLabel }));
  if (d.tag === "bercanggah") x.push(t("ms.n.syura", { p: pc(C.SYURA.sekat), n: -C.SYURA.restu, mw: cfg.secondaryCurrencyLabel }));
  if (d.tag === "ma63") x.push(t("ms.n.ma63", { n: C.SERANTAU.ma63, mw: cfg.primaryCurrencyLabel }));
  if (d.tag === "pecah") x.push(t("ms.n.pecah", { n: -C.SERANTAU.pecah }));
  return x.length ? `<p class="ket">${x.join(" · ")}</p>` : "";
}

function kadUsul(s, cfg, u, i, ui) {
  const d = MS.defUsul(u), asas = MS.asasDewan(s, u), pil = u.pilihan;
  const jenis = t(`ms.jenis.${d.jenis}`) + (u.isu ? " · " + t("ms.dariKawasan") : "") + (d.aliran === "pembaharuan" ? " · " + t("ms.pembaharuan") : d.aliran === "pimpinan" ? " · " + t("ms.pimpinan") : "");
  const p0 = MS.peluangLulus(s, u, null);
  let bawah;
  if (pil) {
    const p1 = MS.peluangLulus(s, u);
    bawah = `<p class="pilihan">${t(`ms.pilihan.${pil.peranan}`, { d: t(`ms.d.${pil.pendirian}`) })} · ${t("ms.peluang", { p: pc(p1) })}</p>`;
  } else {
    const draf = ui.msDraf && ui.msDraf[i];
    const btn = (per, lbl, pd) => { const sb = MS.sebabPilih(s, i, per); return `<button data-act="ms" data-i="${i}" data-r="${per}" data-d="${pd || ""}" ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${lbl}</button>`; };
    if (draf === "pembahas") bawah = `<div class="bar2">${btn("pembahas", t("ms.b.sokong"), "sokong")}${btn("pembahas", t("ms.b.bantah"), "bantah")}<button data-act="msDraf" data-i="${i}" data-v="">${t("ms.b.balik")}</button></div>`;
    else if (draf === "undi") bawah = `<div class="bar2">${btn("undi", t("ms.b.sokong"), "sokong")}${btn("undi", t("ms.b.bantah"), "bantah")}${btn("undi", t("ms.b.kecuali"), "kecuali")}</div>`;
    else {
      const sb1 = MS.sebabPilih(s, i, "pembahas");
      bawah = `<div class="bar2">${btn("pembawa", t("ms.b.bawa", { n: MS.CONFIG.AP.pembawa }), "sokong")}<button data-act="msDraf" data-i="${i}" data-v="pembahas" ${sb1 ? `disabled title="${esc(t(sb1))}"` : ""}>${t("ms.b.bahas", { n: MS.CONFIG.AP.pembahas })}</button><button data-act="msDraf" data-i="${i}" data-v="undi">${t("ms.b.undi")}</button></div>`;
      const k = Math.max(MS.CONFIG.KESUKARAN.min, Math.min(MS.CONFIG.KESUKARAN.maks, 1 + (50 - asas) / MS.CONFIG.KESUKARAN.bahagi));
      bawah += `<p class="ket" style="color:var(--accent)">${t(u.isu ? "ms.ganjaranIsu" : "ms.ganjaran", { n: Math.round(MS.CONFIG.PEMBAWA.lulus * k), m: -MS.CONFIG.PEMBAWA.ditolak })}</p>`;
    }
  }
  return `<div class="usul"><div class="row"><b>${i + 1}. ${tajuk(d, cfg)}</b><span class="tag">${jenis}</span></div>
    <p class="ket">${t("ms.dewan", { p: Math.round(Math.max(0, Math.min(100, asas))), pen: t(`ms.pen.${MS.labelPenentang(asas)}`), l: t(`peluang.${lblPeluang(p0)}`) })}</p>
    ${notaEnjin(s, cfg, u, d)}${bawah}</div>`;
}

function kadLalu(s, cfg) {
  const l = s.mesyuarat.lalu; if (!l) return "";
  const baris = l.hasil.map(h => {
    const d = MS.defUsul({ id: h.id, isu: h.isu, asas: 0 }), st = h.disekat ? "⛔ " + t("ms.disekat") : h.lulus ? "✓ " + t("ms.lulus") : "✗ " + t("ms.ditolak");
    const kesan = h.dk || h.dr ? ` · ${t("ms.kesan", { k: (h.dk >= 0 ? "+" : "−") + Math.abs(h.dk), r: (h.dr >= 0 ? "+" : "−") + Math.abs(h.dr) })}` : "";
    return `<p class="ket"><span class="${h.lulus ? "ok" : "no"}">${st}</span> · ${tajuk(d, cfg)}${h.peranan ? ` · ${t(`ms.pilihan.${h.peranan}`, { d: t(`ms.d.${h.pendirian}`) })}` : ""}${kesan}</p>`;
  }).join("");
  return `<details style="margin-top:8px"><summary class="small">${t("ms.lalu", { m: L(MS.namaMesyuarat(cfg.id, l.peringkat)), y: String(l.tahun) })}</summary>${baris}</details>`;
}

export function kadMesyuarat(s, ui) {
  const cfg = PARTIES[s.player.partyId], ms = s.mesyuarat.aktif;
  const nx = seterusnya(s), syarat = MS.hadir(s, nx.p) ? t("ms.hadirYa") : t(`ms.syarat.${nx.p}`, { k: MS.CONFIG.HADIR_PUSAT.kedudukan });
  if (!ms) return `<section class="card"><div class="row"><b>📣 ${t("ms.seterusnya", { m: L(MS.namaMesyuarat(cfg.id, nx.p)) })}</b><span class="tag">${bulanNama(nx.bulan)}</span></div><p class="ket">${syarat}</p>${kadLalu(s, cfg)}</section>`;
  const sebagai = L(cfg.ranks[s.player.rankIdx]);
  return `<section class="card"><div class="row"><b style="color:${cfg.color}">📣 ${esc(L(MS.namaMesyuarat(cfg.id, ms.peringkat)))}</b><span class="tag">${bulanNama(s.meta.monthIdx)}</span></div>
    <p class="ket">${t("ms.intro", { j: sebagai })}</p>
    ${ms.usul.map((u, i) => kadUsul(s, cfg, u, i, ui)).join("")}
    <p class="ket">${t("ms.nota")}</p></section>`;
}
