# Nusa Politik 2.0

Simulasi politik Malaysia: bermula sebagai ahli cawangan dan naik melalui Pemilihan Parti. Asas permainan baharu (menggantikan Nusa Politik v1), dibina semula berperingkat dengan seni bina **enjin ikut parti**.

## Menjalankan
Modul ES memerlukan pelayan HTTP (bukan `file://`):
```
npx serve .        # atau: python3 -m http.server
```
GitHub Pages juga boleh digunakan terus.

## Struktur
| Fail | Isi |
|---|---|
| `index.html` | Cangkerang & CSS (mudah alih dahulu, tema gelap) |
| `src/main.js` | Boot, tab bawah, pengendali klik |
| `src/core/store.js` | Stor keadaan + simpanan automatik (`localStorage`), eksport / import |
| `src/core/turn.js` | Bulan seterusnya: AP, elaun, mata wang diisi semula, Panas SPRM |
| `src/core/election.js` | Pemilihan Parti setiap 3 tahun (Mei), pendaftaran, penggal & had penggal, keputusan & barisan pimpinan |
| `src/core/contest.js` | Pertandingan: pesaing NPC, kerusi berbilang, ayunan, anggaran peluang + julat, slate / tapisan / konsensus |
| `src/core/mesyuarat.js` | Mesyuarat Tahunan: usul, peranan, sokongan dewan, kesan ikut enjin |
| `src/core/kawasan.js` | Kerusi rumah, Sokongan Kawasan, Jentera, Isu Tempatan, Aktiviti, kelayakan PRU |
| `src/core/pru.js` | PRU: pembubaran, pencalonan ikut enjin, agihan kerusi komponen, kempen, undi kerusi, keputusan nasional & kerajaan |
| `src/core/kerajaan.js` | Lantikan & rombakan, kementerian, Dewan Rakyat / DUN (soalan, RUU, whip), Perdana Menteri |
| `src/core/kerjaya.js`, `src/core/riwayat.js` | Lompat parti (Perkara 49A, PRK), pecat, keluarga, umur, gelaran, Legasi & Rumusan Kerjaya; riwayat dengan parti pada masa itu |
| `src/core/npc.js` | RNG berbenih & nama watak rekaan ikut komuniti |
| `src/engines/*.js` | 4 enjin deklaratif (Warlord, Kader, Syura, Penentu Serantau): gerak parti + Kempen Pemilihan; `engineRouter.js` |
| `src/data/mesyuarat.js`, `src/data/kawasan.js`, `src/data/pru.js`, `src/data/kerajaan.js`, `src/data/kerjaya.js` | Nama mesyuarat & usul; kerusi rekaan, isu & aktiviti; gabungan, kecenderungan undi & kerusi PRU15; kementerian, isu, RUU & soalan; peristiwa keluarga & gelaran (dwibahasa) |
| `src/data/parties.js` | 9 parti: perlembagaan, tangga pangkat, larangan (dwibahasa, dengan sumber) |
| `src/i18n/` | `i18n.js`, `bm.js`, `en.js` (BM lalai, EN) |
| `src/ui/*.js` | HUD, Parti (+ Mesyuarat, lompat parti), Kawasan (+ PRU, PRK), Kerajaan, Kronik, Profil (+ keluarga, riwayat, Rumusan), Tetapan (⚙️) |

## Ujian
```
node tools/ujian.mjs           # unit
node tools/ujian-pelayar.mjs   # pelayar (Playwright), 390px, BM/EN
```

## Pelan berperingkat
1. **Teras** (siap: v2.1.0)
2. **Pemilihan parti sebenar** ikut enjin (siap: v2.2.0)
3. **Mesyuarat & kawasan** (siap: v2.3.0)
4. **PRU** (siap: v2.4.0)
5. **Kerajaan** (siap: v2.5.0)
6. **Kerjaya** (siap: v2.6.0)
