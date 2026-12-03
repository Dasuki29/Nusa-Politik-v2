// src/ui/kerjaya.js — Fasa 6: lompat parti (tab Parti), keluarga, riwayat & Rumusan Kerjaya (tab Profil).
import { PARTIES } from "../data/parties.js";
import * as KR from "../core/kerjaya.js";
import * as PRU from "../core/pru.js";
import { namaJawatan } from "../data/kerajaan.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

const btn = (act, attrs, sb, label, kls = "") => `<button data-act="${act}" ${attrs} class="${kls}" ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${label}</button>`;
export const chip = (pid) => `<span class="pt" style="background:${PARTIES[pid].color}">${PARTIES[pid].shortName}</span>`;
export function namaPenuh(s) { const g = KR.awalan(s); return (g ? L(g.awalan) + " " : "") + s.player.name; }

// ---------- Tab Parti ----------
export function kadTawaran(s) {
  const K = s.kerjaya, tw = K.tawaran; if (!tw || K.tamat) return "";
  const T = KR.CONFIG.TAWARAN, cfg = PARTIES[tw.parti], w = s.player.wakil;
  return `<section class="card"><h2>🔀 ${t("kr.tawaranTajuk")}</h2>
    <div class="usul"><div class="row"><b>${chip(tw.parti)} ${t("kr.tawaranDari", { p: cfg.shortName })}</b><span class="tag">${t("kr.luput", { n: Math.max(1, T.luput - (s.meta.turn - tw.mula)) })}</span></div>
    <div class="kv"><span>${t("kr.pangkatBaru")}</span><b>${tw.pangkat + 1}. ${esc(L(cfg.ranks[tw.pangkat]))}</b></div>
    <div class="kv"><span>${t("party.kedudukan")}</span><b>${s.partyInternal.internalStanding} → ${T.standing}</b></div>
    <div class="kv"><span>${t("nama.rep")}</span><b class="no">${T.rep_kos} ${t("kr.katak")}</b></div>
    <div class="kv"><span>${t("kw.sokongan")}</span><b class="no">${T.sokongan}</b></div>
    ${w ? `<div class="banner b-warn" style="font-size:.78rem">⚖️ ${t("kr.antilompat", { k: w.kerusi, p: cfg.shortName })}</div>` : ""}
    ${s.kerajaan.jawatan ? `<p class="ket no">${t("kr.lucut")}</p>` : ""}
    <div class="bar2">${btn("krTerima", "", null, "✅ " + t("kr.terima"), "btn-primary")}${btn("krTolak", "", null, "✖ " + t("kr.tolak"))}</div></div></section>`;
}

export function kadKeluar(s, ui) {
  const K = s.kerjaya; if (K.tamat) return "";
  const pil = KR.partiBoleh(s), sb = KR.bolehKeluar(s), C = KR.CONFIG.KELUAR, draf = ui.lompatDraf || pil[0];
  const pilih = `<select id="lompat-parti" ${sb ? "disabled" : ""}>${pil.map(id => `<option value="${id}" ${id === draf ? "selected" : ""}>${PARTIES[id].shortName} · ${esc(L(PARTIES[id].fullName))}</option>`).join("")}</select>`;
  const amaran = s.player.wakil && !K.bebas ? `<p class="ket no">⚖️ ${t("kr.antilompatPendek", { k: s.player.wakil.kerusi })}</p>` : K.bebas && s.player.wakil ? `<p class="ket ok">${t("kr.bebasKekal")}</p>` : "";
  return `<section class="card"><h3 style="margin-top:0">🚪 ${t(K.bebas ? "kr.sertaiTajuk" : "kr.keluarTajuk")}</h3>
    <p class="ket">${K.bebas ? t("kr.sertaiNota") : t("kr.keluarNota", { s: C.standing, r: -C.rep, n: KR.CONFIG.SELANG_LOMPAT / 12 })}</p>${pilih}${amaran}
    ${btn("krKeluar", "", sb, ui.lompatSahkan ? t("kr.sahkan", { p: PARTIES[draf].shortName }) : t(K.bebas ? "kr.sertai" : "kr.keluar"), ui.lompatSahkan ? "btn-danger" : "")}
    ${sb ? `<p class="ket why">${t(sb, { n: KR.CONFIG.SELANG_LOMPAT - (s.meta.turn - K.lompatAkhir) })}</p>` : ""}
    <p class="ket">${t("kr.pecatNota")}</p></section>`;
}
export function bannerBebas(s) { return s.kerjaya.bebas ? `<div class="banner b-danger">${t("kr.bebasBanner", { p: PARTIES[s.player.partyId].shortName })}</div>` : ""; }

// ---------- Tab Profil ----------
function teksRiwayat(e) {
  const v = { ...e.v }; if (v.dari) v.dari = PARTIES[v.dari].shortName; if (v.ke) v.ke = PARTIES[v.ke].shortName;
  return t(e.k, v);
}
export function kadRiwayat(s) {
  const r = [...(s.riwayat || [])].reverse();
  return `<section class="card"><h3 style="margin-top:0">📜 ${t("kr.riwayat")}</h3><div class="tl">${r.map(e => `<div>${chip(e.pt)} <span class="muted">${bulanNama(e.m).slice(0, 3)} ${e.y}</span> · ${esc(teksRiwayat(e))}</div>`).join("")}</div>
    <p class="ket">${t("kr.riwayatNota")}</p></section>`;
}
export function kadKeluarga(s) {
  const K = s.kerjaya, g = KR.awalan(s), H = KR.CONFIG.HARMONI, sb = KR.bolehMasa(s);
  const ps = (g ? L(g.pasangan) + " " : "") + K.pasangan;
  const pe = K.peristiwa && KR.PERISTIWA.find(x => x.kod === K.peristiwa.kod);
  const ef = (e) => [e.rep && t("kesan.n", { t: e.rep > 0 ? "+" : "−", n: Math.abs(e.rep), nama: t("nama.rep") }), e.harmoni && t("kr.k.harmoni", { n: (e.harmoni > 0 ? "+" : "−") + Math.abs(e.harmoni) }), e.myr && t("kr.k.myr", { n: (e.myr > 0 ? "+" : "−") + Math.abs(e.myr).toLocaleString("en-MY") }), e.sprm && t("kesan.n", { t: "+", n: e.sprm, nama: t("nama.sprm") }), e.legasi && t("kr.k.legasi", { n: e.legasi }), e.ap && t("kos.ap", { n: e.ap })].filter(Boolean).join(" · ");
  const per = pe ? `<div class="usul"><b>📌 ${esc(L(pe.tajuk))}</b>
    <div class="act"><div class="row"><b>${esc(L(pe.ya_l))}</b>${btn("krPeristiwa", 'data-v="1"', KR.bolehPeristiwa(s, true), t("kj.pilih"))}</div><small class="e">${ef(pe.ya)}</small></div>
    <div class="act"><div class="row"><b>${esc(L(pe.tidak_l))}</b>${btn("krPeristiwa", 'data-v="0"', KR.bolehPeristiwa(s, false), t("kj.pilih"))}</div><small class="e">${ef(pe.tidak)}</small></div></div>` : "";
  const warna = K.harmoni >= 60 ? "var(--success)" : K.harmoni >= 30 ? "var(--warning)" : "var(--danger)";
  return `<section class="card"><h3 style="margin-top:0">🏠 ${t("kr.keluarga")}</h3>
    <div class="kv"><span>${t("kr.pasangan")}</span><b>${esc(ps)}</b></div>
    <div class="kv"><span>${t("kr.anak")}</span><b>${K.anak.map(a => `${esc(a.nama)} (${a.umur})`).join(", ")}</b></div>
    <div class="small" style="margin-top:6px">${t("kr.harmoni")} <b>${K.harmoni}</b> / 100</div><div class="meter"><i style="width:${K.harmoni}%;background:${warna}"></i></div>
    <p class="ket">${t("kr.harmoniNota", { n: -H.sibuk, a: H.skandal })}</p>${per}
    <div class="act"><div class="row"><b>👨‍👩‍👧 ${t("kr.masa")}</b>${btn("krMasa", "", sb, t("aksi.laksana"))}</div><small>${t("kos.ap", { n: H.ap })} · ${t("kj.sebulan")}</small><small class="e">${t("kr.k.harmoni", { n: "+" + H.masa })}</small>${sb === "sebab.sebulan" ? `<small class="ok">✓ ${t("sebab.sebulan")}</small>` : ""}</div></section>`;
}
export function barisProfil(s) {
  const K = s.kerjaya, g = K.gelaran.map(x => `${L(KR.GELARAN.find(y => y.kod === x.kod).awalan)} (${x.y})`).join(" · ");
  const x = [[t("kr.umur"), String(K.umur)], [t("kr.gelaran"), g || "—"]];
  if (K.bebas) x.push([t("kr.partiSejak"), `${chip(s.player.partyId)} ${t("kr.dipecat")}`]);
  return x;
}
export function kadBersara(s) {
  const K = s.kerjaya; if (K.tamat) return "";
  const sb = KR.bolehBersara(s);
  return `<section class="card"><h3 style="margin-top:0">🏁 ${t("kr.bersaraTajuk")}</h3><p class="ket">${t("kr.bersaraNota", { a: KR.CONFIG.BERSARA, b: KR.CONFIG.UMUR_MAKS })}</p>
    ${btn("krBersara", "", sb, t("kr.bersara"))}<p class="ket">${t("kr.legasiKini", { n: KR.legasi(s) })}</p></section>`;
}

export function pencapaian(s) {
  const K = s.kerjaya, x = [], pk = K.puncakKerajaan;
  if (K.pruMenang) x.push(t("kr.c.wakil", { n: K.pruMenang }));
  if (K.lompat) x.push(t("kr.c.lompat", { n: K.lompat }));
  if (pk && pk.kod === "PM") x.push(t("kr.c.pm")); else if (pk && ["MENTERI", "MB", "TPM"].includes(pk.kod)) x.push(t("kr.c.menteri"));
  if (K.harmoni >= 70) x.push(t("kr.c.harmoni"));
  if (!K.siasatan) x.push(t("kr.c.bersih"));
  if (K.gelaran.length) x.push(t("kr.c.gelaran", { g: L(KR.GELARAN.find(y => y.kod === K.gelaran[K.gelaran.length - 1].kod).awalan) }));
  return x;
}
export function kadRumusan(s) {
  const K = s.kerjaya, T = K.tamat; if (!T) return "";
  const n = T.legasi, pp = K.puncakParti, pk = K.puncakKerajaan;
  const partiSej = []; for (const e of s.riwayat || []) if (!partiSej.length || partiSej[partiSej.length - 1].pt !== e.pt) partiSej.push({ pt: e.pt, y: e.y });
  const bar = [
    [t("kr.r.kerajaan"), pk ? `${chip(pk.pt)} ${esc(L(namaJawatan(pk)))}` : "—"],
    [t("kr.r.parti"), `${chip(pp.pt)} ${esc(L(PARTIES[pp.pt].ranks[pp.idx]))}`],
    [t("kr.r.pru"), t("kr.r.pruN", { a: K.pruMenang, b: K.pruBertanding })],
    [t("kr.r.partiSej"), partiSej.map((x, i) => `${chip(x.pt)} ${x.y}${i < partiSej.length - 1 ? "–" + partiSej[i + 1].y : "–" + T.y}`).join(" · ")],
    [t("kr.gelaran"), K.gelaran.map(x => `${L(KR.GELARAN.find(y => y.kod === x.kod).awalan)} (${x.y})`).join(" · ") || "—"],
    [t("kr.r.sprm"), t("kr.r.sprmN", { n: K.siasatan })]
  ];
  return `<section class="card" style="text-align:center"><h2>🏁 ${t("kr.rumusan")}</h2><p><b>${esc(namaPenuh(s))}</b></p>
    <p class="ket">${t(`kr.sebab.${T.sebab}`, { a: "2026", b: String(T.y), u: T.umur })}</p>
    <div class="big">${t("kr.legasi", { n })}</div><p class="ket">${t(`kr.tahap.${KR.tahap(n)}`)}</p></section>
    <section class="card"><h3 style="margin-top:0">🏆 ${t("kr.puncak")}</h3>${bar.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join("")}</section>
    <section class="card"><h3 style="margin-top:0">🎖️ ${t("kr.pencapaian")}</h3><p>${pencapaian(s).map(x => `<span class="chip">${esc(x)}</span>`).join(" ") || "—"}</p>
    <div class="bar2" style="margin-top:10px">${btn("krKongsi", "", null, "📤 " + t("kr.kongsi"), "btn-primary")}${btn("krBaharu", "", null, "🔄 " + t("kr.baharu"))}</div></section>`;
}

/** Kad Rumusan sebagai imej PNG (kanvas), dimuat turun. */
export function kongsiKad(s) {
  const K = s.kerjaya, T = K.tamat, c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const g = c.getContext("2d"); g.fillStyle = "#0f172a"; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#1e293b"; g.fillRect(60, 60, 960, 1230);
  const tx = (x, y, sz, w, col = "#f8fafc", al = "center") => { g.font = `${w} ${sz}px system-ui, sans-serif`; g.fillStyle = col; g.textAlign = al; g.fillText(x, al === "center" ? 540 : 120, y); };
  tx("NUSA POLITIK 2.0", 150, 40, 800, "#38bdf8"); tx(t("kr.rumusan"), 220, 36, 600, "#94a3b8");
  tx(namaPenuh(s), 330, 58, 800); tx(t(`kr.sebab.${T.sebab}`, { a: "2026", b: String(T.y), u: T.umur }), 390, 30, 400, "#94a3b8");
  tx(t("kr.legasi", { n: T.legasi }), 520, 96, 800, "#38bdf8"); tx(t(`kr.tahap.${KR.tahap(T.legasi)}`), 580, 36, 600);
  const pk = K.puncakKerajaan, pp = K.puncakParti;
  [[t("kr.r.kerajaan"), pk ? `${L(namaJawatan(pk))} (${PARTIES[pk.pt].shortName})` : "—"], [t("kr.r.parti"), `${L(PARTIES[pp.pt].ranks[pp.idx])} (${PARTIES[pp.pt].shortName})`], [t("kr.r.pru"), t("kr.r.pruN", { a: K.pruMenang, b: K.pruBertanding })]]
    .forEach(([a, b], i) => { tx(a, 700 + i * 110, 28, 400, "#94a3b8", "left"); tx(b, 745 + i * 110, 36, 700, "#f8fafc", "left"); });
  tx(pencapaian(s).join(" · "), 1080, 28, 500, "#22c55e"); tx(t("kr.rekaan"), 1220, 24, 400, "#94a3b8");
  const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `nusa-politik-rumusan-${s.player.name.replace(/\W+/g, "-")}.png`; a.click();
}

/** Kad PRK (tab Kawasan). */
export function kadPRK(s) {
  const P = s.pru, k = P.prk, l = P.prkLalu;
  if (k && k.calon) {
    const a = PRU.anggar(s, k.calon), lbl = (x) => (x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar");
    const baris = k.calon.calon.map((x, i) => `<span class="${x.pemain ? "me" : ""}">${x.gab} · ${x.pemain ? t("kep.anda") : esc(x.nama)}</span><span class="bb"><i style="left:0;width:${Math.min(100, a.asas[i])}%;background:${PRU.GABUNGAN[x.gab].warna}"></i></span><span>${Math.round(a.asas[i])}%</span>`).join("");
    const akt = PRU.KEMPEN.map(x => `<div class="act"><div class="row"><b>${t(`pru.${x.id}`)}</b>${btn("prkKempen", `data-id="${x.id}"`, PRU.bolehKempen(s, x.id, true), t("aksi.laksana"))}</div><small>${[x.kos.myr && t("kos.myr", { n: x.kos.myr }), t("kos.ap", { n: x.kos.ap })].filter(Boolean).join(" · ")}</small><small class="e">${t("pru.k.undi", { n: x.undi })}</small></div>`).join("");
    return `<section class="card"><h2>🗳️ ${t("prk.tajuk", { k: (k.jenis === "parlimen" ? "P. " : "N. ") + k.kerusi })}</h2>
      <p class="ket">${t("prk.nota", { n: Math.max(1, PRU.PRK_BULAN - (s.meta.turn - k.mula)) })}</p><div class="sh">${baris}</div>
      <div style="margin-top:8px;font-size:.82rem"><span class="lbl ${lbl(a.peluang)}">${t(`peluang.${lbl(a.peluang)}`)}</span> ${t("pru.peluang", { p: Math.round(a.peluang * 100), a: Math.round(a.julat[0] * 100), b: Math.round(a.julat[1] * 100) })}</div>
      <h3>${t("pru.kempen")} <small class="muted">${t("kempen.mata", { n: Math.min(PRU.CONFIG.KEMPEN_MAKS, k.calon.kempen), m: PRU.CONFIG.KEMPEN_MAKS })}</small></h3>${akt}</section>`;
  }
  if (l && s.meta.turn - l.turn <= 2) {
    const rows = l.jadual.map(x => `<span class="${x.pemain ? "me" : ""}">${x.gab} · ${x.pemain ? t("kep.anda") : esc(x.nama)}</span><span>${x.undi.toLocaleString("en-MY")}</span><span>${x === l.jadual[0] ? t("kep.menang") : ""}</span>`).join("");
    return `<section class="card"><b>📊 ${t("prk.keputusan", { k: l.kerusi })}</b><div class="kep"><b>${t("kep.calon")}</b><b>${t("kep.undi")}</b><b></b>${rows}</div><p class="ket">${t("pru.majoriti", { m: l.majoriti })} · <b class="${l.menang ? "ok" : "no"}">${l.petisyen ? t("pru.petisyen") : l.menang ? t(`pru.yb.${l.jenis}`, { k: l.kerusi }) : t("pru.kalah")}</b></p></section>`;
  }
  return "";
}
