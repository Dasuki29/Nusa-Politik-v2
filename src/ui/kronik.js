// src/ui/kronik.js — tab Kronik: berita dalam bahasa semasa.
import { t, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

export function renderKronik(s) {
  const el = document.getElementById("panel-kronik");
  const isi = s.newsFeed.length ? s.newsFeed.map(b => {
    const v = { ...b.v }; if (v.mi != null) v.bulan = bulanNama(v.mi);
    return `<div class="news-item"><span class="muted">#${b.turn}</span> ${esc(t(b.k, v))}</div>`;
  }).join("") : `<p class="muted">${t("kronik.kosong")}</p>`;
  el.innerHTML = `<section class="card"><h2>${t("kronik.tajuk")}</h2>${isi}</section>`;
}
