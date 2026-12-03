// src/data/kawasan.js — Fasa 3: nama kerusi rekaan ikut wilayah, isu tempatan & aktiviti kawasan.
// ⚠️ Semua nama kerusi rekaan; kos dan kesan ialah nilai permainan.
const R = (bm, en = bm) => ({ bm, en });

export const WILAYAH = { GPS: "sarawak", GRS: "sabah", WARISAN: "sabah" };   // lain: semenanjung
export const NAMA_KERUSI = {
  semenanjung: { parlimen: ["Permatang Delima", "Bukit Cempaka", "Kuala Merbau", "Teluk Kenari", "Padang Seri", "Bandar Seri Mawar", "Tanjung Selasih", "Sungai Puyu Jaya"], dun: ["Sungai Damar", "Kampung Kemuning", "Batu Lintang", "Ulu Rembia", "Taman Melati", "Pekan Cenderai", "Bukit Gelugor Jaya", "Simpang Rawa"] },
  sarawak: { parlimen: ["Batang Kenyalang", "Ulu Rejang Jaya", "Sungai Engkili", "Lubok Antu Baru", "Kuala Tatau Jaya"], dun: ["Nanga Selirik", "Bukit Kelingkang", "Sebangan Jaya", "Long Semadoh Baru", "Rumah Panjang Sebuyau"] },
  sabah: { parlimen: ["Tanjung Kinabatangan", "Bukit Crocker Jaya", "Teluk Marudu Baru", "Kuala Sugut", "Pantai Tempasuk"], dun: ["Kampung Nabawan", "Sungai Labuk Jaya", "Bukit Tambunan", "Pekan Kudat Baru", "Ranau Tinggi"] }
};
/** Demografi asas ikut wilayah & jenis kerusi (% kumpulan utama). */
export const DEMOGRAFI = {
  semenanjung: { luar: { melayu: 78, cina: 14, india: 8 }, separa: { melayu: 58, cina: 30, india: 12 }, bandar: { melayu: 40, cina: 46, india: 14 } },
  sarawak: { luar: { dayak: 62, melayu: 28, cina: 10 }, separa: { dayak: 42, melayu: 33, cina: 25 }, bandar: { cina: 45, melayu: 30, dayak: 25 } },
  sabah: { luar: { kadazan: 55, melayu: 38, cina: 7 }, separa: { kadazan: 40, melayu: 42, cina: 18 }, bandar: { cina: 36, melayu: 34, kadazan: 30 } }
};
/** Jenis kerusi lalai ikut parti (DAP lebih bandar). */
export const JENIS_PARTI = { DAP: ["bandar", "bandar", "separa"], PKR: ["separa", "bandar", "luar"], AMANAH: ["separa", "separa", "luar"] };
export const PENGUNDI = { luar: [38000, 62000], separa: [60000, 95000], bandar: [90000, 150000] };

export const ISU = [
  { kod: "jalan", ikon: "🛣️", kos: 3000, tajuk: R("Jalan kampung berlubang", "Potholed village road"), d: R("Penduduk mengadu jalan masuk ke kampung rosak teruk selepas musim hujan.", "Residents say the village access road is badly damaged after the rains.") },
  { kod: "air", ikon: "🚰", kos: 5000, tajuk: R("Bekalan air kerap terputus", "Frequent water cuts"), d: R("Beberapa lorong tidak mendapat air selama dua hari berturut-turut.", "Several lanes have had no water for two days running.") },
  { kod: "longkang", ikon: "🌊", kos: 2000, tajuk: R("Longkang tersumbat dan banjir kilat", "Blocked drains and flash floods"), d: R("Air bertakung di hadapan rumah setiap kali hujan lebat.", "Water pools outside homes every heavy downpour.") },
  { kod: "lampu", ikon: "💡", kos: 1500, tajuk: R("Lampu jalan rosak", "Broken street lights"), d: R("Lampu jalan taman tidak menyala dan kes kecurian meningkat.", "The estate's street lights are out and thefts are rising.") },
  { kod: "dewan", ikon: "🏛️", kos: 4000, tajuk: R("Dewan serbaguna usang", "Run-down community hall"), d: R("Bumbung dewan bocor dan tidak selamat untuk majlis kenduri.", "The hall roof leaks and is unsafe for weddings.") },
  { kod: "kerja", ikon: "🧑‍💼", kos: 6000, tajuk: R("Belia sukar mendapat kerja", "Young people can't find work"), d: R("Kilang berhampiran mengurangkan pekerja; ramai anak muda menganggur.", "A nearby factory cut jobs; many young people are unemployed.") },
  { kod: "klinik", ikon: "🩺", kos: 4500, tajuk: R("Klinik desa kekurangan doktor", "Rural clinic short of doctors"), d: R("Pesakit menunggu berjam-jam kerana doktor hanya datang dua kali seminggu.", "Patients wait hours because a doctor only visits twice a week.") },
  { kod: "sekolah", ikon: "🏫", kos: 3500, tajuk: R("Bas sekolah tidak mencukupi", "Not enough school buses"), d: R("Murid terpaksa berjalan jauh kerana bas sekolah sentiasa penuh.", "Pupils walk long distances because the school buses are always full.") }
];

export const AKTIVITI = [
  { id: "gotong", myr: 2000, kesan: { sokongan: 3, jentera: 4 }, nama: R("Gotong-royong kampung", "Village clean-up") },
  { id: "kesihatan", myr: 3500, kesan: { sokongan: 4, rep: 1 }, nama: R("Program kesihatan percuma", "Free health screening") },
  { id: "tuisyen", myr: 2500, kesan: { sokongan: 3, jentera: 2 }, nama: R("Kelas tuisyen percuma", "Free tuition classes") },
  { id: "dialog", myr: 800, kesan: { sokongan: 2, jentera: 1 }, nama: R("Dialog bersama rakyat", "Town hall dialogue") }
];
