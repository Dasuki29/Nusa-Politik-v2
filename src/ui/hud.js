// src/ui/hud.js — kepala: tarikh, AP, dana, reputasi, Panas SPRM, bulan seterusnya, amaran SPRM.
import { t, bulanNama, getLang } from "../i18n/i18n.js";
import { risikoSiasatan, CONFIG as TC } from "../core/turn.js";
import { pct } from "./util.js";
import { sepandukPRU } from "./pru.js";
import { sepandukKJ } from "./kerajaan.js";
import { t as _t } from "../i18n/i18n.js";

const ringkasRM = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "j" : n >= 1000 ? Math.round(n / 1000) + "k" : String(n));

export function renderHud(s) {
  const p = s.player, h = p.sprmHeat, warna = h >= TC.SPRM.TAHAN ? "var(--danger)" : h >= TC.SPRM.SIASAT ? "var(--warning)" : "var(--accent)";
  document.getElementById("hud").innerHTML = `
    <div class="row">
      <div><b class="logo">NUSA POLITIK <span>2.0</span></b><br><small class="muted">${t("hud.tarikh", { bulan: bulanNama(s.meta.monthIdx), y: String(s.meta.year), n: s.meta.turn })}</small></div>
      <div style="display:flex;align-items:center"><div class="lang" role="group" aria-label="${t("tetapan.bahasa")}">
        <button data-act="lang" data-v="bm" class="${getLang() === "bm" ? "on" : ""}">BM</button><button data-act="lang" data-v="en" class="${getLang() === "en" ? "on" : ""}">EN</button>
      </div>
      <button data-act="tab" data-v="tetapan" class="gear" aria-label="${t("tab.tetapan")}" title="${t("tab.tetapan")}">⚙️</button></div>
    </div>
    <div class="pills">
      <div class="stat-pill">${t("hud.ap")} <strong>${p.ap}/${p.apMax}</strong></div>
      <div class="stat-pill">💰 <strong>RM ${ringkasRM(p.personalFunds)}</strong></div>
      <div class="stat-pill">${t("hud.rep")} <strong>${p.reputation}%</strong></div>
    </div>
    <div class="sprm">${t("hud.sprm")} <b style="color:${warna}">${h}%</b><div class="meter"><i style="width:${h}%;background:${warna}"></i></div></div>
    ${s.kerjaya && s.kerjaya.tamat ? `<div class="banner b-acc" data-act="tab" data-v="profil" style="cursor:pointer">${_t("kr.b.tamat")}</div>` : s.kerjaya && s.kerjaya.tawaran ? `<div class="banner b-warn" data-act="tab" data-v="parti" style="cursor:pointer">${_t("kr.b.tawaran", { p: s.kerjaya.tawaran.parti })}</div>` : s.pru.prk ? `<div class="banner b-warn" data-act="tab" data-v="kawasan" style="cursor:pointer">${_t("kr.b.prk", { k: s.pru.prk.kerusi })}</div>` : sepandukPRU(s) ? `<div class="banner b-warn" data-act="tab" data-v="kawasan" style="cursor:pointer">${sepandukPRU(s)}</div>` : sepandukKJ(s) ? `<div class="banner b-acc" data-act="tab" data-v="kerajaan" style="cursor:pointer">${sepandukKJ(s)}</div>` : ""}
    <button data-act="next" class="btn-primary btn-block" ${s.kerjaya && s.kerjaya.tamat ? "disabled" : ""}>${t("btn.next")}</button>`;
  const am = document.getElementById("amaran");
  if (h >= TC.SPRM.TAHAN) { am.hidden = false; am.className = "banner b-danger"; am.textContent = t("sprm.bahaya", { h }); }
  else if (h >= TC.SPRM.SIASAT) { am.hidden = false; am.className = "banner b-warn"; am.textContent = t("sprm.amaran", { h, r: pct(risikoSiasatan(h)) }); }
  else { am.hidden = true; }
}
