# Catatan Perubahan

## v2.6.0 — Fasa 6: Kerjaya (mockup dipersetujui 3 Dis 2026; fasa terakhir pelan berperingkat)

- **Lompat parti** (tab Parti):
  - Tawaran daripada parti lain (8% sebulan) apabila Reputasi ≥ 55 atau wakil rakyat dan Kedudukan ≤ 35; luput 2 bulan; pangkat baharu 1–3, Kedudukan 35, Reputasi −8, Sokongan Kawasan −15.
  - Keluar sendiri (dua kali tekan untuk sahkan): pangkat 0, Kedudukan 15, Reputasi −12; had sekali setiap 3 tahun; hanya parti yang bertanding di wilayah kawasan anda.
  - **Undang-undang antilompat (Perkara 49A)**: wakil rakyat yang keluar parti → kerusi dikosongkan → **PRK** 2 bulan kemudian (kempen 4 tindakan, calon parti baharu). Jawatan kerajaan dilucutkan.
  - **Dipecat** (ingkar whip 3 kali, menggantikan "digantung" Fasa 5): wakil / ahli bebas, kerusi kekal (pengecualian 49A); gerak parti, pemilihan, mesyuarat & pencalonan PRU tidak tersedia sehingga menyertai parti lain (tanpa PRK).
- **Riwayat Kerjaya** (Profil): setiap peristiwa (mula, pemilihan, PRU / PRK, lantikan, lompat, pecat, gelaran, tamat) direkod dengan **parti pada masa itu**, jadi sejarah UMNO → PKR → DAP kekal tepat (isu v1).
- **Umur & keluarga**: umur mula 35 (+1 setiap Januari); pasangan & anak rekaan; Keharmonian (−2 jika semua AP digunakan, Masa bersama keluarga +8, bawah 30 risiko skandal); 4 peristiwa keluarga (anak sertai sayap, saham pasangan, majlis kahwin, cuti).
- **Gelaran**: Datuk (24 bulan berjawatan kerajaan), Tan Sri (48 bulan Menteri / MB / TPM / PM), Tun (12 bulan PM); awalan pada nama & pasangan (Datin / Puan Sri / Toh Puan).
- **Rumusan Kerjaya**: tamat apabila bersara (umur ≥ 60), umur 75, atau dipenjara (ditahan SPRM kali kedua). Skor Legasi, tahap (Ahli Biasa → Legenda Politik), puncak jawatan kerajaan & parti (dengan parti), pilihan raya dimenangi, sejarah parti, gelaran, siasatan SPRM, pencapaian; **kad PNG** untuk dikongsi; permainan dibekukan.
- ⚠️ Kebarangkalian tawaran, kos lompat, keharmonian, syarat gelaran, had umur dan formula Legasi ialah nilai permainan. Pengecualian kerusi bagi ahli yang dipecat kemudian menyertai parti lain dimodelkan secara ringkas. Semua nama watak rekaan.
- Simpanan 2.1–2.5 dimigrasi automatik (riwayat bermula dari titik migrasi).
- Ujian: `tools/ujian.mjs` (49), `tools/ujian-pelayar.mjs` (+ tawaran, PRK, riwayat, keluarga, rumusan & kad PNG, BM/EN, 390px).

## v2.5.0 — Fasa 5: Kerajaan (mockup dipersetujui 3 Dis 2026)

- **Tab baharu 🇲🇾 Kerajaan**; Tetapan berpindah ke butang ⚙️ dalam HUD (tab bawah kekal 5).
- **Lantikan selepas PRU** (dan rombakan setiap 18 bulan oleh PM NPC):
  - Persekutuan (Ahli Parlimen, gabungan dalam kerajaan): Timbalan Menteri (Kedudukan ≥ 50), Menteri (pangkat parti 4+, Kedudukan ≥ 70 / Kepercayaan PM ≥ 70), Timbalan Perdana Menteri (Timbalan Presiden / Presiden), **Perdana Menteri** (Presiden parti utama gabungan terbesar: PH–PKR, BN–UMNO, PN–BERSATU ⚠️, GPS, GRS, WARISAN).
  - Negeri (ADUN, gabungan memerintah negeri ikut demografi wilayah): EXCO, Menteri Besar / Ketua Menteri.
  - Kepercayaan PM < 35 semasa rombakan = digugurkan. Elaun jawatan ditambah kepada elaun wakil.
- **Kementerian** (8 portfolio): meter Prestasi, Bajet RM 2,000 juta setahun; isu bulanan dengan 3 pilihan (populis / teknokrat / naungan; 11 isu dwibahasa); isu tidak dijawab = Prestasi −1, Kepercayaan −1; Lawatan kerja sekali sebulan.
- **Dewan Rakyat / DUN** bersidang Mac, Julai, Oktober: Waktu Pertanyaan (menjawab sebagai Menteri / EXCO, bertanya sebagai ahli dewan), 2 RUU (kerajaan & persendirian), bentang RUU (2 AP), lobi (RM 10,000, +6 undi), undi dengan **whip**; ingkar whip −10 Kepercayaan, −5 Kedudukan; 3 kali = keahlian digantung (Kedudukan −25, jawatan dilucutkan). Keputusan sidang lalu boleh dibuka.
- **Pejabat Perdana Menteri**: Kelulusan rakyat & Kestabilan gabungan (susut 2 sebulan); Penuhi tuntutan rakan, Rombakan kabinet (sekali setahun), Bubar Parlimen (selepas 3 tahun → PRU awal); Kestabilan < 30 = risiko undi tidak percaya; RUU kerajaan gagal = Kestabilan −10.
- Populariti kerajaan kini memberi ayunan PRU kepada gabungan PM (bukan PH sahaja).
- ⚠️ Syarat lantikan, elaun jawatan, bulan sidang, saiz DUN (56), nilai meter dan kesan pilihan ialah nilai permainan. Semua watak rekaan, termasuk PM NPC.
- Simpanan 2.1–2.4 dimigrasi automatik.
- Ujian: `tools/ujian.mjs` (42), `tools/ujian-pelayar.mjs` (+ kementerian, Dewan, ⚙️ Tetapan, BM/EN, 390px).

## v2.4.0 — Fasa 4: PRU (mockup dipersetujui 3 Dis 2026)

- **PRU16** dalam permainan: Parlimen dibubarkan Julai, Ogos atau September 2027 (berbenih setiap permainan), selaras laporan 26 Nov 2026 bahawa PRU16 sekitar Hari Kebangsaan 2027 dan tidak lewat Februari 2028. PRU seterusnya 48–58 bulan kemudian.
- **Aliran 3 bulan** dalam kad PRU di tab Kawasan + sepanduk HUD:
  1. **Pencalonan**: pilih Parlimen atau DUN (kelayakan Fasa 3); Lobi (nama ikut enjin) dan Bukti calon boleh menang; hantar permohonan. Peluang dicalonkan ikut enjin (Warlord: Kedudukan & Sokongan Kawasan; Kader: + Reputasi; Syura: Restu Ulamak ≥ 30; Penentu Serantau: skor konsensus). Penyandang +25%.
  2. **Penamaan calon & kempen**: risiko kerusi diberi kepada komponen ikut demografi (MCA / MIC, DAP / PKR / AMANAH, PAS / BERSATU, SUPP / PRS); pesaing NPC rekaan; tinjauan bahagian undi dengan peluang + julat (ayunan nasional belum diketahui); 4 tindakan kempen (had 8 mata). Politik wang: Panas SPRM +15 dan 25% petisyen pilihan raya jika menang.
  3. **Keputusan**: jadual undi & majoriti kerusi anda; keputusan nasional 222 kerusi (asas PRU15 + ayunan berbenih, populariti kerajaan) dan pembentukan kerajaan (gabungan terbesar + rakan hingga 112).
- **Menang**: YB Ahli Parlimen / ADUN, elaun wakil RM 13,700 / RM 7,000 sebulan, Kedudukan +5, Reputasi +3, Sokongan Kawasan +5; penyandang +3 mata undi pada PRU berikutnya. Kalah −5; tidak dicalonkan −3.
- ⚠️ Kerjasama kerajaan perpaduan (seperti PRN 2023): rakan sekerajaan tidak bertanding menentang anda di Semenanjung; 60% undi mereka berpindah kepada anda.
- ⚠️ Kecenderungan undi komuniti, ayunan, elaun, peluang pencalonan dan DUN serentak dengan Parlimen ialah nilai permainan. Semua nama calon rekaan.
- Profil: baris Wakil rakyat. Simpanan 2.1–2.3 dimigrasi automatik.
- Ujian: `tools/ujian.mjs` (35), `tools/ujian-pelayar.mjs` (+ pencalonan, kempen, keputusan PRU, BM/EN, 390px).

## v2.3.0 — Fasa 3: Mesyuarat & Kawasan (mockup dipersetujui 3 Dis 2026)

- **Mesyuarat Tahunan** dalam tab Parti: Cawangan (Feb), Bahagian (Jun), Pusat (Nov); nama ikut parti (Perhimpunan Agung UMNO, Kongres Nasional KEADILAN, Kongres Kebangsaan DAP, Muktamar PAS, Konvensyen Nasional AMANAH, Perhimpunan Perwakilan PBB / GRS / Warisan …).
  - 3 usul (Lokaliti / Politik / Dasar) daripada 22 usul dwibahasa; tiada ulangan dalam 2 tahun.
  - Peranan muktamad: Bawa usul (2 AP, satu sahaja), Bahas sokong / bantah (1 AP), Undi sokong / bantah / berkecuali (percuma). Kesan dikira apabila mesyuarat ditutup pada akhir bulan; tiada pilihan = berkecuali.
  - Sokongan dewan dijangka, blok penentang (Kuat / Sederhana / Lemah) dan peluang lulus; ganjaran Pembawa lebih besar bagi usul sukar.
  - Hadir: Cawangan semua; Bahagian pangkat 2 ke atas; Pusat majlis pusat ke atas atau Kedudukan ≥ 60.
  - Ikut enjin: Warlord (blok pimpinan +8; membantah usul pimpinan: Reputasi +2, Kedudukan −4), Kader (usul slate anda +10%; usul Dasar lulus: mata wang utama +4), Syura (usul bercanggah boleh disekat Majlis Syura 60%; membawanya: Restu −6), Penentu Serantau (usul MA63: mata wang utama +5; usul memecahkan komponen: Kedudukan −3).
  - Keputusan mesyuarat lalu boleh dibuka dalam kad.
- **Tab Kawasan 📍** (tab bawah menjadi 5): kerusi Parlimen + DUN rekaan ikut wilayah (Semenanjung / Sarawak / Sabah), jenis (Bandar / Separa Bandar / Luar Bandar), pengundi dan demografi.
  - Sokongan Kawasan & Jentera (0–100): susut 1 sebulan jika tiada aktiviti atau isu diselesaikan.
  - Isu Tempatan: satu setiap 2 bulan (maks 3); selesai dengan dana (+4, Reputasi +1, 1 AP), bawa ke mesyuarat sebagai usul Lokaliti (lulus +5), atau abai (−3); luput 3 bulan (−3).
  - Aktiviti Kawasan sekali sebulan (2 AP): Gotong-royong, Program kesihatan, Kelas tuisyen, Dialog rakyat.
  - Kelayakan calon PRU: DUN = pangkat 2 + Sokongan 50; Parlimen = pangkat 3 + Sokongan 60 (pencalonan dalam Fasa 4).
- ⚠️ Bulan mesyuarat, syarat hadir, kos, nilai sokongan dan syarat kelayakan ialah nilai permainan. Nama kerusi rekaan.
- Simpanan 2.1 / 2.2 dimigrasi automatik.
- Ujian: `tools/ujian.mjs` (30), `tools/ujian-pelayar.mjs` (+ mesyuarat, kawasan, BM/EN, 390px).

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
