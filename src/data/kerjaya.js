// src/data/kerjaya.js — Fasa 6: peristiwa keluarga, gelaran, tahap legasi (dwibahasa). ⚠️ nilai permainan.
const R = (bm, en = bm) => ({ bm, en });

export const GELARAN = [
  { kod: "DATUK", awalan: R("Datuk", "Datuk"), pasangan: R("Datin", "Datin"), syarat: "bulanTM", bulan: 24, mata: 30 },
  { kod: "TAN_SRI", awalan: R("Tan Sri", "Tan Sri"), pasangan: R("Puan Sri", "Puan Sri"), syarat: "bulanMenteri", bulan: 48, mata: 60 },
  { kod: "TUN", awalan: R("Tun", "Tun"), pasangan: R("Toh Puan", "Toh Puan"), syarat: "bulanPM", bulan: 12, mata: 100 }
];
export const PERISTIWA = [
  { kod: "anakPolitik", syarat: "anak18", ya: { rep: -2, legasi: 40 }, tidak: { harmoni: -5 },
    tajuk: R("Anak sulung ingin menyertai sayap belia parti", "Your eldest wants to join the party's youth wing"),
    ya_l: R("Galakkan (penerus legasi)", "Encourage (heir to the legacy)"), tidak_l: R("Minta tumpu pada kerjaya sendiri", "Ask them to focus on their own career") },
  { kod: "pasanganNiaga", syarat: null, ya: { myr: 30000, sprm: 10 }, tidak: { harmoni: -5 },
    tajuk: R("Pasangan ditawarkan saham syarikat kontraktor kerajaan", "Your spouse is offered shares in a government contractor"),
    ya_l: R("Benarkan", "Allow it"), tidak_l: R("Tolak (elak konflik kepentingan)", "Refuse (avoid a conflict of interest)") },
  { kod: "majlisKahwin", syarat: "anak18", ya: { myr: -40000, rep: 2, harmoni: 10 }, tidak: { harmoni: -3 },
    tajuk: R("Majlis perkahwinan anak: besar-besaran atau sederhana?", "Your child's wedding: lavish or modest?"),
    ya_l: R("Besar-besaran (jemput semua pemimpin)", "Lavish (invite every leader)"), tidak_l: R("Sederhana", "Modest") },
  { kod: "cuti", syarat: null, ya: { harmoni: 12, ap: 2 }, tidak: { harmoni: -6 },
    tajuk: R("Keluarga mengajak bercuti semasa musim kempen", "The family wants a holiday during campaign season"),
    ya_l: R("Bercuti (2 AP)", "Go on holiday (2 AP)"), tidak_l: R("Tangguh", "Postpone") }
];
export const TAHAP = [[900, "legenda"], [650, "negarawan"], [450, "tokoh"], [250, "pemimpin"], [0, "ahli"]];
