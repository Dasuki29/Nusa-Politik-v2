# Catatan Perubahan

## v2.2.0 — Fasa 2: Pemilihan Parti Sebenar (mockup dipersetujui 3 Dis 2026)

- **Pertandingan sebenar** menggantikan formula peluang Fasa 1: pesaing NPC berbenih (stabil sepanjang kitaran) termasuk penyandang (+6); kekuatan = Kedudukan + Reputasi + sokongan enjin + kempen; undi dengan **ayunan hari mengundi ±6**.
- **Kerusi berbilang** untuk majlis (MKT 25, CEC 30, JKP 27, AJK Bahagian 20 …): menang jika dalam kedudukan kerusi teratas. ⚠️ MPP, MPT, AJK PAS Pusat, Majlis Tertinggi GPS / GRS / WARISAN dan bilangan pemilih ialah nilai permainan.
- **Anggaran peluang + julat tinjauan** (300 simulasi berbenih), bar julat dan label Selesa / Seimbang / Sukar.
- **Nama watak rekaan** ikut komuniti parti (Melayu, Cina, India, Dayak, Kadazan-Dusun); gabungan nama ahli politik sebenar disekat; tiada nama berganda dalam satu pertandingan. Lokaliti rekaan bagi jawatan cawangan / bahagian.
- **Kempen Pemilihan** (6 bulan sebelum, selepas mendaftar atau ketika mempertahankan), 2 tindakan ikut enjin; kekuatan kempen dihadkan 10.
  - Warlord (UMNO, BERSATU): Jelajah Perwakilan (+perwakilan cenderung), Pakatan dengan Penyandang (+Panas SPRM).
  - Kader (PKR, DAP, AMANAH): sertai **slate** A / B (sekali), Gerakkan Slate, Debat Dasar.
  - Syura (PAS): **tapisan Majlis Syura** (Restu Ulamak minimum 10 + 8 × pangkat); mencabar penyandang Timbalan / Presiden melanggar adab (kekuatan −10, Restu −10); Ziarah Ulamak, Ceramah Pra-Muktamar.
  - Penentu Serantau (GPS, GRS, WARISAN): **senarai konsensus** tanpa pertandingan jika skor konsensus (0.6 Kedudukan + 0.4 mata wang kedua) ≥ 55 + 5 × pangkat; jika tidak, pertandingan terbuka dan Kedudukan −5 akibat perpecahan.
- **Kad Keputusan** dengan jadual undi (8 teratas + anda) dan **Barisan Pimpinan** parti (NPC) yang dikemas kini selepas setiap pemilihan.
- **Pembetulan data PKR**: satu ahli satu undi hanya di peringkat cabang; jawatan pusat diundi perwakilan ikut saiz cabang (pindaan Dis 2024, pemilihan 2025). DAP: Pengerusi Negeri dan jawatan tertinggi dipilih jawatankuasa (dua peringkat).
- Simpanan 2.1.x dimigrasi automatik (barisan pimpinan dijana).
- Ujian: `tools/ujian.mjs` (22), `tools/ujian-pelayar.mjs` (+4 enjin: pertandingan, kempen, keputusan, BM/EN, 390px).

## v2.1.0 — Fasa 1: Teras (mockup dipersetujui 3 Dis 2026)

- **Audit v2.0** (3 Dis 2026): pangkat naik setiap kali Kedudukan 100 (Ketua Cawangan → Timbalan Presiden dalam beberapa bulan); penggal dikira setiap klik (PKR 3/3 penggal dalam beberapa bulan); Dana Naungan UMNO / BERSATU habis selepas 2 kali dan Policy Push PKR / DAP / AMANAH selepas 3 kali; Panas SPRM 100% tanpa akibat; kad tindakan mati; tatal ke tepi pada skrin 390px; tiada simpanan.
- **BM lalai + EN**: semua teks melalui kamus (`src/i18n`), butang BM | EN; data parti dwibahasa.
- **Simpanan automatik** dalam pelayar; eksport / import fail JSON; Permainan Baharu (nama + parti, pengesahan dua kali tekan).
- **Mudah alih dahulu**: lebar 640px, tab bawah Parti · Kronik · Profil · Tetapan, tiada tatal ke tepi pada 390px.
- **AP 6 sebulan**: tindakan 1–2 AP.
- **Pemilihan Parti setiap 3 tahun** (Mei 2028, 2031, …): daftar 6 bulan sebelum; Kedudukan minimum 55 / 70 / 80 / 90 / 95; peluang Selesa / Seimbang / Sukar; menang = naik pangkat (Kedudukan 40), kalah = Kedudukan −15.
- **Penggal** dikira setiap pemilihan dimenangi di jawatan tertinggi; had penggal → Penasihat Parti. ⚠️ Kalah mempertahankan jawatan tertinggi = kembali ke pangkat ke-4.
- **Usul Tiada Pertandingan** (UMNO / BERSATU): pertahan jawatan tertinggi tanpa lawan pada pemilihan berikutnya.
- **Mata wang dalaman diisi semula** setiap bulan ikut enjin.
- **Panas SPRM berakibat**: ≥ 60% risiko siasatan (Kedudukan −10, Reputasi −5); ≥ 90% ditahan reman (Kedudukan −30, Reputasi −15); turun 2 sebulan tanpa tindakan berisiko.
- **Kad mati dibuang**; tindakan dilarang perlembagaan disenaraikan dalam satu baris.
- **Tangga pangkat GPS / GRS / WARISAN** = jawatan parti sahaja (jawatan kerajaan dalam Fasa 5). Fakta perlembagaan disemak dengan sumber (had penggal PKR, DAP, AMANAH; 27 JKP AMANAH; BERSATU ⚠️ laporan 2016).
- Ujian: `tools/ujian.mjs` (14), `tools/ujian-pelayar.mjs`.
