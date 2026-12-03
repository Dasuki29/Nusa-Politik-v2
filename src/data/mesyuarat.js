// src/data/mesyuarat.js — Fasa 3: nama mesyuarat ikut parti & kolam usul (dwibahasa).
// Teks boleh mengandungi {parti}. ⚠️ Bulan mesyuarat & nilai sokongan ialah nilai permainan.
const R = (bm, en = bm) => ({ bm, en });

export const JADUAL = { cawangan: 1, bahagian: 5, pusat: 10 };   // Feb, Jun, Nov (indeks bulan)
export const PERINGKAT = ["cawangan", "bahagian", "pusat"];

const N_WARLORD = { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Mesyuarat Perwakilan Bahagian", "Division Delegates' Meeting"), pusat: R("Perhimpunan Agung", "General Assembly") };
export const NAMA = {
  UMNO: { ...N_WARLORD, pusat: R("Perhimpunan Agung UMNO", "UMNO General Assembly") },
  BERSATU: { ...N_WARLORD, pusat: R("Perhimpunan Agung Tahunan BERSATU", "BERSATU Annual General Assembly") },
  PKR: { cawangan: R("Mesyuarat Ranting", "Ranting Meeting"), bahagian: R("Mesyuarat Agung Cabang", "Cabang General Meeting"), pusat: R("Kongres Nasional KEADILAN", "KEADILAN National Congress") },
  DAP: { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Konvensyen Negeri", "State Convention"), pusat: R("Kongres Kebangsaan DAP", "DAP National Congress") },
  PAS: { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Mesyuarat Agung Kawasan", "Kawasan General Meeting"), pusat: R("Muktamar PAS", "PAS Muktamar") },
  AMANAH: { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Mesyuarat Kawasan", "Kawasan Meeting"), pusat: R("Konvensyen Nasional AMANAH", "AMANAH National Convention") },
  GPS: { cawangan: R("Mesyuarat Cawangan PBB", "PBB Branch Meeting"), bahagian: R("Mesyuarat Bahagian PBB", "PBB Division Meeting"), pusat: R("Perhimpunan Perwakilan PBB", "PBB Delegates' Assembly") },
  GRS: { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Mesyuarat Bahagian", "Division Meeting"), pusat: R("Perhimpunan Perwakilan GRS", "GRS Delegates' Assembly") },
  WARISAN: { cawangan: R("Mesyuarat Cawangan", "Branch Meeting"), bahagian: R("Mesyuarat Bahagian", "Division Meeting"), pusat: R("Perhimpunan Perwakilan Warisan", "Warisan Delegates' Assembly") }
};

/* Usul: jenis lokaliti | politik | dasar; aliran pimpinan | pembaharuan | netral; asas = sokongan dewan asas (%).
   tag: bercanggah (Syura boleh sekat) · ma63 (Penentu Serantau: mata wang utama) · pecah (Penentu Serantau: Kedudukan −).
   enjin: hadkan kepada enjin tertentu (pilihan). */
export const USUL = [
  // cawangan
  { id: "c_surau", p: "cawangan", jenis: "lokaliti", aliran: "netral", asas: 62, tajuk: R("Dana gotong-royong baik pulih surau dan balai raya", "Community fund to repair the surau and village hall") },
  { id: "c_ahli", p: "cawangan", jenis: "politik", aliran: "pimpinan", asas: 58, tajuk: R("Kempen tambah ahli baharu {parti} sebelum PRU", "Drive to recruit new {parti} members before the general election") },
  { id: "c_belia", p: "cawangan", jenis: "dasar", aliran: "pembaharuan", asas: 47, tajuk: R("Kuota 30% AJK cawangan untuk belia bawah 35 tahun", "30% of branch committee seats for under-35s") },
  { id: "c_wanita", p: "cawangan", jenis: "dasar", aliran: "pembaharuan", asas: 45, tajuk: R("Sekurang-kurangnya seorang wanita dalam setiap jawatan utama cawangan", "At least one woman among the branch's main officers") },
  { id: "c_derma", p: "cawangan", jenis: "politik", aliran: "netral", asas: 55, tajuk: R("Laporan kewangan cawangan dibentang setiap suku tahun", "Branch accounts presented every quarter") },
  { id: "c_hiburan", p: "cawangan", jenis: "dasar", aliran: "netral", asas: 50, tag: "bercanggah", enjin: ["ULAMAK_MOVEMENT"], tajuk: R("Konsert amal bercampur untuk kutipan derma cawangan", "Mixed charity concert to raise branch funds") },
  { id: "c_ma63", p: "cawangan", jenis: "dasar", aliran: "netral", asas: 60, tag: "ma63", enjin: ["REGIONAL_KINGMAKER"], tajuk: R("Kelas kesedaran hak MA63 untuk ahli cawangan", "MA63 rights awareness classes for branch members") },
  // bahagian
  { id: "b_kerusi", p: "bahagian", jenis: "politik", aliran: "pimpinan", asas: 64, tajuk: R("Kerusi PRU kawasan ini kekal milik {parti} dalam gabungan", "This area's election seat stays with {parti} in the coalition") },
  { id: "b_penggal", p: "bahagian", jenis: "dasar", aliran: "pembaharuan", asas: 40, tajuk: R("Had dua penggal bagi ketua peringkat bahagian", "Two-term limit for division-level chiefs") },
  { id: "b_audit", p: "bahagian", jenis: "politik", aliran: "pembaharuan", asas: 44, tajuk: R("Audit bebas dana bahagian", "Independent audit of division funds") },
  { id: "b_calon", p: "bahagian", jenis: "politik", aliran: "pimpinan", asas: 60, tajuk: R("Calon PRU mesti mendapat restu ketua bahagian", "Election candidates must be endorsed by the division chief") },
  { id: "b_kos", p: "bahagian", jenis: "dasar", aliran: "netral", asas: 57, tajuk: R("Desak kerajaan kawal harga barang keperluan", "Urge the government to control the price of essentials") },
  { id: "b_pakatan", p: "bahagian", jenis: "politik", aliran: "netral", asas: 49, tag: "pecah", enjin: ["REGIONAL_KINGMAKER"], tajuk: R("Bertanding solo di kerusi parti komponen yang lemah", "Contest alone in seats held by weak component parties") },
  { id: "b_syariah", p: "bahagian", jenis: "dasar", aliran: "netral", asas: 52, tag: "bercanggah", enjin: ["ULAMAK_MOVEMENT"], tajuk: R("Longgarkan syarat calon bukan ulamak untuk jawatan negeri", "Relax rules for non-ulama candidates to state posts") },
  { id: "b_royalti", p: "bahagian", jenis: "dasar", aliran: "netral", asas: 63, tag: "ma63", enjin: ["REGIONAL_KINGMAKER"], tajuk: R("Tuntut royalti minyak 20% untuk negeri", "Demand 20% oil royalty for the state") },
  // pusat
  { id: "p_ekonomi", p: "pusat", jenis: "dasar", aliran: "pimpinan", asas: 66, tajuk: R("Sokong Ucapan Dasar Presiden tentang ekonomi rakyat", "Back the President's policy speech on the people's economy") },
  { id: "p_gabungan", p: "pusat", jenis: "politik", aliran: "pimpinan", asas: 61, tajuk: R("Kekalkan {parti} dalam gabungan sedia ada hingga PRU", "Keep {parti} in its current coalition until the general election") },
  { id: "p_dana", p: "pusat", jenis: "dasar", aliran: "pembaharuan", asas: 42, tajuk: R("Akta pembiayaan politik yang telus", "A transparent political financing act") },
  { id: "p_pemilihan", p: "pusat", jenis: "politik", aliran: "pembaharuan", asas: 38, tajuk: R("Semua jawatan tertinggi wajib dipertandingkan", "All top posts must be contested") },
  { id: "p_pendidikan", p: "pusat", jenis: "dasar", aliran: "netral", asas: 56, tajuk: R("Biasiswa penuh untuk anak luar bandar", "Full scholarships for rural children") },
  { id: "p_tafsir", p: "pusat", jenis: "dasar", aliran: "netral", asas: 48, tag: "bercanggah", enjin: ["ULAMAK_MOVEMENT"], tajuk: R("Kerjasama pilihan raya dengan parti sekular", "Electoral pact with a secular party") },
  { id: "p_ma63", p: "pusat", jenis: "dasar", aliran: "netral", asas: 62, tag: "ma63", enjin: ["REGIONAL_KINGMAKER"], tajuk: R("Kembalikan kuasa kesihatan dan pendidikan kepada negeri (MA63)", "Return health and education powers to the state (MA63)") }
];
