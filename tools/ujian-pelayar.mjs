// tools/ujian-pelayar.mjs — ujian pelayar Fasa 1–3 (node tools/ujian-pelayar.mjs; SHOT=/tmp/x.png untuk tangkap skrin).
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = path.join(ROOT, u === "/" ? "index.html" : u); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}/`;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 } });
const err = []; pg.on("pageerror", e => err.push(e.message)); pg.on("console", m => { if (m.type() === "error") err.push(m.text()); });
let gagal = 0; const semak = (c, m) => { if (!c) { gagal++; console.log("GAGAL: " + m); } };
await pg.goto(base); await pg.waitForSelector("#hud .logo");
semak(await pg.evaluate(() => document.documentElement.scrollWidth <= 390), "tiada tatal ke tepi pada 390px: " + await pg.evaluate(() => document.documentElement.scrollWidth));
semak(/Bulan Seterusnya/.test(await pg.innerText("#hud")), "BM lalai");
await pg.click('[data-act="aksi"][data-id="BAHAGIAN_LOBBY"]'); semak(/4\/6/.test(await pg.innerText("#hud")), "AP berkurang");
for (let i = 0; i < 3; i++) await pg.click('[data-act="next"]'); semak(/Bulan 4/.test(await pg.innerText("#hud")), "bulan maju");
await pg.reload(); await pg.waitForSelector("#hud .logo"); semak(/Bulan 4/.test(await pg.innerText("#hud")), "simpanan automatik selepas muat semula");
await pg.click('#hud [data-act="lang"][data-v="en"]'); const en = await pg.innerText("body");
semak(/Next Month/.test(en) && /Party Election/.test(en), "EN");
const bm = en.match(/\b(Bulan|Pemilihan|Kedudukan|Laksana|Dilarang|perlu|bertanding|Semasa|tidak mencukupi|Biayai|Agih)\b/g); semak(!bm, "BM bocor dalam EN: " + JSON.stringify(bm));
for (const tab of ["kawasan", "kronik", "profil", "tetapan"]) { await pg.click(`#tabs [data-v="${tab}"]`); const tx = await pg.innerText(`#panel-${tab}`); const b2 = tx.match(/\b(Bulan|Menyertai|Nama|Jawatan|Simpanan|Mula Baharu|Memasuki|Sokongan|Jentera|Isu|Kawasan|Laksana|pengundi|Luar Bandar|layak|perlu)\b/g); semak(!b2, `BM bocor (${tab}): ` + JSON.stringify(b2)); semak(await pg.evaluate(() => document.documentElement.scrollWidth <= 390), "lebar " + tab); }
await pg.click('#tabs [data-v="tetapan"]'); await pg.selectOption("#baharu-parti", "PAS"); await pg.click('[data-act="baharu"]'); await pg.click('[data-act="baharu"]');
semak(/PAS/.test(await pg.innerText("#panel-parti")), "permainan baharu PAS");
await pg.click('#hud [data-act="lang"][data-v="bm"]');

// ---------- Fasa 2: pertandingan, kempen, keputusan, pimpinan (setiap enjin) ----------
for (const [pid, kempen, slate] of [["UMNO", "JELAJAH_PERWAKILAN"], ["PKR", "GERAK_SLATE", true], ["PAS", "ZIARAH_ULAMAK"], ["GPS", "HIMPUN_BLOK"]]) {
  await pg.click('#tabs [data-v="tetapan"]'); await pg.selectOption("#baharu-parti", pid); await pg.click('[data-act="baharu"]'); await pg.click('[data-act="baharu"]');
  await pg.evaluate((pid) => { const s = JSON.parse(localStorage.getItem("nusa2_simpan")); s.meta.year = 2027; s.meta.monthIdx = 11; s.player.rankIdx = 1; s.partyInternal.internalStanding = 75; s.partyInternal.secondaryCurrency = pid === "GPS" ? 10 : 40; localStorage.setItem("nusa2_simpan", JSON.stringify(s)); }, pid);
  await pg.reload(); await pg.waitForSelector("#hud .logo");
  await pg.click('[data-act="daftar"]'); await pg.waitForSelector("#panel-parti .calon");
  semak(await pg.locator("#panel-parti .jb").count() === 1, pid + ": bar julat");
  if (slate) { semak(await pg.locator('[data-act="kempen"][data-id="GERAK_SLATE"]').isDisabled(), "PKR: slate dahulu"); await pg.click('[data-act="slate"][data-v="A"]'); }
  const sebelum = await pg.innerText("#panel-parti .calon"); await pg.click(`[data-act="kempen"][data-id="${kempen}"]`);
  semak(slate || sebelum !== await pg.innerText("#panel-parti .calon"), pid + ": kempen menambah kekuatan");
  semak(await pg.evaluate(() => document.documentElement.scrollWidth <= 390), pid + ": lebar kad pertandingan");
  if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT.replace(".png", `-${pid}.png`), fullPage: true });
  await pg.click('#hud [data-act="lang"][data-v="en"]'); const tx = await pg.innerText("#panel-parti");
  const b3 = tx.match(/\b(Kekuatan|Peluang|kerusi|calon|perwakilan|Kempen|Anda|Sertai|kuasa|Restu|Skor)\b/g); semak(!b3, `BM bocor (${pid} pertandingan): ` + JSON.stringify(b3));
  await pg.click('#hud [data-act="lang"][data-v="bm"]');
  for (let i = 0; i < 5; i++) await pg.click('[data-act="next"]');
  semak(/Keputusan/.test(await pg.innerText("#panel-parti")) && /Barisan Pimpinan/.test(await pg.innerText("#panel-parti")), pid + ": kad keputusan & pimpinan");
  if (pid !== "GPS") semak(await pg.locator("#panel-parti .kep").count() === 1, pid + ": jadual undi");
  await pg.click('#hud [data-act="lang"][data-v="en"]'); const tk = await pg.innerText("#panel-parti");
  const b4 = tk.match(/\b(Keputusan|Calon|Undi|MENANG|pemilih|Barisan|rekaan)\b/g); semak(!b4, `BM bocor (${pid} keputusan): ` + JSON.stringify(b4));
  if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT.replace(".png", `-${pid}-kep.png`), fullPage: true });
  await pg.click('#hud [data-act="lang"][data-v="bm"]');
}
// ---------- Fasa 3: Mesyuarat & Kawasan ----------
await pg.click('#tabs [data-v="tetapan"]'); await pg.selectOption("#baharu-parti", "UMNO"); await pg.click('[data-act="baharu"]'); await pg.click('[data-act="baharu"]');
await pg.click('[data-act="next"]'); await pg.waitForSelector("#panel-parti .usul");
semak(await pg.locator("#panel-parti .usul").count() === 3, "mesyuarat cawangan: 3 usul");
await pg.click('[data-act="ms"][data-i="0"][data-r="pembawa"]'); semak(/4\/6/.test(await pg.innerText("#hud")), "bawa usul tolak 2 AP");
semak(await pg.locator('[data-act="ms"][data-i="1"][data-r="pembawa"]').isDisabled(), "satu usul dibawa");
await pg.click('[data-act="msDraf"][data-i="1"][data-v="pembahas"]'); await pg.click('[data-act="ms"][data-i="1"][data-d="bantah"]');
await pg.click('[data-act="msDraf"][data-i="2"][data-v="undi"]'); await pg.click('[data-act="ms"][data-i="2"][data-d="kecuali"]');
semak(await pg.locator("#panel-parti .pilihan").count() === 3, "3 pilihan direkod");
semak(await pg.evaluate(() => document.documentElement.scrollWidth <= 390), "lebar mesyuarat");
if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT.replace(".png", "-mesyuarat.png"), fullPage: true });
await pg.click('#hud [data-act="lang"][data-v="en"]'); const tm = await pg.innerText("#panel-parti");
const b5 = tm.match(/\b(Mesyuarat|Usul|usul|Sokongan|dijangka|penentang|Anda|peluang|Pilihan|berkecuali|Bawa|Bahas|Undi)\b/g); semak(!b5, "BM bocor (mesyuarat): " + JSON.stringify(b5));
await pg.click('#hud [data-act="lang"][data-v="bm"]');
await pg.click('[data-act="next"]'); semak(/Keputusan Mesyuarat Cawangan/.test(await pg.innerText("#panel-parti")), "keputusan mesyuarat");
await pg.click('#tabs [data-v="kawasan"]'); const kw = await pg.innerText("#panel-kawasan");
semak(/Kawasan Anda/.test(kw) && /Sokongan Kawasan/.test(kw), "tab Kawasan"); semak(await pg.locator('#panel-kawasan [data-act="isu"]').count() >= 3, "isu tempatan");
await pg.click('#panel-kawasan [data-act="aktiviti"][data-id="gotong"]'); semak(await pg.locator('#panel-kawasan [data-act="aktiviti"][data-id="dialog"]').isDisabled(), "aktiviti sekali sebulan");
await pg.click('#panel-kawasan [data-act="isu"][data-v="bawa"]'); semak(/Dibawa ke mesyuarat/.test(await pg.innerText("#panel-kawasan")), "isu dibawa");
semak(await pg.evaluate(() => document.documentElement.scrollWidth <= 390), "lebar kawasan");
if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT.replace(".png", "-kawasan.png"), fullPage: true });
await pg.click('#hud [data-act="lang"][data-v="en"]'); const tk2 = await pg.innerText("#panel-kawasan");
const b6 = tk2.match(/\b(Kawasan|Sokongan|Jentera|Isu|pengundi|Bandar|Luar|layak|perlu|Dibawa|Selesai|Abai|bulan|Melayu|Cina)\b/g); semak(!b6, "BM bocor (kawasan): " + JSON.stringify(b6));
await pg.click('#hud [data-act="lang"][data-v="bm"]');
if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT, fullPage: true });
semak(!err.length, "Ralat JavaScript: " + err.length + " " + JSON.stringify(err));
await br.close(); srv.close();
console.log(gagal ? `${gagal} gagal` : "Ujian pelayar lulus."); if (gagal) process.exitCode = 1;
