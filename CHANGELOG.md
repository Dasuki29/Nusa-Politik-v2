# Catatan Perubahan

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
