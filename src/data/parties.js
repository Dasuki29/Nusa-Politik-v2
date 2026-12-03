// src/data/parties.js
// Daftar perlembagaan & enjin bagi 9 parti utama (Nusa Politik 2.0).
// Fasa 1: semua teks dwibahasa { bm, en }; tangga pangkat = jawatan PARTI sahaja (jawatan kerajaan dalam Fasa 5).
// Fakta perlembagaan disemak 3 Dis 2026 (lihat SUMBER di hujung fail). ⚠️ = ringkasan permainan, belum disahkan sepenuhnya.

const R = (bm, en = bm) => ({ bm, en });

export const PARTIES = {
  UMNO: {
    id: "UMNO", shortName: "UMNO",
    fullName: R("Pertubuhan Kebangsaan Melayu Bersatu", "United Malays National Organisation"),
    coalition: "BN", color: "#dc2626", baseEngine: "WARLORD_MACHINE",
    constitutionTitle: R("Perlembagaan UMNO (Sistem 191 Bahagian)", "UMNO Constitution (191-Division System)"),
    internalElectionLabel: R("Perwakilan 191 Bahagian (Perhimpunan Agung)", "Electoral College (191 Division Delegates)"),
    primaryCurrencyLabel: R("Pengaruh Bahagian", "Division Influence"),
    secondaryCurrencyLabel: R("Dana Naungan", "Patronage Funds"),
    termLimit: null,
    ranks: [R("Ketua Cawangan", "Branch Chief"), R("AJK Bahagian", "Division Committee Member"), R("Ketua Bahagian", "Division Chief"), R("Ahli Majlis Kerja Tertinggi (MKT)", "Supreme Council Member (MKT)"), R("Timbalan Presiden", "Deputy President"), R("Presiden UMNO", "UMNO President")],
    constitutionSummary: R(
      "Kepimpinan diputuskan oleh perwakilan Perhimpunan Agung daripada 191 bahagian. Sokongan MKT yang tinggi membuka 'Usul Tiada Pertandingan' untuk membekukan jawatan tertinggi.",
      "Leadership is decided by General Assembly delegates from 191 divisions. Strong MKT support unlocks the 'No-Contest Motion' to freeze top posts."),
    lockedActions: ["IDEOLOGICAL_PURGE", "GRASSROOTS_CROWD_DONATION"],
    modifiers: { ruralMobilizationBonus: 1.3, patronageBurnRate: 1.4, coalitionFrictionMultiplier: 0.8 }
  },

  PKR: {
    id: "PKR", shortName: "PKR",
    fullName: R("Parti Keadilan Rakyat"),
    coalition: "PH", color: "#0284c7", baseEngine: "CADRE_MERITOCRACY",
    constitutionTitle: R("Perlembagaan KEADILAN (Satu Ahli Satu Undi)", "KEADILAN Constitution (One Member One Vote)"),
    internalElectionLabel: R("Cabang: satu ahli satu undi · Pusat: perwakilan ikut saiz cabang (slate)", "Cabang: one member one vote · Central: delegates weighted by cabang size (slates)"),
    primaryCurrencyLabel: R("Momentum Reformasi", "Reformasi Momentum"),
    secondaryCurrencyLabel: R("Kuasa Slate (Cai)", "Slate (Cai) Power"),
    termLimit: 3,
    ranks: [R("Ketua Ranting", "Ranting Chief"), R("Ketua Cabang", "Cabang Chief"), R("Ahli Majlis Pimpinan Pusat (MPP)", "Central Leadership Council Member (MPP)"), R("Naib Presiden", "Vice-President"), R("Timbalan Presiden", "Deputy President"), R("Presiden KEADILAN", "KEADILAN President")],
    constitutionSummary: R(
      "Ahli mengundi terus (satu ahli satu undi) di peringkat cabang; sejak pindaan Disember 2024, jawatan pusat (Presiden, Timbalan, Naib Presiden, MPP) diundi perwakilan ikut saiz cabang. Pertembungan slate menentukan keputusan. Jawatan Presiden dihadkan kepada 3 penggal.",
      "Members vote directly (one member one vote) at cabang level; since the December 2024 amendment, central posts (President, Deputy, Vice-Presidents, MPP) are elected by delegates weighted by cabang size. Slate battles decide outcomes. The presidency is capped at 3 terms."),
    lockedActions: ["NO_CONTEST_MOTION", "DIRECT_CASH_PATRONAGE"],
    modifiers: { mixedSeatBonus: 1.25, internalSplitPenalty: 1.5, coalitionFrictionMultiplier: 1.1 }
  },

  DAP: {
    id: "DAP", shortName: "DAP",
    fullName: R("Parti Tindakan Demokratik", "Democratic Action Party"),
    coalition: "PH", color: "#e11d48", baseEngine: "CADRE_MERITOCRACY",
    constitutionTitle: R("Perlembagaan DAP (Sistem CEC Dua Peringkat)", "DAP Constitution (Two-Tier CEC System)"),
    internalElectionLabel: R("Pemilihan 30 Ahli CEC -> Undian Setiausaha Agung", "Top-30 CEC Election -> Secretary-General Vote"),
    primaryCurrencyLabel: R("Kredibiliti Ideologi", "Ideological Credibility"),
    secondaryCurrencyLabel: R("Disiplin Kader", "Cadre Discipline"),
    termLimit: 3,
    ranks: [R("Setiausaha Cawangan", "Branch Secretary"), R("Ahli Jawatankuasa Negeri", "State Committee Member"), R("Pengerusi Negeri", "State Chairman"), R("Ahli CEC (30 Teratas)", "CEC Member (Top 30)"), R("Pengerusi Kebangsaan", "National Chairman"), R("Setiausaha Agung", "Secretary-General")],
    constitutionSummary: R(
      "Kuasa eksekutif terletak pada Setiausaha Agung, dipilih oleh 30 ahli Jawatankuasa Eksekutif Pusat (CEC) yang dipilih perwakilan. Dihadkan 3 penggal, tanpa naungan wang tunai.",
      "Executive authority rests with the Secretary-General, chosen by the 30 elected Central Executive Committee (CEC) members. Capped at 3 terms, with no cash patronage."),
    lockedActions: ["DIRECT_CASH_PATRONAGE", "NO_CONTEST_MOTION", "GLC_WARLORD_BUYOUT"],
    modifiers: { urbanSeatBonus: 1.45, sprmResistanceBonus: 1.35, coalitionFrictionMultiplier: 1.6 }
  },

  PAS: {
    id: "PAS", shortName: "PAS",
    fullName: R("Parti Islam Se-Malaysia", "Malaysian Islamic Party"),
    coalition: "PN", color: "#15803d", baseEngine: "ULAMAK_MOVEMENT",
    constitutionTitle: R("Perlembagaan PAS (Kepimpinan Ulamak & Syura)", "PAS Constitution (Ulama Leadership & Syura)"),
    internalElectionLabel: R("Perwakilan Muktamar + tapisan Majlis Syura", "Muktamar Delegates + Majlis Syura Vetting"),
    primaryCurrencyLabel: R("Kedudukan Tarbiyah", "Tarbiyah Standing"),
    secondaryCurrencyLabel: R("Restu Ulamak", "Ulama Endorsement"),
    termLimit: null,
    ranks: [R("AJK Cawangan", "Branch Committee Member"), R("Yang Dipertua (YDP) Kawasan", "Kawasan Chief (YDP)"), R("Pesuruhjaya Negeri", "State Commissioner"), R("AJK PAS Pusat", "PAS Central Committee Member"), R("Timbalan Presiden", "Deputy President"), R("Presiden PAS", "PAS President")],
    constitutionSummary: R(
      "Perwakilan Muktamar memilih Jawatankuasa Pusat, tetapi Majlis Syura Ulamak (diketuai Mursyidul Am) berkuasa menentukan kelayakan calon dan pakatan gabungan.",
      "Muktamar delegates elect the Central Committee, but the Majlis Syura Ulamak (led by the Mursyidul Am) decides candidate eligibility and coalition pacts."),
    lockedActions: ["SECULAR_LIBERAL_SHIFT", "DIRECT_CASH_PATRONAGE"],
    modifiers: { campaignCostDiscount: 0.5, heartlandBonus: 1.4, coalitionFrictionMultiplier: 1.25 }
  },

  BERSATU: {
    id: "BERSATU", shortName: "BERSATU",
    fullName: R("Parti Pribumi Bersatu Malaysia", "Malaysian United Indigenous Party"),
    coalition: "PN", color: "#1d4ed8", baseEngine: "WARLORD_MACHINE",
    constitutionTitle: R("Perlembagaan BERSATU (Kuasa MPT & Bahagian)", "BERSATU Constitution (MPT & Division Power)"),
    internalElectionLabel: R("Undian perwakilan bahagian & lantikan MPT", "Division Delegate Vote & MPT Appointments"),
    primaryCurrencyLabel: R("Rangkaian Elit", "Elite Network"),
    secondaryCurrencyLabel: R("Naungan GLC & Gabungan", "GLC & Coalition Patronage"),
    termLimit: 3,   // ⚠️ dilaporkan 2016 (Presiden & Pengerusi 3 penggal); pindaan perlembagaan kemudian belum disemak
    ranks: [R("Ketua Cawangan", "Branch Chief"), R("Ketua Bahagian", "Division Chief"), R("Ketua Badan Pimpinan Negeri", "State Leadership Chief"), R("Ahli Majlis Pimpinan Tertinggi (MPT)", "Supreme Leadership Council Member (MPT)"), R("Timbalan Presiden", "Deputy President"), R("Presiden BERSATU", "BERSATU President")],
    constitutionSummary: R(
      "Berpusat pada Majlis Pimpinan Tertinggi (MPT) dan Ketua Perhubungan Negeri. Cekap menarik ahli parlimen lawan dalam parlimen tergantung, tetapi terdedah kepada pembelotan apabila di luar kerajaan.",
      "Centred on the Supreme Leadership Council (MPT) and State Liaison Chiefs. Strong at poaching rival MPs in a hung parliament, but vulnerable to defections when out of power."),
    lockedActions: ["GRASSROOTS_CROWD_DONATION"],
    modifiers: { mpPoachingBonus: 1.35, oppositionDefectionRisk: 1.3, coalitionFrictionMultiplier: 0.9 }
  },

  AMANAH: {
    id: "AMANAH", shortName: "AMANAH",
    fullName: R("Parti Amanah Negara", "National Trust Party"),
    coalition: "PH", color: "#ea580c", baseEngine: "CADRE_MERITOCRACY",
    constitutionTitle: R("Perlembagaan AMANAH (Sistem 27 JKP)", "AMANAH Constitution (27-Member JKP)"),
    internalElectionLabel: R("Pemilihan 27 Ahli JKP + undian Presiden", "27-Member JKP Election + Presidential Vote"),
    primaryCurrencyLabel: R("Kredibiliti Dasar", "Policy Credibility"),
    secondaryCurrencyLabel: R("Kepercayaan Gabungan", "Coalition Trust"),
    termLimit: 3,
    ranks: [R("Ketua Cawangan", "Branch Chief"), R("Ketua Kawasan", "Kawasan Chief"), R("Pengerusi Negeri", "State Chairman"), R("Ahli Jawatankuasa Pimpinan Nasional (JKP)", "National Leadership Committee Member (JKP)"), R("Timbalan Presiden", "Deputy President"), R("Presiden AMANAH", "AMANAH President")],
    constitutionSummary: R(
      "Perwakilan memilih 27 ahli Jawatankuasa Pimpinan Nasional (JKP); Presiden dihadkan 3 penggal. Jambatan Islam progresif dalam gabungan pelbagai kaum.",
      "Delegates elect 27 National Leadership Committee (JKP) members; the President is capped at 3 terms. A progressive Islamist bridge inside a multiracial coalition."),
    lockedActions: ["NO_CONTEST_MOTION", "DIRECT_CASH_PATRONAGE"],
    modifiers: { coalitionHarmonyBonus: 1.35, ruralMachineryPenalty: 0.85, coalitionFrictionMultiplier: 0.75 }
  },

  GPS: {
    id: "GPS", shortName: "GPS",
    fullName: R("Gabungan Parti Sarawak (diketuai PBB)", "Gabungan Parti Sarawak (PBB-led)"),
    coalition: "GPS", color: "#b91c1c", baseEngine: "REGIONAL_KINGMAKER",
    constitutionTitle: R("Piagam GPS & Perlembagaan PBB", "GPS Charter & PBB Constitution"),
    internalElectionLabel: R("Konsensus sayap PBB & Kaukus Sarawak", "PBB Wing Consensus & Sarawak Caucus"),
    primaryCurrencyLabel: R("Leverage MA63", "MA63 Leverage"),
    secondaryCurrencyLabel: R("Skor Autonomi Negeri", "State Autonomy Score"),
    termLimit: null,
    // ⚠️ Fasa 1: jawatan parti PBB (dahulu bercampur ADUN / Menteri Negeri / Premier: jawatan kerajaan, Fasa 5)
    ranks: [R("Ketua Cawangan PBB", "PBB Branch Chief"), R("Ketua Bahagian PBB", "PBB Division Chief"), R("Ahli Majlis Tertinggi PBB", "PBB Supreme Council Member"), R("Naib Presiden PBB", "PBB Vice-President"), R("Timbalan Presiden PBB", "PBB Deputy President"), R("Presiden PBB & Pengerusi GPS", "PBB President & GPS Chairman")],
    constitutionSummary: R(
      "Berpaksikan keseimbangan sayap Bumiputera dan Pesaka (Dayak) dalam PBB. Melindungi Sarawak daripada ayunan parti Semenanjung dan menjadi penentu di Putrajaya.",
      "Anchored by PBB's balance between its Bumiputera and Pesaka (Dayak) wings. Shields Sarawak from Peninsular swings and acts as kingmaker in Putrajaya."),
    lockedActions: ["MERGER_WITH_PENINSULAR_PARTY"],
    modifiers: { sarawakFortressBonus: 1.5, federalKingmakerMultiplier: 1.4, coalitionFrictionMultiplier: 0.7 }
  },

  GRS: {
    id: "GRS", shortName: "GRS",
    fullName: R("Gabungan Rakyat Sabah"),
    coalition: "GRS", color: "#0ea5e9", baseEngine: "REGIONAL_KINGMAKER",
    constitutionTitle: R("Perlembagaan GRS (Konsensus Gabungan Tempatan)", "GRS Constitution (Local Coalition Consensus)"),
    internalElectionLabel: R("Kaukus parti komponen Majlis Tertinggi", "Supreme Council Component Caucus"),
    primaryCurrencyLabel: R("Perpaduan Blok Sabah", "Sabah Bloc Unity"),
    secondaryCurrencyLabel: R("Dana Pembangunan Negeri", "State Development Funds"),
    termLimit: null,
    // ⚠️ Fasa 1: jawatan parti (dahulu bercampur ADUN / Menteri Negeri / Ketua Menteri: jawatan kerajaan, Fasa 5)
    ranks: [R("Ketua Cawangan", "Branch Chief"), R("Ketua Bahagian", "Division Chief"), R("Ahli Majlis Tertinggi", "Supreme Council Member"), R("Naib Presiden", "Vice-President"), R("Timbalan Presiden", "Deputy President"), R("Presiden GRS", "GRS President")],
    constitutionSummary: R(
      "Gabungan tempatan Sabah yang memerlukan perkongsian kuasa berterusan antara parti komponen. Boleh mengalih sokongan persekutuan selepas pilihan raya umum.",
      "A local Sabah coalition requiring continuous power-sharing among component parties. Can pivot federal backing after any general election."),
    lockedActions: ["MERGER_WITH_PENINSULAR_PARTY"],
    modifiers: { sabahAutonomyBonus: 1.35, federalPivotFlexibility: 1.5, coalitionFrictionMultiplier: 0.85 }
  },

  WARISAN: {
    id: "WARISAN", shortName: "WARISAN",
    fullName: R("Parti Warisan"),
    coalition: "WARISAN", color: "#0369a1", baseEngine: "REGIONAL_KINGMAKER",
    constitutionTitle: R("Perlembagaan Warisan (Perpaduan Sabah)", "Warisan Constitution (Sabah Unity)"),
    internalElectionLabel: R("Slate Presiden & Majlis Tertinggi berpusat", "Centralised Presidential & Supreme Council Slate"),
    primaryCurrencyLabel: R("Nasionalisme Sabah", "Sabah Nationalism"),
    secondaryCurrencyLabel: R("Kubu Pantai Timur", "East Coast Stronghold"),
    termLimit: null,
    // ⚠️ Fasa 1: jawatan parti (dahulu "ADUN / Ahli Parlimen": jawatan kerajaan, Fasa 5)
    ranks: [R("Ketua Cawangan", "Branch Chief"), R("Ketua Bahagian", "Division Chief"), R("Ahli Majlis Tertinggi", "Supreme Council Member"), R("Naib Presiden", "Vice-President"), R("Timbalan Presiden", "Deputy President"), R("Presiden Warisan", "Warisan President")],
    constitutionSummary: R(
      "Gerakan pelbagai kaum Sabah dengan kepimpinan berpusat dan menentang campur tangan persekutuan. Momentum pantas apabila menyerang pengabaian Putrajaya, tetapi ADUN mudah dipancing apabila menjadi pembangkang negeri.",
      "A multiracial Sabah movement with centralised leadership and an anti-federal stance. Gains momentum when attacking Putrajaya neglect, but its assemblymen are poached when in state opposition."),
    lockedActions: ["MERGER_WITH_PENINSULAR_PARTY"],
    modifiers: { antiFederalSurgeBonus: 1.4, oppositionPoachingVulnerability: 1.25, coalitionFrictionMultiplier: 1.0 }
  }
};

// Fasa 2: kerusi setiap pangkat (indeks = pangkat; pangkat 0 ialah titik mula, tidak dipertandingkan),
// bilangan pemilih (⚠️ nilai permainan) dan komuniti untuk nama NPC rekaan.
const F2 = {
  UMNO:    { kerusi: [1, 20, 1, 25, 1, 1], pemilih: [0, 92, 92, 2600, 2600, 2600], komuniti: { melayu: 1 } },
  PKR:     { kerusi: [1, 1, 20, 4, 1, 1],  pemilih: [0, 400, 2200, 2200, 2200, 2200], komuniti: { melayu: 0.55, india: 0.25, cina: 0.2 } },   // ⚠️ MPP ~20; 4 Naib Presiden
  DAP:     { kerusi: [1, 15, 1, 30, 1, 1], pemilih: [0, 120, 15, 4000, 30, 30], komuniti: { cina: 0.65, india: 0.2, melayu: 0.15 } },   // Pengerusi & SU Agung dipilih CEC
  PAS:     { kerusi: [1, 1, 1, 18, 1, 1],  pemilih: [0, 150, 150, 1300, 1300, 1300], komuniti: { melayu: 1 } },   // ⚠️ AJK Pusat ~18
  BERSATU: { kerusi: [1, 1, 1, 20, 1, 1],  pemilih: [0, 80, 80, 1800, 1800, 1800], komuniti: { melayu: 1 } },     // ⚠️ MPT ~20
  AMANAH:  { kerusi: [1, 1, 1, 27, 1, 1],  pemilih: [0, 100, 100, 1500, 1500, 1500], komuniti: { melayu: 1 } },
  GPS:     { kerusi: [1, 1, 20, 4, 1, 1],  pemilih: [0, 200, 800, 800, 800, 800], komuniti: { melayu: 0.5, dayak: 0.4, cina: 0.1 } },   // ⚠️
  GRS:     { kerusi: [1, 1, 20, 4, 1, 1],  pemilih: [0, 200, 800, 800, 800, 800], komuniti: { kadazan: 0.6, melayu: 0.4 } },   // ⚠️
  WARISAN: { kerusi: [1, 1, 20, 4, 1, 1],  pemilih: [0, 200, 800, 800, 800, 800], komuniti: { melayu: 0.5, kadazan: 0.4, cina: 0.1 } }   // ⚠️
};
for (const [id, x] of Object.entries(F2)) Object.assign(PARTIES[id], x);

/* SUMBER (disemak 3 Dis 2026):
   - PKR had 3 penggal Presiden: https://www.malaysiakini.com/news/725142
   - DAP had 3 penggal Setiausaha Agung: https://www.malaysiakini.com/news/16406
   - AMANAH 27 ahli JKP; Presiden penggal ketiga & terakhir: https://malaysia.news.yahoo.com/amanah-polls-2023-mat-sabu-122113935.html
   - PKR pindaan Dis 2024 (perwakilan untuk jawatan pusat, OMOV kekal di cabang) (laporan media Dis 2024 & pemilihan 2025)
   - BERSATU (2016) Presiden & Pengerusi 3 penggal: https://www.thestar.com.my/news/nation/2016/08/09/bersatu-term-limits-youth-constitution */
