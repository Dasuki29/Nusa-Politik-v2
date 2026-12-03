// src/ui/party.js — tab Parti: enjin, Kedudukan, Pemilihan Parti, tangga pangkat, mata wang, gerak parti.
import { PARTIES } from "../data/parties.js";
import { senaraiTindakan, getActiveEngine } from "../engines/engineRouter.js";
import * as EL from "../core/election.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

function kadPemilihan(s, cfg) {
  const st = EL.status(s), n = EL.bulanLagi(s), top = cfg.ranks.length - 1, pi = s.partyInternal;
  const lbl = (x) => t(`peluang.${EL.labelPeluang(x)}`);
  let isi = "", butang = "";
  if (st.jenis === "penasihat") isi = t("pil.penasihat");
  else if (st.jenis === "had_penggal") isi = t("pil.had", { n: cfg.termLimit, jawatan: cfg.ranks[top] });
  else if (st.jenis === "pertahan") isi = st.tiadaLawan ? t("pil.tiadaLawan", { jawatan: cfg.ranks[top] }) : t("pil.pertahan", { jawatan: cfg.ranks[top], label: lbl(st.peluang) });
  else if (st.jenis === "layak") {
    isi = t("pil.layak", { jawatan: cfg.ranks[st.sasaran], s: pi.internalStanding, a: st.ambang, label: lbl(st.peluang) });
    butang = s.election.daftar ? `<span class="ok">${t("pil.didaftar")}</span>`
      : EL.tetingkapDibuka(s) ? `<button data-act="daftar" class="btn-primary">${t("pil.daftar")}</button>`
      : `<small class="muted">${t("pil.tetingkap", { n: EL.CONFIG.TETINGKAP })}</small>`;
  } else isi = t("pil.belum", { jawatan: cfg.ranks[st.sasaran], a: st.ambang, s: pi.internalStanding });
  return `<div class="banner b-acc"><b>${t("pil.tajuk")}</b> ${t("pil.dalam", { n, bulan: bulanNama(s.election.month), y: String(s.election.year) })}<br><small>${isi}</small>${butang ? `<div style="margin-top:6px">${butang}</div>` : ""}</div>`;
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

export function renderParty(s) {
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
  document.getElementById("panel-parti").innerHTML = `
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
    </section>`;
}
