// src/core/npc.js — Fasa 2: RNG berbenih & nama watak rekaan ikut komuniti parti.
// Semua nama ialah gabungan rekaan; gabungan yang menyerupai ahli politik sebenar disekat (SEKAT).

/** RNG berbenih (mulberry32) daripada rentetan. */
export function rngBenih(teks) {
  let h = 1779033703 ^ teks.length;
  for (let i = 0; i < teks.length; i++) { h = Math.imul(h ^ teks.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function normal(rng, min = 0, sd = 1) { const u = Math.max(1e-9, rng()), v = rng(); return min + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const pilih = (rng, a) => a[Math.floor(rng() * a.length)];

const KOLAM = {
  melayu: { l: ["Kamal", "Rosli", "Faizal", "Azman", "Hafiz", "Nizam", "Shukri", "Zaidi", "Hisham", "Razif", "Syukri", "Fadzil", "Khairul", "Amirul", "Iskandar"], p: ["Norlela", "Suraya", "Hasnah", "Rozita", "Aini", "Salmah", "Zuraidah", "Farah"], b: ["Ariffin", "Mat Daud", "Hamdan", "Yusof", "Osman", "Rahman", "Ismail", "Salleh", "Bakar", "Hassan", "Jaafar", "Mokhtar"] },
  cina: { n: ["Tan Wei Ming", "Lim Chee Keong", "Wong Mei Ling", "Chong Kah Seng", "Lee Siew Peng", "Ng Boon Hock", "Chan Li Hua", "Teo Kok Wai", "Yap Soo Lin", "Koh Jun Hao", "Ooi Pei Shan", "Lau Kian Ming"] },
  india: { l: ["Ganesan", "Ravi", "Suresh", "Kumaran", "Prakash", "Vasanthi", "Kavitha", "Rajeswari"], b: ["Muniandy", "Subramaniam", "Krishnan", "Rajoo", "Pillai", "Ramasamy"] },
  dayak: { l: ["Jamit", "Linggi", "Ngelai", "Sagah", "Bujang", "Mering", "Dayang Lenti", "Siti Empiang"], b: ["Jemat", "Anak Unggang", "Anak Bayang", "Anak Mawan", "Gumbang", "Anak Jaong"] },
  kadazan: { l: ["Joannes", "Rubin", "Wilfred", "Ewon", "Jelani", "Melanie", "Sitty", "Ronald"], b: ["Gindol", "Majimbun", "Sipanggol", "Gunsalam", "Lajangang", "Ginsos"] }
};
const SEKAT = /^(Ahmad Zahid|Anwar|Muhyiddin|Najib|Ismail Sabri|Hadi|Lim Guan Eng|Anthony Loke|Mohamad Sabu|Abang Johari|Hajiji|Shafie Apdal|Rafizi|Saifuddin|Hamzah Zainudin|Tuan Ibrahim)\b/i;
const GELARAN = ["", "", "", "Haji ", "Datuk ", "Dato' Sri ", "Tan Sri "];

export function namaNPC(rng, komuniti, pangkat = 0) {
  for (let cuba = 0; cuba < 20; cuba++) {
    const k = pilihBerat(rng, komuniti), K = KOLAM[k];
    let n, wanita = false;
    if (k === "cina") n = pilih(rng, K.n);
    else if (k === "melayu") { wanita = rng() < 0.3; n = `${pilih(rng, wanita ? K.p : K.l)} ${wanita ? "binti" : "bin"} ${pilih(rng, K.b)}`; if (rng() < 0.5) n = n.replace(/ bin | binti /, " "); }
    else n = `${pilih(rng, K.l)} ${pilih(rng, K.b)}`;
    let g = k === "melayu" || k === "kadazan" || k === "dayak" ? GELARAN[Math.min(GELARAN.length - 1, Math.floor(rng() * (2 + pangkat)))] : (pangkat >= 4 && rng() < 0.5 ? "Datuk " : "");
    if (wanita && g === "Haji ") g = "Hajah ";
    if (k !== "melayu" && g === "Haji ") g = "";
    if (!SEKAT.test(n)) return g + n;
  }
  return "Ahmad Kamal";
}
function pilihBerat(rng, kom) { const e = Object.entries(kom), jum = e.reduce((a, [, w]) => a + w, 0); let r = rng() * jum; for (const [k, w] of e) { if ((r -= w) <= 0) return k; } return e[0][0]; }
