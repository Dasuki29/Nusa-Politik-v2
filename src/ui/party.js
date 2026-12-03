// src/ui/party.js — tab Parti: enjin, Kedudukan, Pemilihan Parti, tangga pangkat, mata wang, gerak parti.
import { PARTIES } from "../data/parties.js";
import { senaraiTindakan, senaraiKempen, getActiveEngine } from "../engines/engineRouter.js";
import * as CT from "../core/contest.js";
import { kadMesyuarat } from "./mesyuarat.js";
import { kadTawaran, kadKeluar, bannerBebas } from "./kerjaya.js";
import * as EL from "../core/election.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

const pc = (x) => Math.round(x * 100);
/** Nama jawatan + lokaliti rekaan bagi peringkat cawangan / bahagian. */
function namaJawatan(s, cfg, i) { const r = cfg.ranks[i]; return /Cawangan|Bahagian|Cabang|Kawasan|Ranting/.test(r.bm) && i <= 2 ? `${L(r)} ${CT.lokaliti(s)}` : L(r); }
/** Jenis pemilih ikut parti & jawatan. */
function jenisPemilih(cfg, i) {
  if (cfg.id === "PKR" && i === 1) return "ahli";
  if (cfg.id === "DAP" && i >= 4) return "cec";
  if (cfg.id === "DAP" && i === 2) return "jkn";
  return "perwakilan";
}

function barisEnjin(s, cfg, st) {
  const e = s.election, pi = s.partyInternal, n = st.pertandingan ? st.pertandingan.pemilih : 0;
  switch (cfg.baseEngine) {
    case "WARLORD_MACHINE": return `<p class="ket">${t("pt.warlord", { c: Math.round((e.cenderung || 0) / 100 * n), n, a: CT.CONFIG.AYUNAN })}</p>`;
    case "CADRE_MERITOCRACY": {
      const sl = e.slate; if (!sl) return "";
      const pil = sl.pilih ? `<p class="ket">${t("pt.slate", { v: sl.pilih, k: sl.kuasa[sl.pilih] })}</p>`
        : `<p class="ket">${t("pt.pilihSlate")}</p><div class="slate">${["A", "B"].map(v => `<button data-act="slate" data-v="${v}">${t("pt.slateBtn", { v, k: sl.kuasa[v] })}</button>`).join("")}</div>`;
      return pil + `<p class="ket">${t(`pt.kader.${cfg.id}`)}</p>`;
    }
    case "ULAMAK_MOVEMENT": return `<p class="ket">${t("pt.syura", { r: pi.secondaryCurrency, n: CT.restuMin(st.sasaran) })}${e.adab ? " " + t("pt.adab", { n: -e.adab }) : ""}</p>`;
    default: return `<p class="ket">${t("pt.konsensus", { k: CT.konsensus(s), a: CT.ambangKonsensus(st.sasaran), p: -CT.CONFIG.PECAH })}</p>`;
  }
}

/** Kad pertandingan: calon, peluang + julat, baris enjin, kempen. */
function kadPertandingan(s, cfg, st) {
  const pt = st.pertandingan, top = cfg.ranks.length - 1;
  if (!pt) return `${st.konsensus ? `<p class="ket ok">${t("pt.senaraiKonsensus", { jawatan: cfg.ranks[st.sasaran], k: CT.konsensus(s) })}</p>` : ""}${kempenHTML(s, cfg)}`;
  const susun = [...pt.calon].sort((a, b) => (b.pemain - a.pemain) || (b.kekuatan - a.kekuatan));
  const papar = susun.slice(0, pt.kerusi > 1 ? 6 : 4), baki = pt.calon.length - papar.length;
  const semasa = s.player.rankIdx === top ? t("pt.penyandang") : L(cfg.ranks[s.player.rankIdx]);
  const calon = papar.map(c => c.pemain
    ? `<span class="me">${t("pt.anda", { j: semasa })}</span><span class="me">${t("pt.kekuatan", { n: c.kekuatan })}</span>`
    : `<span>${esc(c.nama)}${c.penyandang ? ` <small class="muted">${t("pt.penyandangKecil")}</small>` : ""}</span><span>${c.kekuatan}</span>`).join("");
  const lb = EL.labelPeluang(st.peluang), warna = { selesa: "var(--success)", seimbang: "var(--warning)", sukar: "var(--danger)" }[lb];
  return `<h3>${esc(namaJawatan(s, cfg, st.sasaran))} · ${t("pt.kerusi", { n: pt.kerusi, c: pt.calon.length })}</h3>
    <div class="calon">${calon}</div>${baki > 0 ? `<p class="ket">${t("pt.baki", { n: baki })}</p>` : ""}
    <div style="margin-top:8px;font-size:.82rem"><span class="lbl ${lb}">${t(`peluang.${lb}`)}</span> ${t("pt.peluang", { p: pc(st.peluang), a: pc(st.julat[0]), b: pc(st.julat[1]) })}</div>
    <div class="jb" role="img" aria-label="${t("pt.peluang", { p: pc(st.peluang), a: pc(st.julat[0]), b: pc(st.julat[1]) })}"><i style="left:${pc(st.julat[0])}%;width:${Math.max(2, pc(st.julat[1]) - pc(st.julat[0]))}%;background:${warna}"></i><b style="left:${pc(st.peluang)}%"></b></div>
    <p class="ket">${t(`pt.pemilih.${jenisPemilih(cfg, st.sasaran)}`, { n: pt.pemilih })}</p>
    ${barisEnjin(s, cfg, st)}${kempenHTML(s, cfg)}`;
}

function kempenHTML(s, cfg) {
  const ks = senaraiKempen(s); if (!ks.length) return "";
  const nm = (sb) => t(sb, { nama: sb === "sebab.primary" ? cfg.primaryCurrencyLabel : cfg.secondaryCurrencyLabel });
  return `<h3>${t("kempen.tajuk")} <small class="muted">${t("kempen.mata", { n: Math.min(CT.CONFIG.KEMPEN_MAKS, s.election.kempen || 0), m: CT.CONFIG.KEMPEN_MAKS })}</small></h3>` + ks.map(a => `
    <div class="act">
      <div class="row"><b>${t(`aksi.${a.id}`)}</b><button data-act="kempen" data-id="${a.id}" ${a.sebab ? `disabled title="${esc(nm(a.sebab))}"` : ""}>${t("aksi.laksana")}</button></div>
      <small>${t(`aksi.${a.id}.d`)}</small>
      <small>${teksKos(a.kos, cfg)}</small>
      <small class="e">${teksKesanKempen(a.effect, cfg, s)}</small>
      ${a.sebab ? `<small class="why">${esc(nm(a.sebab))}</small>` : ""}
    </div>`).join("");
}
function teksKesanKempen(e, cfg, s) {
  const top = cfg.ranks.length - 1, x = [], n = cfg.pemilih[Math.min(top, s.player.rankIdx + (s.player.rankIdx === top ? 0 : 1))] || 0;
  if (e.cenderung) x.push(t("kesan.cenderung", { n: Math.round(e.cenderung / 100 * n) }));
  if (e.slate) x.push(t("kesan.slate", { n: e.slate }));
  if (e.kempen) x.push(t("kesan.kempen", { n: e.kempen }));
  if (e.secondary) x.push(t("kesan.n", { t: "+", n: e.secondary, nama: cfg.secondaryCurrencyLabel }));
  if (e.rep) x.push(t("kesan.n", { t: "+", n: e.rep, nama: t("nama.rep") }));
  if (e.sprm) x.push(t("kesan.n", { t: "+", n: e.sprm, nama: t("nama.sprm") }));
  return x.join(" · ");
}

function kadPemilihan(s, cfg) {
  const st = EL.status(s), n = EL.bulanLagi(s), top = cfg.ranks.length - 1, pi = s.partyInternal;
  const lbl = (x) => t(`peluang.${EL.labelPeluang(x)}`);
  let isi = "", butang = "", kad = "";
  if (st.jenis === "bebas") isi = t("kr.bebasPil");
  else if (st.jenis === "penasihat") isi = t("pil.penasihat");
  else if (st.jenis === "had_penggal") isi = t("pil.had", { n: cfg.termLimit, jawatan: cfg.ranks[top] });
  else if (st.jenis === "tapisan") isi = t("pil.tapisan", { jawatan: cfg.ranks[st.sasaran], n: st.restu, r: pi.secondaryCurrency });
  else if (st.jenis === "pertahan") { isi = st.tiadaLawan ? t("pil.tiadaLawan", { jawatan: cfg.ranks[top] }) : t("pil.pertahan", { jawatan: cfg.ranks[top], label: lbl(st.peluang) }); if (EL.tetingkapDibuka(s)) kad = kadPertandingan(s, cfg, st); }
  else if (st.jenis === "layak") {
    if (s.election.daftar) kad = kadPertandingan(s, cfg, st);
    else {
      isi = st.konsensus ? t("pil.layakKonsensus", { jawatan: cfg.ranks[st.sasaran] }) : t("pil.layak", { jawatan: cfg.ranks[st.sasaran], s: pi.internalStanding, a: st.ambang, label: lbl(st.peluang) });
      butang = EL.tetingkapDibuka(s) ? `<button data-act="daftar" class="btn-primary">${t("pil.daftar")}</button>` : `<small class="muted">${t("pil.tetingkap", { n: EL.CONFIG.TETINGKAP })}</small>`;
    }
  } else isi = t("pil.belum", { jawatan: cfg.ranks[st.sasaran], a: st.ambang, s: pi.internalStanding });
  const didaftar = s.election.daftar ? ` · <span class="ok">${t("pil.didaftar")}</span>` : "";
  return `<div class="banner b-acc"><b>${t("pil.tajuk")}</b> ${t("pil.dalam", { n, bulan: bulanNama(s.election.month), y: String(s.election.year) })}${didaftar}${isi ? `<br><small>${isi}</small>` : ""}${butang ? `<div style="margin-top:6px">${butang}</div>` : ""}</div>${kad}`;
}

/** Kad keputusan pemilihan terakhir. */
function kadKeputusan(s, cfg) {
  const k = s.keputusan; if (!k) return "";
  const j = namaJawatan(s, cfg, k.jawatan);
  if (!k.calon.length) return `<section class="card"><b>${t("kep.tajuk", { j, y: String(k.tahun) })}</b><p class="ket ok">${t(k.tiadaLawan ? "kep.tiadaLawan" : "kep.konsensus")}</p></section>`;
  const baris = k.calon.map(c => { const kl = c.pemain ? (c.menang ? "w me" : "me") : c.menang ? "w" : ""; return `<span class="${kl}">${c.pemain ? t("kep.anda") : esc(c.nama)}</span><span class="${kl}">${c.undi.toLocaleString()}</span><span class="${kl}">${c.menang ? t("kep.menang") : ""}</span>`; }).join("");
  return `<section class="card"><b>${t("kep.tajuk", { j, y: String(k.tahun) })}</b>
    <div class="kep"><b>${t("kep.calon")}</b><b>${t("kep.undi")}</b><b></b>${baris}</div>
    <p class="ket">${t("kep.kaki", { n: k.pemilih, k: k.kerusi, c: k.bilCalon })}</p></section>`;
}

/** Barisan pimpinan parti (NPC rekaan + pemain). */
function kadPimpinan(s, cfg) {
  const P = s.pimpinan; if (!P) return "";
  const nm = (x) => x === s.player.name ? t("kep.anda") : esc(x);
  return `<section class="card"><b>${t("pimp.tajuk", { parti: cfg.shortName })}</b>
    <p class="small" style="margin-top:6px">${esc(L(cfg.ranks[5]))}: ${nm(P.presiden)} · ${esc(L(cfg.ranks[4]))}: ${nm(P.timbalan)} · ${esc(L(cfg.ranks[3]))}: ${t("pimp.kerusi", { n: cfg.kerusi[3] })}</p>
    <p class="ket">${t("pimp.rekaan")}</p></section>`;
}

function tangga(s, cfg) {
  const p = s.player, top = cfg.ranks.length - 1, pi = s.partyInternal;
  return `<div class="tangga">${cfg.ranks.map((r, i) => {
    let kls = "", ket = "";
    if (i < p.rankIdx) ket = "✓";
    else if (i === p.rankIdx && !p.adviser) { kls = "ini"; ket = i === top ? (cfg.termLimit ? t("tangga.penggalHad", { n: p.termsServed, h: cfg.termLimit }) : t("tangga.penggal", { n: p.termsServed })) : t("tangga.semasa"); }
    else if (i === p.rankIdx + 1 && pi.internalStanding >= EL.CONFIG.AMBANG[i]) { kls = "lyk"; ket = t("tangga.layak"); }
    else if (i > p.rankIdx) ket = t("tangga.perlu", { a: EL.CONFIG.AMBANG[i] });
    if (p.adviser && i === top) ket = "✓";
    return `<div class="${kls}" style="${kls === "ini" ? `border-color:${cfg.color}` : ""}"><span>${i + 1}. ${esc(L(r))}</span><span>${ket}</span></div>`;
  }).join("")}</div>`;
}

function teksKos(k, cfg) {
  const x = [];
  if (k.myr) x.push(t("kos.myr", { n: k.myr }));
  if (k.primary) x.push(t("kos.mw", { n: k.primary, nama: cfg.primaryCurrencyLabel }));
  if (k.secondary) x.push(t("kos.mw", { n: k.secondary, nama: cfg.secondaryCurrencyLabel }));
  if (k.ap) x.push(t("kos.ap", { n: k.ap }));
  return x.join(" · ");
}
function teksKesan(e, cfg) {
  const nm = { primary: cfg.primaryCurrencyLabel, secondary: cfg.secondaryCurrencyLabel, standing: t("nama.standing"), rep: t("nama.rep"), sprm: t("nama.sprm") };
  return Object.keys(nm).filter(k => e[k]).map(k => t("kesan.n", { t: e[k] > 0 ? "+" : "−", n: Math.abs(e[k]), nama: nm[k] })).join(" · ");
}

export function renderParty(s, ui = {}) {
  const cfg = PARTIES[s.player.partyId], pi = s.partyInternal, R = getActiveEngine().REFILL;
  const aksi = senaraiTindakan(s).map(a => `
    <div class="act">
      <div class="row"><b>${t(`aksi.${a.id}`)}</b><button data-act="aksi" data-id="${a.id}" ${a.sebab ? `disabled title="${esc(t(a.sebab, { nama: a.sebab === "sebab.primary" ? cfg.primaryCurrencyLabel : cfg.secondaryCurrencyLabel }))}"` : ""}>${t("aksi.laksana")}</button></div>
      <small>${t(`aksi.${a.id}.d`)}</small>
      <small>${teksKos(a.kos, cfg)}</small>
      <small class="e">${teksKesan(a.effect, cfg)}</small>
      ${a.sebab ? `<small class="why">${esc(t(a.sebab, { nama: a.sebab === "sebab.primary" ? cfg.primaryCurrencyLabel : cfg.secondaryCurrencyLabel }))}</small>` : ""}
    </div>`).join("");
  const larang = cfg.lockedActions.length ? t("larang.tajuk", { senarai: cfg.lockedActions.map(x => t(`larang.${x}`)).join(" · ") }) : t("larang.tiada");
  document.getElementById("panel-parti").innerHTML = `${bannerBebas(s)}${kadTawaran(s)}${kadMesyuarat(s, ui)}
    <section class="card">
      <div class="row"><b style="color:${cfg.color}">${cfg.shortName} · ${t(`enjin.${cfg.baseEngine}`)}</b><span class="stat-pill">${t("party.kedudukan")} <strong>${pi.internalStanding}</strong></span></div>
      ${kadPemilihan(s, cfg)}
      ${tangga(s, cfg)}
      <div class="mw">
        <span class="stat-pill">${esc(L(cfg.primaryCurrencyLabel))} <strong>${pi.primaryCurrency}</strong> <small class="ok">${t("mw.isi", { n: R.primary })}</small></span>
        <span class="stat-pill">${esc(L(cfg.secondaryCurrencyLabel))} <strong>${pi.secondaryCurrency}</strong> <small class="ok">${t("mw.isi", { n: R.secondary })}</small></span>
      </div>
      <h3>${t("aksi.tajuk")}</h3>
      ${aksi}
      <p class="muted small">${larang}</p>
    </section>${kadKeputusan(s, cfg)}${kadPimpinan(s, cfg)}${kadKeluar(s, ui)}`;
}
