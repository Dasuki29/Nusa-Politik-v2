// src/data/kerajaan.js — Fasa 5: kementerian, isu kementerian, RUU & soalan Dewan (dwibahasa).
// ⚠️ Bajet, kesan pilihan dan bulan sidang ialah nilai permainan. Semua watak rekaan.
const R = (bm, en = bm) => ({ bm, en });

export const PARTI_UTAMA = { PH: "PKR", BN: "UMNO", PN: "BERSATU", GPS: "GPS", GRS: "GRS", WARISAN: "WARISAN" };   // ⚠️ PN: calon PM PRU15 daripada BERSATU
export const SIDANG = [2, 6, 9];   // Mac, Julai, Oktober (indeks bulan)
export const DUN_KERUSI = 56;      // ⚠️ saiz DUN purata permainan

export const KEMENTERIAN = [
  { id: "KEWANGAN", ikon: "🏦", nama: R("Kewangan", "Finance") },
  { id: "PENDIDIKAN", ikon: "🏫", nama: R("Pendidikan", "Education") },
  { id: "KESIHATAN", ikon: "🩺", nama: R("Kesihatan", "Health") },
  { id: "DALAM_NEGERI", ikon: "🛡️", nama: R("Dalam Negeri", "Home Affairs") },
  { id: "PENGANGKUTAN", ikon: "🚆", nama: R("Pengangkutan", "Transport") },
  { id: "PERDAGANGAN", ikon: "🛒", nama: R("Perdagangan Dalam Negeri", "Domestic Trade") },
  { id: "LUAR_BANDAR", ikon: "🌾", nama: R("Kemajuan Desa", "Rural Development") },
  { id: "BELIA", ikon: "⚽", nama: R("Belia dan Sukan", "Youth and Sports") }
];
export const BAJET_TAHUNAN = 2000;   // RM juta

/** Nama jawatan dwibahasa. */
export function namaJawatan(j) {
  if (!j) return null;
  const k = j.kem && KEMENTERIAN.find(x => x.id === j.kem);
  switch (j.kod) {
    case "TM": return R(`Timbalan Menteri ${k.nama.bm}`, `Deputy Minister of ${k.nama.en}`);
    case "MENTERI": return R(`Menteri ${k.nama.bm}`, `Minister of ${k.nama.en}`);
    case "TPM": return R("Timbalan Perdana Menteri", "Deputy Prime Minister");
    case "PM": return R("Perdana Menteri", "Prime Minister");
    case "EXCO": return R(`EXCO ${k.nama.bm} Negeri`, `State EXCO for ${k.nama.en}`);
    case "MB": return R("Menteri Besar / Ketua Menteri", "Chief Minister");
    default: return R(j.kod);
  }
}

/** Kesan jenis pilihan isu. */
export const PILIHAN = {
  populis: { bajet: -300, kelulusan: 2, prestasi: 1, rep: 2 },
  teknokrat: { ap: 1, prestasi: 4, kelulusan: -1 },
  naungan: { secondary: 15, sprm: 10, prestasi: -2 }
};
/** Isu bulanan: kem = khusus kementerian (null = umum). p = label tiga pilihan [populis, teknokrat, naungan]. */
export const ISU = [
  { kod: "minyak", kem: "KEWANGAN", tajuk: R("Harga minyak masak naik", "Cooking oil prices rise"), p: [R("Lanjut subsidi bersasar", "Extend targeted subsidies"), R("Rasionalisasi berperingkat", "Phase out gradually"), R("Kontrak pembekal kroni", "Contract a crony supplier")] },
  { kod: "guru", kem: "PENDIDIKAN", tajuk: R("Kekurangan guru di sekolah pedalaman", "Teacher shortage in interior schools"), p: [R("Elaun khas guru pedalaman", "Special allowance for interior teachers"), R("Rombak sistem penempatan", "Overhaul the posting system"), R("Lantik guru melalui syarikat rakan", "Hire teachers through an allied firm")] },
  { kod: "klinik", kem: "KESIHATAN", tajuk: R("Kesesakan wad kecemasan", "Overcrowded emergency wards"), p: [R("Klinik 24 jam percuma", "Free 24-hour clinics"), R("Sistem triaj digital", "Digital triage system"), R("Swastakan perkhidmatan kepada syarikat sahabat", "Outsource to a friendly company")] },
  { kod: "jenayah", kem: "DALAM_NEGERI", tajuk: R("Kes penipuan dalam talian meningkat", "Online scams on the rise"), p: [R("Dana pampasan mangsa", "Victim compensation fund"), R("Pasukan khas siasatan siber", "Cyber investigation task force"), R("Kontrak sistem pemantauan tanpa tender", "Untendered surveillance contract")] },
  { kod: "lrt", kem: "PENGANGKUTAN", tajuk: R("Gangguan tren aliran ringan", "Light rail disruptions"), p: [R("Tambang percuma sebulan", "A month of free fares"), R("Audit penyelenggaraan menyeluruh", "Full maintenance audit"), R("Anugerah kontrak baik pulih kepada penyokong", "Award repair deal to supporters")] },
  { kod: "ayam", kem: "PERDAGANGAN", tajuk: R("Bekalan ayam terputus", "Chicken supply shortage"), p: [R("Harga siling & subsidi penternak", "Price ceiling & farmer subsidy"), R("Buka import terkawal", "Open controlled imports"), R("Permit import kepada syarikat rakan", "Import permits for allied firms")] },
  { kod: "jalan", kem: "LUAR_BANDAR", tajuk: R("Jalan kampung rosak selepas banjir", "Village roads damaged after floods"), p: [R("Peruntukan segera semua kampung", "Emergency funds for every village"), R("Pelan pembaikan ikut keutamaan", "Priority-based repair plan"), R("Projek kepada kontraktor parti", "Projects for party contractors")] },
  { kod: "kerja", kem: "BELIA", tajuk: R("Pengangguran graduan", "Graduate unemployment"), p: [R("Elaun graduan menganggur", "Allowance for jobless graduates"), R("Program latihan semula industri", "Industry reskilling programme"), R("Geran kepada NGO belia parti", "Grants for party youth NGOs")] },
  { kod: "banjir", kem: null, tajuk: R("Banjir besar di pantai timur", "Major floods on the east coast"), p: [R("Bantuan tunai mangsa", "Cash aid for victims"), R("Pelan tebatan banjir jangka panjang", "Long-term flood mitigation plan"), R("Agih bantuan melalui jentera parti", "Channel aid through party machinery")] },
  { kod: "viral", kem: null, tajuk: R("Kakitangan kementerian tular kerana salah laku", "Ministry staff go viral for misconduct"), p: [R("Permohonan maaf & pampasan", "Apology & compensation"), R("Siasatan dalaman bebas", "Independent internal probe"), R("Lindungi pegawai yang setia", "Shield the loyal officer")] },
  { kod: "aduan", kem: null, tajuk: R("Aduan kelewatan bayaran kepada kontraktor kecil", "Complaints of late payment to small contractors"), p: [R("Bayar segera semua tunggakan", "Pay all arrears now"), R("Sistem bayaran digital", "Digital payment system"), R("Utamakan kontraktor penyokong", "Prioritise supporter contractors")] }
];

/** RUU: kerajaan = dibentang kerajaan; selainnya usul persendirian pembangkang. */
export const RUU = [
  { id: "bajet", kerajaan: true, tajuk: R("RUU Perbekalan (Bajet)", "Supply Bill (Budget)") },
  { id: "cukai", kerajaan: true, tajuk: R("RUU Cukai Jualan (Pindaan)", "Sales Tax (Amendment) Bill") },
  { id: "data", kerajaan: true, tajuk: R("RUU Perlindungan Data Peribadi (Pindaan)", "Personal Data Protection (Amendment) Bill") },
  { id: "keselamatan", kerajaan: true, tajuk: R("RUU Keselamatan Dalam Talian", "Online Safety Bill") },
  { id: "gaji", kerajaan: true, tajuk: R("RUU Gaji Minimum (Pindaan)", "Minimum Wage (Amendment) Bill") },
  { id: "penggal", kerajaan: false, tajuk: R("RUU Had Dua Penggal Perdana Menteri", "Two-Term Limit for Prime Minister Bill") },
  { id: "dana", kerajaan: false, tajuk: R("RUU Pembiayaan Politik", "Political Financing Bill") },
  { id: "peruntukan", kerajaan: false, tajuk: R("RUU Peruntukan Saksama Semua Wakil Rakyat", "Equal Allocation for All Representatives Bill") }
];

export const SOALAN = [
  R("Adakah kerajaan akan mengkaji semula cukai jualan barang mewah?", "Will the government review the luxury goods sales tax?"),
  R("Berapakah projek kementerian yang lewat siap tahun ini, dan siapa kontraktornya?", "How many ministry projects are late this year, and who are the contractors?"),
  R("Apakah langkah kerajaan menangani kenaikan kos sara hidup di luar bandar?", "What is the government doing about the rising cost of living in rural areas?"),
  R("Mengapa peruntukan kawasan pembangkang masih tidak sama?", "Why are opposition constituency allocations still unequal?"),
  R("Bilakah janji manifesto tentang perumahan mampu milik akan ditunaikan?", "When will the affordable housing manifesto pledge be delivered?")
];
