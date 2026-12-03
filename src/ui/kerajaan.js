// src/ui/kerajaan.js — Fasa 5: tab Kerajaan (lantikan, kementerian, Dewan, Perdana Menteri).
import * as KJ from "../core/kerajaan.js";
import { GABUNGAN } from "../data/pru.js";
import { t, L, bulanNama } from "../i18n/i18n.js";
import { esc } from "./util.js";

const pc = (x) => Math.round(x * 100);
const lbl = (x) => (x >= 0.7 ? "selesa" : x >= 0.3 ? "seimbang" : "sukar");
const btn = (act, attrs, sb, label) => `<button data-act="${act}" ${attrs} ${sb ? `disabled title="${esc(t(sb))}"` : ""}>${label}</button>`;
const kesan = (e) => Object.entries(e).filter(([k]) => k !== "ap" && k !== "bajet").map(([k, v]) => t(`kj.k.${k}`, { n: (v > 0 ? "+" : "−") + Math.abs(v) })).join(" · ");
const meter = (n) => `<div class="meter"><i style="width:${n}%;background:${n >= 60 ? "var(--success)" : n >= 35 ? "var(--warning)" : "var(--danger)"}"></i></div>`;

function kadDewan(s) {
  const a = s.kerajaan.dewan.aktif; if (!a) return "";
  const sq = a.soalan, C = KJ.CONFIG.SOALAN[sq.peranan];
  const soal = sq.pilihan ? `<p class="pilihan">${t(`kj.sq.${sq.peranan}.${sq.pilihan}`)}</p>`
    : `<div class="bar2">${Object.keys(C).map(k => btn("kjSoalan", `data-id="${k}"`, KJ.bolehSoalan(s, k), t(`kj.sq.${sq.peranan}.${k}`) + (C[k].ap ? ` · ${C[k].ap} AP` : ""))).join("")}</div>
       <p class="ket" style="color:var(--accent)">${Object.keys(C).map(k => `${t(`kj.sq.${sq.peranan}.${k}`)}: ${kesan(C[k])}`).join(" · ")}</p>`;
  const ruu = a.ruu.map((r, i) => {
    const d = KJ.cariRUU(r.id), j = KJ.jangkaUndi(s, r), wp = KJ.whip(s, r);
    let bawah;
    if (r.pilihan) bawah = `<p class="pilihan">${r.bentang ? t("kj.ruu.dibentang") : t("kj.ruu.anda", { d: t(`kj.ruu.p.${r.pilihan}`) })}${r.pilihan !== "tidak" && r.pilihan !== wp ? ` · <span class="no">${t("kj.ruu.ingkar")}</span>` : ""}</p>`;
    else bawah = `<div class="bar2">${KJ.bolehBentang(s, i) !== "sebab.tiada" ? btn("kjBentang", `data-i="${i}"`, KJ.bolehBentang(s, i), t("kj.ruu.bentang", { n: KJ.CONFIG.BENTANG.ap })) : ""}${btn("kjUndi", `data-i="${i}" data-v="sokong"`, null, t("ms.b.sokong"))}${btn("kjUndi", `data-i="${i}" data-v="bantah"`, null, t("ms.b.bantah"))}${btn("kjUndi", `data-i="${i}" data-v="tidak"`, null, t("kj.ruu.tidakHadir"))}</div>`;
    const lobi = r.lobi ? `<small class="ok">✓ ${t("kj.ruu.dilobi")}</small>` : btn("kjLobi", `data-i="${i}"`, KJ.bolehLobi(s, i), t("kj.ruu.lobi", { n: KJ.CONFIG.LOBI.myr.toLocaleString("en-MY"), u: KJ.CONFIG.LOBI.undi }));
    return `<div class="usul"><div class="row"><b>📜 ${esc(L(d.tajuk))}</b><span class="tag">${t(d.kerajaan ? "kj.ruu.kerajaan" : "kj.ruu.persendirian")}</span></div>
      <p class="ket">${t("kj.ruu.jangka", { a: j.sokong, b: j.jumlah, c: j.perlu, l: t(`peluang.${lbl(j.peluang)}`) })} · ${t("kj.ruu.whip", { w: t(`kj.ruu.p.${wp}`) })}</p>
      ${bawah}<div style="margin-top:6px">${lobi}</div></div>`;
  }).join("");
  return `<section class="card"><h2>🏛️ ${t(a.badan === "parlimen" ? "kj.dewanRakyat" : "kj.dun", { n: a.sidang, y: String(a.tahun) })}</h2>
    <p class="ket">${t("kj.dewan.intro", { w: KJ.CONFIG.INGKAR.had })}</p>
    <div class="usul"><div class="row"><b>🎤 ${t("kj.waktuPertanyaan")}</b><span class="tag">${t(`kj.sq.${sq.peranan}`)}</span></div><p class="ket">“${esc(L(KJ.SOALAN[sq.idx]))}”</p>${soal}</div>
    ${ruu}<p class="ket">${t("kj.dewan.tutup")}</p></section>`;
}

function kadKerajaan(s) {
  const k = s.kerajaan, j = k.jawatan, w = s.player.wakil, kr = s.parliament.majoritySeats;
  const pm = k.pm.pemain ? t("kep.anda") : esc(k.pm.nama);
  const baris = [
    [t("kj.pm"), `${pm} (${k.pm.gab})`],
    [t("kj.gabungan"), `${k.kerajaan.join(" + ")} · ${t("kj.kerusi", { n: kr })}`],
    [t("kj.negeri"), k.negeri ? L(GABUNGAN[k.negeri].nama) : t("kj.belumPRU")],
    [t("kj.jawatanAnda"), j ? `<span style="color:var(--accent)">${esc(L(KJ.namaJawatan(j)))}</span>` : w ? t("kj.backbench") : t("kj.bukanWakil")]
  ];
  if (j && j.kod !== "PM") baris.push([t("kj.kepercayaan"), `${k.kepercayaan} / 100`]);
  const nota = j && j.kod !== "PM" && k.rombakan ? `<p class="ket">${t("kj.rombakan", { b: bulanNama(k.rombakan.m), y: String(k.rombakan.y), g: KJ.CONFIG.GUGUR, m: KJ.CONFIG.MENTERI_PERCAYA })}</p>` : !w ? `<p class="ket">${t("kj.perluWakil")}</p>` : "";
  return `<section class="card"><h2>🇲🇾 ${t("kj.tajuk")}</h2>${baris.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join("")}${nota}</section>`;
}

function kadKementerian(s) {
  const k = s.kerajaan, j = k.jawatan; if (!j || j.kod === "PM") return "";
  const kem = j.kem && KJ.cariKem(j.kem), isu = k.isu && KJ.ISU.find(i => i.kod === k.isu.kod);
  const pil = isu ? (k.isu.selesai ? `<p class="pilihan">✓ ${esc(L(isu.p[["populis", "teknokrat", "naungan"].indexOf(k.isu.selesai)]))}</p>`
    : ["populis", "teknokrat", "naungan"].map((x, i) => { const e = KJ.PILIHAN[x], sb = KJ.bolehIsu(s, x);
      const kos = [e.ap && t("kos.ap", { n: e.ap }), e.bajet && t("kj.bajetKos", { n: -e.bajet })].filter(Boolean).join(" · ") || "—";
      return `<div class="act"><div class="row"><b>${esc(L(isu.p[i]))}</b>${btn("kjIsu", `data-id="${x}"`, sb, t("kj.pilih"))}</div><small>${kos}</small><small class="e">${kesan(e)}</small></div>`; }).join("")) : "";
  const sbL = KJ.bolehLawatan(s);
  return `<section class="card"><div class="row"><b>${kem ? `${kem.ikon} ${t(j.kod === "EXCO" ? "kj.jabatan" : "kj.kementerian", { k: L(kem.nama) })}` : `🏢 ${esc(L(KJ.namaJawatan(j)))}`}</b><span class="tag">${t("kj.prestasi")} ${k.prestasi}</span></div>${meter(k.prestasi)}
    <p class="ket">${t("kj.bajet", { n: k.bajet.toLocaleString("en-MY"), a: s.parliament.pmApproval })}</p>
    ${isu ? `<div class="usul"><div class="row"><b>📌 ${esc(L(isu.tajuk))}</b><span class="tag">${t("kj.isuBulan")}</span></div>${pil}<p class="ket">${t("kj.isuAbai")}</p></div>` : ""}
    <div class="act"><div class="row"><b>📝 ${t("kj.lawatan")}</b>${btn("kjLawatan", "", sbL, t("aksi.laksana"))}</div><small>${t("kos.ap", { n: KJ.CONFIG.LAWATAN.ap })} · ${t("kj.sebulan")}</small><small class="e">${kesan({ prestasi: KJ.CONFIG.LAWATAN.prestasi, kepercayaan: KJ.CONFIG.LAWATAN.kepercayaan })}</small>${sbL === "sebab.sebulan" ? `<small class="ok">✓ ${t("sebab.sebulan")}</small>` : ""}</div></section>`;
}

function kadPM(s) {
  const k = s.kerajaan; if (!k.jawatan || k.jawatan.kod !== "PM") return "";
  const P = KJ.CONFIG.PM, a = s.parliament.pmApproval;
  const akt = ["PENUHI", "ROMBAK", "BUBAR"].map(id => { const sb = KJ.bolehPM(s, id), e = P[id];
    return `<div class="act"><div class="row"><b>${t(`kj.pm.${id}`)}</b>${btn("kjPM", `data-id="${id}"`, sb, t("aksi.laksana"))}</div><small>${id === "BUBAR" ? t("kj.pm.BUBAR.s", { n: P.BUBAR_SELEPAS / 12 }) : t("kos.ap", { n: e.ap }) + (id === "ROMBAK" ? " · " + t("kj.setahun") : "")}</small><small class="e">${id === "BUBAR" ? t("kj.pm.BUBAR.e") : kesan({ kestabilan: e.kestabilan, kelulusan: e.kelulusan })}</small>${sb && sb !== "sebab.tiada" && sb !== "sebab.ap" ? `<small class="why">${t(sb)}</small>` : ""}</div>`; }).join("");
  return `<section class="card"><h2>👑 ${t("kj.pejabatPM")}</h2>
    <div class="small">${t("kj.kelulusan")} <b>${a}%</b></div>${meter(a)}
    <div class="small" style="margin-top:6px">${t("kj.kestabilan")} <b>${k.kestabilan}</b> / 100</div>${meter(k.kestabilan)}
    <p class="ket">${t("kj.pm.nota", { n: P.jatuhAmbang, s: P.susut })}</p>${akt}</section>`;
}

function kadLaluan(s) {
  const j = s.kerajaan.jawatan, w = s.player.wakil, tahap = !w ? -1 : !j ? 0 : { TM: 1, EXCO: 1, MENTERI: 2, MB: 2, TPM: 3, PM: 4 }[j.kod];
  const rows = ["wakil", "tm", "menteri", "tpm", "pm"].map((x, i) => `<div class="${i === tahap ? "ini" : ""}"><span>${t(`kj.l.${x}`)}</span><span>${i < tahap ? "✓" : i === tahap ? t("tangga.semasa") : t(`kj.l.${x}.s`)}</span></div>`).join("");
  return `<section class="card"><h3 style="margin-top:0">📈 ${t("kj.laluan")}</h3><div class="tangga">${rows}</div></section>`;
}

function kadLalu(s) {
  const l = s.kerajaan.dewan.lalu; if (!l) return "";
  const b = l.ruu.map(r => `<p class="ket"><span class="${r.lulus ? "ok" : "no"}">${r.lulus ? "✓ " + t("ms.lulus") : "✗ " + t("ms.ditolak")}</span> · ${esc(L(KJ.cariRUU(r.id).tajuk))} · ${r.sokong}/${r.perlu} · ${t(`kj.ruu.p.${r.pilihan}`)}${r.ingkar ? ` · <span class="no">${t("kj.ruu.ingkar")}</span>` : ""}</p>`).join("");
  return `<section class="card"><details><summary class="small">${t(l.badan === "parlimen" ? "kj.dewanRakyat" : "kj.dun", { n: l.sidang, y: String(l.tahun) })}</summary>${b}</details></section>`;
}

export function renderKerajaan(s) {
  document.getElementById("panel-kerajaan").innerHTML = kadDewan(s) + kadPM(s) + kadKerajaan(s) + kadKementerian(s) + kadLaluan(s) + kadLalu(s);
}

/** Sepanduk HUD Fasa 5. */
export function sepandukKJ(s) {
  const k = s.kerajaan;
  if (s.pru.nasional && s.pru.nasional.turn === s.meta.turn && k.jawatan) return t("kj.b.lantik", { j: L(KJ.namaJawatan(k.jawatan)) });
  if (k.dewan.aktif) return t(k.dewan.aktif.badan === "parlimen" ? "kj.b.dewan" : "kj.b.dun");
  return "";
}
