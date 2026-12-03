// src/main.js — Nusa Politik 2.0 (Fasa 6: Kerjaya). Kitaran: tindakan (AP) -> Bulan Seterusnya -> Pemilihan Parti setiap 3 tahun.
import { store } from "./core/store.js";
import { bulanSeterusnya } from "./core/turn.js";
import * as EL from "./core/election.js";
import { executePartyAction, executeKempen, pilihSlate } from "./engines/engineRouter.js";
import { setLang, getLang, t } from "./i18n/i18n.js";
import { renderHud } from "./ui/hud.js";
import { renderParty } from "./ui/party.js";
import { renderKronik } from "./ui/kronik.js";
import { renderKawasan } from "./ui/kawasan.js";
import { renderKerajaan } from "./ui/kerajaan.js";
import * as KJ from "./core/kerajaan.js";
import * as KR from "./core/kerjaya.js";
import * as PRU2 from "./core/pru.js";
import { kongsiKad } from "./ui/kerjaya.js";
import * as MS from "./core/mesyuarat.js";
import * as KW from "./core/kawasan.js";
import * as PRU from "./core/pru.js";
import { renderProfil } from "./ui/profil.js";
import { renderTetapan } from "./ui/tetapan.js";

const TAB = ["parti", "kawasan", "kerajaan", "kronik", "profil", "tetapan"];
const NAV = ["parti", "kawasan", "kerajaan", "kronik", "profil"];   // Tetapan: butang ⚙️ dalam HUD
const ui = { tab: "parti", sahkan: false, mesej: "", mesejOk: true, namaDraf: null, partiDraf: null, msDraf: {}, lompatDraf: null, lompatSahkan: false };

function lukisTab() {
  TAB.forEach(id => { document.getElementById(`panel-${id}`).hidden = id !== ui.tab; });
  document.getElementById("tabs").innerHTML = NAV.map(id => `<button data-act="tab" data-v="${id}" class="${id === ui.tab ? "on" : ""}" aria-current="${id === ui.tab}">${{ parti: "🏛️", kawasan: "📍", kerajaan: "🇲🇾", kronik: "📰", profil: "👤", tetapan: "⚙️" }[id]}<br>${t(`tab.${id}`)}</button>`).join("");
}

function lukis(s = store.getState()) {
  document.title = `Nusa Politik 2.0 — ${t("app.subtajuk")}`;
  renderHud(s); renderParty(s, ui); renderKawasan(s); renderKerajaan(s); renderKronik(s); renderProfil(s); renderTetapan(s, ui); lukisTab();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
  const act = b.dataset.act;
  if (act !== "baharu") ui.sahkan = false;
  if (act !== "krKeluar") ui.lompatSahkan = false;
  if (act === "next") { ui.msDraf = {}; store.update(s => bulanSeterusnya(s)); }
  else if (act === "aksi") executePartyAction(b.dataset.id);
  else if (act === "ms") { const i = +b.dataset.i; store.update(s => MS.pilih(s, i, b.dataset.r, b.dataset.d || "sokong")); delete ui.msDraf[i]; lukis(); }
  else if (act === "msDraf") { ui.msDraf[b.dataset.i] = b.dataset.v || undefined; lukis(); }
  else if (act === "isu") store.update(s => KW[{ selesai: "selesai", bawa: "bawa", abai: "abai" }[b.dataset.v]](s, b.dataset.id));
  else if (act === "krTerima") store.update(s => KR.terimaTawaran(s));
  else if (act === "krTolak") store.update(s => KR.tolakTawaran(s));
  else if (act === "krKeluar") {
    const el = document.getElementById("lompat-parti"); ui.lompatDraf = el ? el.value : ui.lompatDraf;
    if (!ui.lompatSahkan) { ui.lompatSahkan = true; lukis(); return; }
    ui.lompatSahkan = false; const v = ui.lompatDraf; ui.lompatDraf = null; store.update(s => KR.lompat(s, v));
  }
  else if (act === "krMasa") store.update(s => KR.masaKeluarga(s));
  else if (act === "krPeristiwa") store.update(s => KR.jawabPeristiwa(s, b.dataset.v === "1"));
  else if (act === "krBersara") store.update(s => KR.bersara(s));
  else if (act === "krKongsi") kongsiKad(store.getState());
  else if (act === "krBaharu") { ui.tab = "tetapan"; lukis(); }
  else if (act === "prkKempen") store.update(s => PRU2.kempen(s, b.dataset.id, true));
  else if (act === "kjIsu") store.update(s => KJ.pilihIsu(s, b.dataset.id));
  else if (act === "kjLawatan") store.update(s => KJ.lawatan(s));
  else if (act === "kjPM") store.update(s => KJ.tindakanPM(s, b.dataset.id));
  else if (act === "kjSoalan") store.update(s => KJ.soalan(s, b.dataset.id));
  else if (act === "kjBentang") store.update(s => KJ.bentang(s, +b.dataset.i));
  else if (act === "kjLobi") store.update(s => KJ.lobi(s, +b.dataset.i));
  else if (act === "kjUndi") store.update(s => KJ.undi(s, +b.dataset.i, b.dataset.v));
  else if (act === "pruPilih") store.update(s => PRU.pilih(s, b.dataset.id));
  else if (act === "pruMohon") store.update(s => PRU.mohon(s));
  else if (act === "pruTindak") store.update(s => PRU.pencalonan(s, b.dataset.id));
  else if (act === "pruKempen") store.update(s => PRU.kempen(s, b.dataset.id));
  else if (act === "aktiviti") store.update(s => KW.aktiviti(s, b.dataset.id));
  else if (act === "kempen") executeKempen(b.dataset.id);
  else if (act === "slate") pilihSlate(b.dataset.v);
  else if (act === "daftar") store.update(s => EL.daftar(s));
  else if (act === "tab") { ui.tab = b.dataset.v; ui.mesej = ""; lukis(); window.scrollTo(0, 0); }
  else if (act === "lang") { setLang(b.dataset.v); lukis(); }
  else if (act === "eksport") {
    const a = document.createElement("a"), s = store.getState();
    a.href = URL.createObjectURL(new Blob([store.eksport()], { type: "application/json" }));
    a.download = `nusa-politik-2-${s.player.partyId}-${s.meta.year}-${s.meta.monthIdx + 1}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } else if (act === "baharu") {
    ui.namaDraf = document.getElementById("baharu-nama").value;
    if (!ui.sahkan) { ui.sahkan = true; lukis(); return; }
    const nama = (ui.namaDraf || "").trim() || "Ahmad Razak", parti = document.getElementById("baharu-parti").value;
    ui.sahkan = false; ui.namaDraf = null; ui.partiDraf = null; ui.msDraf = {}; ui.tab = "parti"; store.baharu(parti, nama);
  }
});

document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "lompat-parti") { ui.lompatDraf = el.value; ui.lompatSahkan = false; lukis(); return; }
  if (el.id === "baharu-parti") { ui.partiDraf = el.value; ui.sahkan = false; lukis(); return; }
  if (el.dataset && el.dataset.act === "import" && el.files && el.files[0]) {
    el.files[0].text().then(tx => { const ok = store.importJSON(tx); ui.mesej = t(ok ? "simpan.importOk" : "simpan.importGagal"); ui.mesejOk = ok; lukis(); });
  }
});
document.addEventListener("input", (e) => { if (e.target.id === "baharu-nama") ui.namaDraf = e.target.value; });

store.subscribe(lukis);
setLang(getLang());
lukis();
