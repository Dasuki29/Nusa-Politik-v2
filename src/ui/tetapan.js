// src/ui/tetapan.js — tab Tetapan: bahasa, simpanan (eksport / import), permainan baharu.
import { PARTIES } from "../data/parties.js";
import { t, L, getLang } from "../i18n/i18n.js";
import { esc } from "./util.js";

export function renderTetapan(s, ui) {
  const opsi = Object.values(PARTIES).map(x => `<option value="${x.id}" ${x.id === (ui.partiDraf || s.player.partyId) ? "selected" : ""}>${x.shortName} · ${esc(L(x.fullName))}</option>`).join("");
  document.getElementById("panel-tetapan").innerHTML = `
    <section class="card">
      <h3>${t("tetapan.bahasa")}</h3>
      <div class="lang"><button data-act="lang" data-v="bm" class="${getLang() === "bm" ? "on" : ""}">Bahasa Melayu</button><button data-act="lang" data-v="en" class="${getLang() === "en" ? "on" : ""}">English</button></div>
      <h3>${t("simpan.tajuk")}</h3>
      <p class="muted small">${t("simpan.auto")}</p>
      <div class="row-gap"><button data-act="eksport">${t("simpan.eksport")}</button><label class="btn-file">${t("simpan.import")}<input type="file" accept="application/json,.json" data-act="import" hidden></label></div>
      ${ui.mesej ? `<p class="small ${ui.mesejOk ? "ok" : "why"}">${esc(ui.mesej)}</p>` : ""}
      <h3>${t("baharu.tajuk")}</h3>
      <label class="small muted" for="baharu-nama">${t("baharu.nama")}</label>
      <input id="baharu-nama" maxlength="40" value="${esc(ui.namaDraf ?? s.player.name)}">
      <label class="small muted" for="baharu-parti">${t("baharu.parti")}</label>
      <select id="baharu-parti">${opsi}</select>
      <button data-act="baharu" class="${ui.sahkan ? "btn-danger" : ""}" style="margin-top:8px">${ui.sahkan ? t("baharu.sahkan") : t("baharu.mula")}</button>
    </section>`;
}
