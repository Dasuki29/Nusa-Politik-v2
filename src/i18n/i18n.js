// src/i18n/i18n.js — Fasa 1: BM (lalai) + EN.
// t(kunci, pembolehubah): teks ikut bahasa semasa. Pembolehubah boleh jadi objek { bm, en } (dipilih ikut bahasa).
import { BM } from "./bm.js";
import { EN } from "./en.js";

const KAMUS = { bm: BM, en: EN };
const KUNCI_BAHASA = "nusa2_bahasa";
let bahasa = "bm";
try { const b = localStorage.getItem(KUNCI_BAHASA); if (b === "bm" || b === "en") bahasa = b; } catch (_) { /* pelayar tanpa storan */ }

export function getLang() { return bahasa; }

export function setLang(b) {
  if (b !== "bm" && b !== "en") return;
  bahasa = b;
  try { localStorage.setItem(KUNCI_BAHASA, b); } catch (_) { /* abai */ }
  document.documentElement.lang = b === "bm" ? "ms" : "en";
}

/** Pilih teks dwibahasa: rentetan biasa dipulangkan terus; { bm, en } ikut bahasa semasa. */
export function L(x) {
  if (x == null) return "";
  if (typeof x === "object" && ("bm" in x || "en" in x)) return x[bahasa] ?? x.bm ?? x.en ?? "";
  return String(x);
}

export function t(kunci, v = {}) {
  const s = KAMUS[bahasa][kunci] ?? BM[kunci] ?? kunci;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? fmt(v[k]) : `{${k}}`));
}

function fmt(x) {
  if (typeof x === "number") return x.toLocaleString(bahasa === "bm" ? "ms-MY" : "en-MY");
  return L(x);
}

export function bulanNama(i) { return t(`bulan.${i}`); }
