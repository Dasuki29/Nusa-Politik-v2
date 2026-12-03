// tools/ujian.mjs — ujian unit Fasa 1 (node tools/ujian.mjs). Stub localStorage untuk Node.
globalThis.localStorage = { _m: new Map(), getItem(k) { return this._m.has(k) ? this._m.get(k) : null; }, setItem(k, v) { this._m.set(k, String(v)); }, removeItem(k) { this._m.delete(k); } };
globalThis.document = { documentElement: { lang: "ms" } };
const { store, keadaanBaharu } = await import("../src/core/store.js");
const { bulanSeterusnya, risikoSiasatan } = await import("../src/core/turn.js");
const EL = await import("../src/core/election.js");
const ER = await import("../src/engines/engineRouter.js");
const { PARTIES } = await import("../src/data/parties.js");
const { t, setLang } = await import("../src/i18n/i18n.js");
const { BM } = await import("../src/i18n/bm.js"); const { EN } = await import("../src/i18n/en.js");

let lulus = 0, gagal = 0;
function ujian(nama, fn) { try { fn(); lulus++; } catch (e) { gagal++; console.log("✗ " + nama + ": " + e.message); } }
const betul = (c, m) => { if (!c) throw new Error(m || "salah"); };
const sama = (a, b, m) => { if (a !== b) throw new Error((m || "") + ` (${JSON.stringify(a)} != ${JSON.stringify(b)})`); };
const majuN = (n, rng = () => 0.99) => { for (let i = 0; i < n; i++) store.update(s => bulanSeterusnya(s, rng)); };

ujian("kamus BM & EN mempunyai kunci yang sama", () => { const a = Object.keys(BM).sort().join(), b = Object.keys(EN).sort().join(); sama(a, b); });
ujian("semua kunci aksi / larangan / enjin ada dalam kamus", () => {
  for (const p of Object.values(PARTIES)) {
    betul(BM[`enjin.${p.baseEngine}`], p.id); p.lockedActions.forEach(x => betul(BM[`larang.${x}`], x));
    ER.engineFor(p.id).ACTIONS.forEach(a => { betul(BM[`aksi.${a.id}`] && BM[`aksi.${a.id}.d`] && BM[`berita.${a.id}`], a.id); });
    sama(p.ranks.length, 6, p.id); p.ranks.forEach(r => betul(r.bm && r.en, p.id));
  }
});
ujian("tangga GPS/GRS/WARISAN: jawatan parti sahaja", () => { ["GPS", "GRS", "WARISAN"].forEach(id => PARTIES[id].ranks.forEach(r => betul(!/ADUN|Menteri|Premier|Parlimen/.test(r.bm), r.bm))); });
ujian("AP dihadkan; tindakan tolak AP & dana", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); sama(s.player.ap, 6);
  betul(ER.executePartyAction("BAHAGIAN_LOBBY").ok); sama(s.player.ap, 4); sama(s.player.personalFunds, 40000);
  betul(ER.executePartyAction("BAHAGIAN_LOBBY").ok); betul(ER.executePartyAction("BAHAGIAN_LOBBY").ok); sama(s.player.ap, 0);
  betul(!ER.executePartyAction("DIRECT_CASH_PATRONAGE").ok, "AP habis");
});
ujian("mata wang diisi semula setiap bulan (Dana Naungan tidak mati)", () => {
  store.baharu("UMNO", "Uji"); let n = 0;
  for (let m = 0; m < 24; m++) { while (ER.executePartyAction("DIRECT_CASH_PATRONAGE").ok) n++; store.update(s => { s.player.sprmHeat = 0; bulanSeterusnya(s, () => 0.99); }); }
  betul(n >= 6, "naungan digunakan " + n + " kali dalam 24 bulan");
});
ujian("kad dilarang tidak dipaparkan; senarai mengikut parti", () => {
  store.baharu("PKR", "Uji"); const ids = ER.senaraiTindakan(store.getState()).map(a => a.id); betul(!ids.includes("DIRECT_CASH_PATRONAGE") && !ids.includes("NO_CONTEST_MOTION"));
  store.baharu("BERSATU", "Uji"); betul(ER.senaraiTindakan(store.getState()).length === 3);
});
ujian("pangkat TIDAK naik tanpa Pemilihan Parti", () => {
  store.baharu("UMNO", "Uji"); store.update(s => { s.partyInternal.internalStanding = 100; }); majuN(10); sama(store.getState().player.rankIdx, 0);
});
ujian("Pemilihan Parti: daftar dalam tetingkap, menang naik pangkat, kitaran 3 tahun", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2027; x.meta.monthIdx = 10; x.partyInternal.internalStanding = 90; });
  betul(EL.tetingkapDibuka(s), "tetingkap Nov 2027"); sama(EL.status(s).jenis, "layak");
  store.update(x => EL.daftar(x)); betul(s.election.daftar);
  majuN(6, () => 0.01); sama(s.meta.monthIdx, 4); sama(s.player.rankIdx, 1, "menang"); sama(s.election.year, 2031); betul(!s.election.daftar);
});
ujian("kalah pemilihan: Kedudukan −15, pangkat kekal", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2028; x.meta.monthIdx = 3; x.partyInternal.internalStanding = 30; x.election.daftar = true; });
  majuN(1, () => 0.999); sama(s.player.rankIdx, 0); sama(s.partyInternal.internalStanding, 15); betul(s.keputusan && !s.keputusan.menang, "kad keputusan");
});
ujian("penggal dikira setiap pemilihan (bukan setiap klik) & had penggal PKR = 3", () => {
  store.baharu("PKR", "Uji"); const s = store.getState();
  store.update(x => { x.player.rankIdx = 5; x.player.termsServed = 1; x.partyInternal.internalStanding = 100; x.player.reputation = 100; });
  for (let i = 0; i < 20; i++) ER.executePartyAction("CADRE_ORGANIZING"); sama(s.player.termsServed, 1, "klik tidak menambah penggal");
  store.update(x => { x.meta.year = 2028; x.meta.monthIdx = 3; }); majuN(1, () => 0.01); sama(s.player.termsServed, 2);
  store.update(x => { x.meta.year = 2031; x.meta.monthIdx = 3; x.partyInternal.internalStanding = 100; x.player.reputation = 100; }); majuN(1, () => 0.01); sama(s.player.termsServed, 3);
  sama(EL.status(s).jenis, "had_penggal"); store.update(x => { x.meta.year = 2034; x.meta.monthIdx = 3; }); majuN(1, () => 0.01); betul(s.player.adviser, "Penasihat Parti");
});
ujian("Usul Tiada Pertandingan: pertahan tanpa lawan", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.player.rankIdx = 5; x.player.termsServed = 1; x.partyInternal.primaryCurrency = 30; x.partyInternal.internalStanding = 5; x.meta.year = 2028; x.meta.monthIdx = 2; });
  betul(ER.executePartyAction("NO_CONTEST_MOTION").ok); betul(EL.status(s).tiadaLawan); majuN(2, () => 0.999); sama(s.player.termsServed, 2); sama(s.player.rankIdx, 5);
});
ujian("SPRM: risiko 8% pada 64; ditahan pada 90; susut 2 tanpa tindakan berisiko", () => {
  sama(Math.round(risikoSiasatan(64) * 100), 8); sama(risikoSiasatan(50), 0);
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.player.sprmHeat = 92; x.partyInternal.internalStanding = 50; x.player.reputation = 50; }); majuN(1);
  sama(s.player.sprmHeat, 50); sama(s.partyInternal.internalStanding, 20); sama(s.player.reputation, 35);
  majuN(1); sama(s.player.sprmHeat, 48, "susut 2");
  ER.executePartyAction("DIRECT_CASH_PATRONAGE"); const h = s.player.sprmHeat; majuN(1, () => 0.99); sama(s.player.sprmHeat, h, "tiada susut bulan berisiko");
});
ujian("simpanan automatik & import/eksport", () => {
  store.baharu("DAP", "Simpan"); const j = store.eksport(); betul(localStorage.getItem("nusa2_simpan").includes("Simpan"));
  store.baharu("PAS", "Lain"); betul(store.importJSON(j)); sama(store.getState().player.partyId, "DAP"); betul(!store.importJSON("{bukan json"));
});
ujian("i18n: berita & templat", () => {
  setLang("en"); sama(t("pil.daftar"), "Register to contest"); betul(t("berita.menang", { parti: "UMNO", jawatan: { bm: "Ketua Bahagian", en: "Division Chief" } }).includes("Division Chief"));
  setLang("bm"); betul(t("berita.menang", { parti: "UMNO", jawatan: { bm: "Ketua Bahagian", en: "x" } }).includes("Ketua Bahagian"));
});

// ---------- Fasa 2: Pemilihan Parti Sebenar ----------
const CT = await import("../src/core/contest.js");
const NPC = await import("../src/core/npc.js");
ujian("NPC: nama rekaan, berbenih & tiada nama ahli politik sebenar", () => {
  const a = NPC.namaNPC(NPC.rngBenih("x"), { melayu: 1 }, 3), b = NPC.namaNPC(NPC.rngBenih("x"), { melayu: 1 }, 3); sama(a, b, "berbenih");
  const r = NPC.rngBenih("y"); for (let i = 0; i < 400; i++) { const n = NPC.namaNPC(r, { melayu: .3, cina: .2, india: .2, dayak: .15, kadazan: .15 }, 5); betul(!/Anwar|Zahid|Muhyiddin|Najib|Lim Guan Eng|Anthony Loke|Hadi Awang|Abang Johari|Hajiji|Shafie Apdal/.test(n), n); }
});
ujian("pertandingan: pesaing stabil sepanjang bulan, kerusi berbilang MKT 25", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  const a = CT.bina(s, 3), b = CT.bina(s, 3); sama(JSON.stringify(a.calon), JSON.stringify(b.calon)); sama(a.kerusi, 25); betul(a.calon.length > 25);
  const r = CT.undi(a, NPC.rngBenih("z")); sama(r.jadual.filter(c => c.menang).length, 25); betul(r.jadual.reduce((x, c) => x + c.undi, 0) > 2500);
});
ujian("peluang + julat: kekuatan tinggi > kekuatan rendah; julat mengandungi peluang", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2027; x.meta.monthIdx = 11; x.partyInternal.internalStanding = 70; x.player.rankIdx = 1; x.election.daftar = true; });
  const rendah = EL.status(s); store.update(x => { x.partyInternal.internalStanding = 100; x.player.reputation = 90; }); const tinggi = EL.status(s);
  betul(tinggi.peluang > rendah.peluang, `${tinggi.peluang} > ${rendah.peluang}`); betul(rendah.julat[0] <= rendah.peluang && rendah.peluang <= rendah.julat[1]);
});
ujian("Warlord: kempen hanya dalam tetingkap; Jelajah tambah perwakilan cenderung", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); sama(ER.senaraiKempen(s).length, 0, "di luar tetingkap");
  store.update(x => { x.meta.year = 2027; x.meta.monthIdx = 11; x.partyInternal.internalStanding = 60; }); store.update(x => EL.daftar(x));
  sama(ER.senaraiKempen(s).length, 2); const c = s.election.cenderung, k0 = CT.kekuatanPemain(s);
  betul(ER.executeKempen("JELAJAH_PERWAKILAN").ok); betul(s.election.cenderung > c); betul(CT.kekuatanPemain(s) > k0);
});
ujian("Kader: slate wajib dipilih sebelum Gerak Slate; sekali sahaja", () => {
  store.baharu("PKR", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2027; x.meta.monthIdx = 11; x.partyInternal.internalStanding = 60; }); store.update(x => EL.daftar(x));
  betul(!ER.executeKempen("GERAK_SLATE").ok, "perlu slate"); betul(ER.pilihSlate("A")); betul(!ER.pilihSlate("B"), "sekali");
  const k = s.election.slate.kuasa.A; betul(ER.executeKempen("GERAK_SLATE").ok); sama(s.election.slate.kuasa.A, k + 4);
});
ujian("Syura: tapisan Restu Ulamak & adab mencabar penyandang", () => {
  store.baharu("PAS", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2027; x.meta.monthIdx = 11; x.partyInternal.internalStanding = 95; x.player.rankIdx = 3; x.partyInternal.secondaryCurrency = 20; });
  sama(EL.status(s).jenis, "tapisan"); store.update(x => { x.partyInternal.secondaryCurrency = 60; }); sama(EL.status(s).jenis, "layak");
  store.update(x => EL.daftar(x)); sama(s.election.adab, CT.CONFIG.ADAB); sama(s.partyInternal.secondaryCurrency, 50);
});
ujian("Penentu Serantau: senarai konsensus tanpa pertandingan; pertandingan terbuka Kedudukan −5", () => {
  store.baharu("GPS", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2028; x.meta.monthIdx = 3; x.player.rankIdx = 1; x.partyInternal.internalStanding = 80; x.partyInternal.secondaryCurrency = 70; x.election.daftar = true; });
  betul(EL.status(s).konsensus); majuN(1, () => 0.5); sama(s.player.rankIdx, 2); betul(s.keputusan.konsensus);
  store.update(x => { x.meta.year = 2031; x.meta.monthIdx = 3; x.partyInternal.internalStanding = 80; x.partyInternal.secondaryCurrency = 0; x.election.daftar = true; });
  majuN(1, () => 0.5); betul(s.newsFeed.some(b => b.k === "berita.pecah"), "perpecahan");
});
ujian("Keputusan & Barisan Pimpinan: pemenang Presiden menjadi pimpinan; migrasi simpanan lama", () => {
  store.baharu("UMNO", "Juara"); const s = store.getState();
  store.update(x => { x.meta.year = 2028; x.meta.monthIdx = 3; x.player.rankIdx = 4; x.partyInternal.internalStanding = 100; x.player.reputation = 100; x.election.daftar = true; x.election.kempen = 15; x.election.cenderung = 90; });
  majuN(1, () => 0.5); sama(s.player.rankIdx, 5); sama(s.pimpinan.presiden, "Juara"); betul(s.keputusan.calon.length >= 2);
  const lama = JSON.parse(store.eksport()); delete lama.pimpinan; delete lama.keputusan; betul(store.importJSON(JSON.stringify(lama))); betul(store.getState().pimpinan.presiden && store.getState().keputusan === null);
});

// ---------- Fasa 3: Mesyuarat & Kawasan ----------
const MS = await import("../src/core/mesyuarat.js");
const KW = await import("../src/core/kawasan.js");
const keBulan = (x, y, m) => { x.meta.year = y; x.meta.monthIdx = m; };
ujian("Kawasan: kerusi rekaan berbenih, demografi 100%, wilayah ikut parti", () => {
  const a = KW.kawasanBaharu("GPS", "A"), b = KW.kawasanBaharu("GPS", "A"); sama(JSON.stringify(a), JSON.stringify(b)); sama(a.wilayah, "sarawak");
  for (const id of Object.keys(PARTIES)) { const k = KW.kawasanBaharu(id, "Z"); sama(Object.values(k.demografi).reduce((x, y) => x + y, 0), 100, id); betul(k.pengundi > 30000); }
  sama(KW.kawasanBaharu("WARISAN", "Q").wilayah, "sabah");
});
ujian("Isu Tempatan: muncul setiap 2 bulan (maks 3), luput −3, selesai +4 & tolak dana/AP", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); majuN(1); sama(s.kawasan.isu.length, 1, "bulan 2");
  majuN(6); sama(s.kawasan.isu.length <= 3, true);
  store.baharu("UMNO", "Uji"); const s2 = store.getState(); majuN(1); const kod = s2.kawasan.isu[0].kod, sok = s2.kawasan.sokongan, rm = s2.player.personalFunds;
  store.update(x => KW.selesai(x, kod)); sama(s2.kawasan.sokongan, sok + 4); sama(s2.player.personalFunds, rm - KW.cariIsu(kod).kos); sama(s2.player.ap, 5);
  store.baharu("UMNO", "Uji"); const s3 = store.getState(); majuN(1); const sok3 = s3.kawasan.sokongan; majuN(3);
  betul(s3.newsFeed.some(b => b.k === "berita.isu_luput"), "luput"); betul(s3.kawasan.sokongan <= sok3 - 3 - 3, "luput −3 & susut");
});
ujian("Aktiviti Kawasan: sekali sebulan, 2 AP; kegiatan menghalang susut", () => {
  store.baharu("PKR", "Uji"); const s = store.getState(), j = s.kawasan.jentera;
  betul(ER && KW.aktiviti(s, "gotong")); sama(s.player.ap, 4); sama(s.kawasan.jentera, j + 4); sama(KW.bolehAktiviti(s, "dialog"), "sebab.sebulan");
  const sok = s.kawasan.sokongan; store.update(x => { x.player.sprmHeat = 0; bulanSeterusnya(x, () => 0.99); }); sama(s.kawasan.sokongan, sok, "tiada susut bulan aktif"); sama(KW.bolehAktiviti(s, "dialog"), null);
});
ujian("Mesyuarat: dibuka ikut jadual & syarat hadir; satu usul dibawa; pilihan tolak AP", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); majuN(1); sama(s.meta.monthIdx, 1); betul(s.mesyuarat.aktif, "cawangan Feb"); sama(s.mesyuarat.aktif.usul.length, 3);
  betul(MS.pilih(s, 0, "pembawa")); sama(s.player.ap, 4); sama(MS.sebabPilih(s, 1, "pembawa"), "sebab.satuBawa"); betul(MS.pilih(s, 1, "pembahas", "bantah")); betul(!MS.pilih(s, 1, "undi"), "muktamad"); sama(s.player.ap, 3);
  majuN(1); sama(s.mesyuarat.aktif, null); sama(s.mesyuarat.lalu.hasil.length, 3); betul(s.mesyuarat.lalu.hasil[0].peranan === "pembawa");
  store.update(x => keBulan(x, 2026, 4)); majuN(1); sama(s.mesyuarat.aktif, null, "bahagian: pangkat 0 tidak hadir"); betul(s.newsFeed[0].k === "berita.ms_tidak_hadir" || s.newsFeed.some(b => b.k === "berita.ms_tidak_hadir"));
});
ujian("Mesyuarat: usul pembawa lulus menaikkan Kedudukan; usul tidak berulang dalam 2 tahun", () => {
  store.baharu("DAP", "Uji"); const s = store.getState(); store.update(x => { x.partyInternal.internalStanding = 80; x.player.reputation = 80; }); majuN(1);
  const ids = s.mesyuarat.aktif.usul.map(u => u.id), k0 = s.partyInternal.internalStanding; MS.pilih(s, 0, "pembawa");
  majuN(1, () => 0.5); betul(s.mesyuarat.lalu.hasil[0].lulus, "lulus"); betul(s.partyInternal.internalStanding > k0);
  store.update(x => keBulan(x, 2027, 0)); majuN(1); betul(s.mesyuarat.aktif.usul.every(u => !ids.includes(u.id)), "tiada ulangan");
});
ujian("Isu dibawa menjadi usul Lokaliti; lulus = Sokongan Kawasan +5 & isu diselesaikan", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(x => { x.partyInternal.internalStanding = 90; keBulan(x, 2026, 11); x.meta.turn = 23; });
  majuN(1); betul(s.kawasan.isu.length >= 1); const kod = s.kawasan.isu[0].kod; store.update(x => KW.bawa(x, kod));
  majuN(1); const u = s.mesyuarat.aktif.usul[0]; sama(u.isu, kod); betul(MS.pilih(s, 0, "pembawa")); const sok = s.kawasan.sokongan;
  majuN(1, () => 0.5); betul(s.mesyuarat.lalu.hasil[0].lulus); betul(!s.kawasan.isu.some(i => i.kod === kod)); betul(s.kawasan.sokongan >= sok + 5 - 1, "+5 (susut dihalang)");
});
ujian("Enjin: Syura sekat usul bercanggah; Warlord bantah pimpinan; Serantau MA63", () => {
  store.baharu("PAS", "Uji"); const s = store.getState(); store.update(x => { x.partyInternal.internalStanding = 100; x.player.reputation = 100; x.partyInternal.secondaryCurrency = 40; }); majuN(1);
  const i = s.mesyuarat.aktif.usul.findIndex(u => MS.defUsul(u).tag === "bercanggah"); betul(i >= 0, "usul khas Syura ada"); MS.pilih(s, i, "pembawa");
  majuN(1, () => 0.3); const h = s.mesyuarat.lalu.hasil[i]; betul(h.disekat && !h.lulus, "disekat"); sama(s.partyInternal.secondaryCurrency, 40 - 6 + 3 + 3, "Restu −6 (+isi semula)");
  store.baharu("UMNO", "Uji"); const w = store.getState(); store.update(x => { x.player.rankIdx = 1; x.partyInternal.internalStanding = 50; keBulan(x, 2026, 4); }); majuN(1);
  w.mesyuarat.aktif.usul[0] = { id: "b_kerusi", asas: 64, pilihan: null }; const j = 0; const r0 = w.player.reputation, k0 = w.partyInternal.internalStanding; MS.pilih(w, j, "pembahas", "bantah");
  majuN(1, () => 0.5); sama(w.player.reputation - r0 >= 2, true); betul(w.partyInternal.internalStanding <= k0 - 4 + 3 + 6, "Kedudukan −4");
  sama(w.mesyuarat.lalu.hasil[j].dk, -4);
  store.baharu("GPS", "Uji"); const g = store.getState(); majuN(1); const m = g.mesyuarat.aktif.usul.findIndex(u => MS.defUsul(u).tag === "ma63"); betul(m >= 0, "usul MA63 ada");
});
ujian("Kelayakan PRU & migrasi simpanan 2.2", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); let k = KW.kelayakan(s); betul(!k.dun.layak && !k.parlimen.layak);
  store.update(x => { x.player.rankIdx = 1; x.kawasan.sokongan = 55; }); k = KW.kelayakan(s); betul(k.dun.layak && !k.parlimen.layak);
  const lama = JSON.parse(store.eksport()); delete lama.kawasan; delete lama.mesyuarat; betul(store.importJSON(JSON.stringify(lama))); betul(store.getState().kawasan.parlimen && store.getState().mesyuarat.sejarah);
});

// ---------- Fasa 4: PRU ----------
const PRU = await import("../src/core/pru.js");
const KJ = await import("../src/core/kerajaan.js");
const keBubar = (x) => { x.meta.year = x.pru.bubar.y; x.meta.monthIdx = x.pru.bubar.m - 1; if (x.meta.monthIdx < 0) { x.meta.monthIdx = 11; x.meta.year -= 1; } };
ujian("PRU16: pembubaran Jul–Sep 2027; 3 fasa; 222 kerusi; kerajaan ≥ 112; PRU17 48–58 bulan kemudian", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); sama(s.pru.bubar.y, 2027); betul([6, 7, 8].includes(s.pru.bubar.m));
  store.update(keBubar); majuN(1); sama(s.pru.fasa, "pencalonan"); majuN(1); sama(s.pru.fasa, "kempen"); const b0 = s.pru.bubar; majuN(1, () => 0.5);
  sama(s.pru.fasa, null); const N = s.pru.nasional; sama(Object.values(N.kerusi).reduce((a, b) => a + b, 0), 222); betul(N.jumlahKerajaan >= 112, "majoriti " + N.jumlahKerajaan);
  sama(s.pru.bil, 17); const sel = (s.pru.bubar.y * 12 + s.pru.bubar.m) - (b0.y * 12 + b0.m) - 2; betul(sel >= 48 && sel <= 58, "selang " + sel);
  betul(s.parliament.rulingCoalition.includes(N.pm));
});
ujian("Pencalonan: tidak layak = peluang 0; layak → mohon, dicalonkan, menang = YB & elaun", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(keBubar); majuN(1);
  sama(PRU.peluangCalon(s, "dun"), 0); betul(!PRU.mohon(s), "tidak layak");
  store.update(x => { x.player.rankIdx = 2; x.kawasan.sokongan = 70; x.partyInternal.internalStanding = 90; x.pru.pilihan = null; });
  betul(PRU.peluangCalon(s, "dun") > PRU.peluangCalon(s, "parlimen") - 0.01); betul(PRU.pilih(s, "parlimen")); const p0 = PRU.peluangCalon(s, "parlimen");
  betul(PRU.pencalonan(s, "LOBI")); betul(PRU.peluangCalon(s, "parlimen") > p0); sama(PRU.bolehPencalonan(s, "LOBI"), "sebab.sudahBuat"); betul(PRU.mohon(s)); store.update(x => { x.pru.kurangKomponen = -1; });
  majuN(1, () => 0.01); betul(s.pru.dicalonkan, "dicalonkan"); betul(s.pru.calon.calon.some(c => c.pemain) && s.pru.calon.calon.length >= 3);
  const a0 = PRU.anggar(s).asas[0]; store.update(x => { x.player.ap = 6; }); betul(PRU.kempen(s, "RUMAH")); betul(PRU.anggar(s).asas[0] > a0, "kempen menaikkan bahagian");
  store.update(x => { x.kawasan.sokongan = 100; x.player.reputation = 100; x.kawasan.jentera = 100; x.pru.kempen = 8; });
  majuN(1, () => 0.5); betul(s.pru.keputusan.menang, "menang"); sama(s.player.wakil.jenis, "parlimen");
  const rm = s.player.personalFunds; majuN(1, () => 0.99); sama(s.player.personalFunds - rm, 12000 + PRU.CONFIG.ELAUN.parlimen + KJ.elaunJawatan(s), "elaun YB (+ jawatan kerajaan)");
});
ujian("Agihan kerusi komponen: PKR di kerusi majoriti Cina berisiko diberi kepada DAP", () => {
  store.baharu("PKR", "Uji"); const s = store.getState(); store.update(x => { x.kawasan.demografi = { melayu: 30, cina: 55, india: 15 }; });
  const k = PRU.risikoKomponen(s); sama(k.rakan, "DAP"); betul(k.risiko >= 0.3);
  store.update(x => { keBubar(x); x.player.rankIdx = 2; x.kawasan.sokongan = 70; }); majuN(1); store.update(x => { PRU.pilih(x, "parlimen"); PRU.mohon(x); });
  majuN(1, () => 0.01); sama(s.pru.sebab, "komponen"); betul(!s.pru.dicalonkan);
});
ujian("Politik wang: Panas SPRM; petisyen boleh membatalkan kemenangan", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(x => { keBubar(x); x.player.rankIdx = 2; x.kawasan.sokongan = 100; x.partyInternal.internalStanding = 100; x.player.personalFunds = 100000; });
  majuN(1); store.update(x => { PRU.pilih(x, "dun"); PRU.mohon(x); x.pru.kurangKomponen = -1; }); majuN(1, () => 0.01); betul(s.pru.dicalonkan);
  const h = s.player.sprmHeat; betul(PRU.kempen(s, "WANG")); sama(s.player.sprmHeat, h + 15); store.update(x => { x.player.reputation = 100; x.pru.kempen = 8; x.player.sprmHeat = 0; });
  majuN(1, () => 0.1); betul(s.pru.keputusan.petisyen && !s.player.wakil, "petisyen");
});
ujian("Migrasi simpanan 2.3: PRU & wakil", () => {
  store.baharu("DAP", "Uji"); const lama = JSON.parse(store.eksport()); delete lama.pru; delete lama.player.wakil;
  betul(store.importJSON(JSON.stringify(lama))); betul(store.getState().pru.bil === 16 && store.getState().player.wakil === null);
});

// ---------- Fasa 5: Kerajaan ----------
const sediaYB = (pid, jenis = "parlimen", ubah = () => {}) => {
  store.baharu(pid, "Uji"); const s = store.getState();
  store.update(x => { x.player.wakil = { jenis, kerusi: "Padang Seri", sejak: 2027, pru: 16 }; x.pru.nasional = { pm: "PH", turn: x.meta.turn, bil: 16, kerajaan: ["PH", "BN", "GPS", "GRS"] }; ubah(x); KJ.lantik(x, () => 0.01, "pru"); });
  return s;
};
ujian("Lantikan selepas PRU: Timbalan Menteri (Kedudukan ≥ 50), Menteri (pangkat 4), backbencher; elaun jawatan", () => {
  let s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 60; }); sama(s.kerajaan.jawatan.kod, "TM"); betul(s.kerajaan.jawatan.kem); sama(KJ.elaunJawatan(s), 6000);
  s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 80; x.player.rankIdx = 3; }); sama(s.kerajaan.jawatan.kod, "MENTERI");
  s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 30; }); sama(s.kerajaan.jawatan, null);
  s = sediaYB("PAS", "parlimen", x => { x.partyInternal.internalStanding = 90; }); sama(s.kerajaan.jawatan, null, "PN pembangkang");
});
ujian("Perdana Menteri: Presiden parti utama gabungan terbesar (PKR dalam PH)", () => {
  const s = sediaYB("PKR", "parlimen", x => { x.player.rankIdx = 5; }); sama(s.kerajaan.jawatan.kod, "PM"); betul(s.kerajaan.pm.pemain); sama(s.kerajaan.pm.nama, "Uji");
  const u = sediaYB("DAP", "parlimen", x => { x.player.rankIdx = 5; }); betul(u.kerajaan.jawatan.kod !== "PM", "DAP bukan parti utama PH");
});
ujian("Kementerian: isu bulanan, pilihan populis tolak bajet, abai = Prestasi −1; lawatan sekali sebulan", () => {
  const s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 60; }); majuN(1); betul(s.kerajaan.isu && !s.kerajaan.isu.selesai);
  const b = s.kerajaan.bajet, a = s.parliament.pmApproval; betul(KJ.pilihIsu(s, "populis")); sama(s.kerajaan.bajet, b - 300); sama(s.parliament.pmApproval, a + 2); sama(KJ.bolehIsu(s, "teknokrat"), "sebab.tiada");
  betul(KJ.lawatan(s)); sama(KJ.bolehLawatan(s), "sebab.sebulan");
  majuN(1); const pr = s.kerajaan.prestasi; majuN(1); betul(s.kerajaan.prestasi <= pr - 1 + 0, "abai −1");
});
ujian("Rombakan: Kepercayaan < 35 = digugurkan", () => {
  const s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 60; }); store.update(x => { x.kerajaan.kepercayaan = 20; }); KJ.lantik(s, () => 0.01, "rombakan"); sama(s.kerajaan.jawatan, null);
});
ujian("Dewan: sidang Mac untuk wakil; RUU kerajaan lulus dengan majoriti; ingkar whip 3 kali = digantung", () => {
  const s = sediaYB("UMNO", "parlimen", x => { x.partyInternal.internalStanding = 60; x.meta.year = 2028; x.meta.monthIdx = 1; x.parliament.majoritySeats = 140; }); majuN(1);
  const a = s.kerajaan.dewan.aktif; betul(a && a.ruu.length === 2, "sidang dibuka"); sama(a.soalan.peranan, "jawab");
  const i = a.ruu.findIndex(r => KJ.cariRUU(r.id).kerajaan); betul(KJ.bentang(s, i)); KJ.undi(s, 1 - i, "sokong");
  majuN(1, () => 0.5); const L2 = s.kerajaan.dewan.lalu; betul(L2.ruu[i].lulus, "RUU kerajaan lulus"); betul(L2.ruu[1 - i].ingkar, "sokong RUU pembangkang = ingkar"); sama(s.kerajaan.ingkar, 1);
  store.update(x => { x.kerajaan.ingkar = 2; x.meta.year = 2028; x.meta.monthIdx = 5; }); majuN(1); const b = s.kerajaan.dewan.aktif; const j = b.ruu.findIndex(r => !KJ.cariRUU(r.id).kerajaan); KJ.undi(s, j, "sokong");
  const k0 = s.partyInternal.internalStanding; majuN(1, () => 0.5); sama(s.kerajaan.jawatan, null, "digantung"); betul(s.partyInternal.internalStanding <= k0 - 25);
});
ujian("PM: kestabilan susut; Bubar selepas 3 tahun menetapkan PRU; kestabilan rendah boleh menjatuhkan kerajaan", () => {
  const s = sediaYB("PKR", "parlimen", x => { x.player.rankIdx = 5; }); const k = s.kerajaan.kestabilan; majuN(1); sama(s.kerajaan.kestabilan, k - 2);
  sama(KJ.bolehPM(s, "BUBAR"), "sebab.bubar"); store.update(x => { x.kerajaan.pruTerakhir -= 40; }); betul(KJ.tindakanPM(s, "BUBAR")); sama(s.pru.bubar.y * 12 + s.pru.bubar.m, s.meta.year * 12 + s.meta.monthIdx + 1);
  betul(KJ.tindakanPM(s, "ROMBAK")); sama(KJ.bolehPM(s, "ROMBAK"), "sebab.setahun");
  const u = sediaYB("PKR", "parlimen", x => { x.player.rankIdx = 5; }); store.update(x => { x.kerajaan.kestabilan = 5; }); majuN(1, () => 0.01); sama(u.kerajaan.jawatan, null, "kerajaan jatuh"); betul(!u.kerajaan.pm.pemain);
});
ujian("Negeri: ADUN dalam gabungan pemerintah negeri = EXCO; migrasi simpanan 2.4", () => {
  const s = sediaYB("PAS", "dun", x => { x.partyInternal.internalStanding = 60; x.kawasan.wilayah = "semenanjung"; x.kawasan.demografi = { melayu: 90, cina: 5, india: 5 }; x.kawasan.jenis = "luar"; });
  sama(s.kerajaan.negeri, "PN"); sama(s.kerajaan.jawatan.kod, "EXCO");
  const lama = JSON.parse(store.eksport()); delete lama.kerajaan; betul(store.importJSON(JSON.stringify(lama))); betul(store.getState().kerajaan.pm.nama);
});

// ---------- Fasa 6: Kerjaya ----------
const KR = await import("../src/core/kerjaya.js");
ujian("Riwayat: parti pada masa itu kekal selepas lompat UMNO → PKR → DAP (isu v1)", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.meta.year = 2028; x.meta.monthIdx = 3; x.partyInternal.internalStanding = 100; x.player.reputation = 100; x.election.daftar = true; x.election.cenderung = 90; x.election.kempen = 10; }); majuN(1, () => 0.5);
  betul(KR.lompat(s, "PKR")); store.update(x => { x.kerjaya.lompatAkhir -= 40; }); betul(KR.lompat(s, "DAP"));
  const pts = s.riwayat.map(e => e.pt); sama(pts[0], "UMNO"); betul(s.riwayat.some(e => e.k === "rw.pangkat" && e.pt === "UMNO"), "kemenangan UMNO kekal UMNO");
  const l = s.riwayat.filter(e => e.k === "rw.lompat"); sama(l.length, 2); sama(l[0].pt + ">" + l[1].pt, "PKR>DAP"); sama(l[0].v.dari, "UMNO"); sama(l[1].v.dari, "PKR");
  sama(s.player.partyId, "DAP"); sama(s.player.rankIdx, 0); sama(s.partyInternal.internalStanding, 15);
});
ujian("Lompat sebagai wakil: Perkara 49A kosongkan kerusi, PRK 2 bulan; jawatan kerajaan dilucutkan; had 3 tahun", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState();
  store.update(x => { x.player.wakil = { jenis: "parlimen", kerusi: "Padang Seri", sejak: 2027, pru: 16 }; x.kerajaan.jawatan = { kod: "TM", kem: "BELIA" }; x.kawasan.sokongan = 90; x.player.reputation = 80; });
  betul(KR.lompat(s, "PKR")); sama(s.player.wakil, null); sama(s.kerajaan.jawatan, null); betul(s.pru.prk && s.pru.prk.calon, "PRK dibuka");
  betul(s.pru.prk.calon.calon.find(c => c.pemain).gab === "PH"); sama(KR.bolehKeluar(s), "sebab.lompat");
  betul(PRU.kempen(s, "RUMAH", true)); sama(s.pru.prk.calon.kempen, 1);
  majuN(2, () => 0.5); sama(s.pru.prk, null); betul(s.pru.prkLalu && s.pru.prkLalu.jadual.length >= 2); betul(s.riwayat.some(e => e.k.startsWith("rw.prk_")));
});
ujian("Dipecat (ingkar whip 3 kali): bebas, kerusi kekal; sertai parti lain tanpa PRK", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(x => { x.player.wakil = { jenis: "parlimen", kerusi: "Padang Seri", sejak: 2027, pru: 16 }; });
  KR.pecat(s); betul(s.kerjaya.bebas); sama(ER.senaraiTindakan(s).length, 0); sama(EL.status(s).jenis, "bebas"); sama(PRU.peluangCalon(s, "parlimen"), 0);
  betul(KR.lompat(s, "PAS")); betul(s.player.wakil, "kerusi kekal"); sama(s.pru.prk || null, null); betul(!s.kerjaya.bebas); betul(s.riwayat.some(e => e.k === "rw.sertai"));
});
ujian("Tawaran lompat: muncul bila terpinggir; terima = pangkat baharu, Kedudukan 35, Reputasi −8", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(x => { x.player.reputation = 70; x.partyInternal.internalStanding = 20; x.player.rankIdx = 2; });
  majuN(1, () => 0.01); betul(s.kerjaya.tawaran, "tawaran"); const t0 = s.kerjaya.tawaran; betul(PARTIES[t0.parti].coalition !== "BN");
  const r = s.player.reputation; betul(KR.terimaTawaran(s)); sama(s.player.partyId, t0.parti); sama(s.player.rankIdx, t0.pangkat); sama(s.partyInternal.internalStanding, 35); sama(s.player.reputation, r - 8);
});
ujian("Keluarga & umur: AP habis = Keharmonian −2; masa keluarga +8; umur +1 setiap Januari; peristiwa keluarga", () => {
  store.baharu("PAS", "Uji"); const s = store.getState(); const h = s.kerjaya.harmoni;
  store.update(x => { x.player.ap = 0; }); majuN(1); sama(s.kerjaya.harmoni, h - 2); betul(KR.masaKeluarga(s)); sama(s.kerjaya.harmoni, h + 6); sama(KR.bolehMasa(s), "sebab.sebulan");
  const u = s.kerjaya.umur; store.update(x => { x.meta.monthIdx = 11; }); majuN(1); sama(s.kerjaya.umur, u + 1);
  store.update(x => { x.meta.turn += 12; }); majuN(1); betul(s.kerjaya.peristiwa, "peristiwa keluarga"); const ok = KR.jawabPeristiwa(s, false); betul(ok); sama(s.kerjaya.peristiwa, null);
});
ujian("Gelaran: Datuk selepas 24 bulan berjawatan; Tan Sri selepas 48 bulan Menteri", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); store.update(x => { x.kerajaan.jawatan = { kod: "MENTERI", kem: "KEWANGAN" }; x.kerajaan.rombakan = null; x.pru.bubar = { y: 2040, m: 0 }; x.player.wakil = { jenis: "parlimen", kerusi: "X", sejak: 2026, pru: 16 }; });
  majuN(24); betul(s.kerjaya.gelaran.some(g => g.kod === "DATUK")); majuN(24); betul(s.kerjaya.gelaran.some(g => g.kod === "TAN_SRI")); betul(s.riwayat.some(e => e.k === "rw.gelaran"));
});
ujian("Tamat kerjaya: bersara ≥ 60; permainan beku; penjara pada tahanan kedua; Legasi & tahap", () => {
  store.baharu("UMNO", "Uji"); const s = store.getState(); betul(!KR.bersara(s), "terlalu muda"); store.update(x => { x.kerjaya.umur = 61; });
  betul(KR.bersara(s)); betul(s.kerjaya.tamat && s.kerjaya.tamat.legasi >= 0); const t0 = s.meta.turn; majuN(1); sama(s.meta.turn, t0, "beku");
  store.baharu("UMNO", "Uji"); const u = store.getState(); store.update(x => { x.player.sprmHeat = 95; }); majuN(1); store.update(x => { x.player.sprmHeat = 95; }); majuN(1);
  sama(u.kerjaya.tamat && u.kerjaya.tamat.sebab, "penjara"); betul(["ahli", "pemimpin", "tokoh", "negarawan", "legenda"].includes(KR.tahap(u.kerjaya.tamat.legasi)));
  const lama = JSON.parse(store.eksport()); delete lama.kerjaya; delete lama.riwayat; betul(store.importJSON(JSON.stringify(lama))); betul(store.getState().kerjaya.umur === 35 && store.getState().riwayat.length === 1);
});
console.log(`${lulus} lulus, ${gagal} gagal, ${lulus + gagal} ujian.`); if (gagal) process.exitCode = 1;
