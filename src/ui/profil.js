// src/ui/profil.js — tab Profil.
import { PARTIES } from "../data/parties.js";
import { t, L } from "../i18n/i18n.js";
import { esc } from "./util.js";
import { barisProfil, kadKeluarga, kadRiwayat, kadBersara, kadRumusan, namaPenuh } from "./kerjaya.js";

export function renderProfil(s) {
  const p = s.player, cfg = PARTIES[p.partyId];
  const baris = [
    [t("profil.nama"), esc(namaPenuh(s))],
    ...barisProfil(s),
    [t("profil.parti"), `${cfg.shortName} · ${esc(L(cfg.fullName))}`],
    [t("profil.gabungan"), cfg.coalition],
    [t("profil.pangkat"), p.adviser ? t("pangkat.penasihat") : esc(L(cfg.ranks[p.rankIdx]))],
    [t("profil.penggal"), String(p.termsServed)],
    [t("profil.wakil"), p.wakil ? t(`pru.yb.${p.wakil.jenis}`, { k: esc(p.wakil.kerusi) }) : t("profil.bukanWakil")],
    [t("profil.dana"), `RM ${p.personalFunds.toLocaleString("en-MY")}`],
    [t("profil.rep"), `${p.reputation}%`],
    [t("profil.sprm"), `${p.sprmHeat}%`],
    [t("profil.enjin"), t(`enjin.${cfg.baseEngine}`)],
    [t("profil.sistem"), esc(L(cfg.internalElectionLabel))],
    [t("profil.hadPenggal"), cfg.termLimit ? String(cfg.termLimit) : t("profil.tiadaHad")]
  ];
  document.getElementById("panel-profil").innerHTML = `${kadRumusan(s)}<section class="card">
    ${baris.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join("")}
    <div class="constitution-box"><b>${t("profil.perlembagaan")}: ${esc(L(cfg.constitutionTitle))}</b><br>${esc(L(cfg.constitutionSummary))}</div>
  </section>${kadKeluarga(s)}${kadRiwayat(s)}${kadBersara(s)}`;
}
