# Kamar 307: Desain Audio

Semua suara **disintesis di browser dengan Web Audio API**. Tidak ada berkas audio, tidak ada unduhan, tidak ada lisensi aset yang perlu dicatat. Kode: `audio/` (data murni dan mesin) dan `test/audio.test.js`.

## Prinsip (dari brief)

- Horor datang dari suara, bukan dari kejutan. Tidak ada ledakan keras yang langsung diikuti monster.
- Pemain harus merasa ada sesuatu yang mungkin muncul, tetapi tidak selalu muncul.
- Suara harus terasa datang dari belakang, atas, atau ruangan sebelah.
- Ada keheningan mendadak sebelum momen penting.
- Ada suara yang tidak pernah dijelaskan sumbernya.
- Rekaman Maya dan keluarga Wijayakusuma menjadi "hantu audio".
- Variasi supaya suara acak tidak terasa berulang.

## Arsitektur

```
logika permainan (src/core, tanpa Web Audio)
      |  bus.emit('audio:event', { id })      <- satu-satunya jalan dari cerita ke suara
      v
audio/director.js  --- membaca audio/events.js (peta id -> langkah) dan audio/ambience.js (data per bab)
      |  engine.play(cue, opsi) / engine.silence(ms) / engine.stopSfx(detik) / engine.startAmbience(profil)
      v
audio/engine.js  --- membangun graf Web Audio, memanggil resep di audio/synth.js
```

Alasan pemisahan ini: logika cerita cukup menyebut `{ audio: 'id' }` pada efek adegan. Ia tidak tahu apa pun tentang Web Audio, sehingga bisa diuji dengan `node --test`. Direktur diuji dengan mesin palsu. Hanya `engine.js` dan `synth.js` yang butuh `AudioContext`.

`AudioContext` dibuat **hanya setelah gerakan pertama pemain** (klik atau tombol), sesuai aturan autoplay browser. Sebelum itu mesin berstatus `belum_dibuat`. Bila browser tidak punya `AudioContext`, permainan tetap jalan dalam mode kering: teks suara tetap muncul.

### Graf audio

- `master` → kompresor → keluaran.
- Dua bus: `ambBus` (suasana) dan `sfxBus` (efek), masing-masing dengan simpul **ducking** supaya suasana bisa dimatikan mendadak tanpa bunyi klik.
- Reverb pendek dari impuls yang dibuat sendiri (noise yang meluruh) untuk ruangan sebelah dan jarak.
- `makeSpatial` membentuk rantai per suara: `StereoPanner` atau `PannerNode` HRTF (untuk belakang dan atas), filter lowpass untuk jarak, dan kirim ke reverb.

### Arah dan jarak

| `dir` | Perilaku |
|---|---|
| `depan`, `dekat` | Di tengah, tanpa panning |
| `kiri`, `kanan` | Panning stereo kuat (sekitar 85 persen) |
| `dekat_kiri`, `dekat_kanan` | Panning dekat (sekitar 55 persen) dengan highpass supaya terasa tepat di telinga |
| `belakang` | `PannerNode` HRTF di belakang kepala, lowpass sampai 3,8 kHz |
| `atas` | HRTF di atas kepala, lowpass sampai 6 kHz |
| `sebelah` | Ruangan sebelah: lowpass keras (650 Hz), volume lebih kecil, kirim reverb lebih banyak, sisi kiri atau kanan diundi |
| `dinding` | Dari balik dinding: lowpass (900 Hz), penekanan di sekitar 200 Hz, sisi diundi |

`dist` (`dekat`, `sedang`, `jauh`) menggeser volume, lowpass, dan kirim reverb. Keheningan mendadak menurunkan bus suasana dalam 0,15 detik dan mengembalikannya dalam 1,6 detik tanpa bunyi klik.

## Resep suara (28)

Semua ada di `audio/synth.js` (`RECIPES`). Setiap resep adalah fungsi yang menyusun simpul Web Audio dan mengembalikan durasinya.

| Resep | Dipakai untuk |
|---|---|
| `kunci_berputar` | Nara masuk Kamar 307 |
| `halaman_dibalik` | Buku tamu dibaca |
| `mesin_ketik` | Kaset ditemukan |
| `bisik_maya` | Maya berbisik "Jangan percaya resepsionis." |
| `suara_maya` | Maya: "Sekarang kamu tahu." |
| `suara_anak` | Suara anak kecil: "Kamu yang membuka pintu." |
| `suara_perempuan_membaca` | Perempuan membacakan daftar nama |
| `napas_berat` | Mendekati ruang bawah tanah |
| `telepon_sekali`, `telepon_jauh` | Telepon berdering satu kali, telepon jauh |
| `ketukan_dinding`, `ketukan_pintu` | Ketukan dari dinding, ketukan pintu |
| `langkah_jauh`, `kayu_berderit`, `gesekan_kursi` | Suara acak dasar |
| `bisikan_tak_jelas`, `tangis_anak`, `lift_jauh` | Suara yang tidak dijelaskan |
| `tetes_air`, `pita_mundur`, `nada_putus` | Ruang bawah, rekaman, panggilan terputus |
| `dinding_bergeser` | Panel dinding Kamar 307 bergeser (Bab 3): gemuruh rendah sekitar 3,7 detik (sawtooth 34 sampai 52 Hz melalui lowpass), gesekan, lalu satu hentakan di akhir |
| `pita_putar` | Tombol PLAY pemutar kaset: klik, motor naik, lalu desis pita (parameter `bed` = lama desis, 8 detik bawaan, 36 detik di cerita) |
| `pita_stop` | Tombol STOP (klik berat, roda melambat), atau `potong: true`: pita terputus, satu klik tajam |
| `suara_arya_rekaman`, `suara_maya_rekaman`, `suara_nara_rekaman`, `suara_ratna_rekaman` | Empat suara di dalam rekaman, disintesis dengan formant lalu disaring seperti pita tua (highpass 260 Hz, lowpass 3,3 kHz). `suara_ratna_rekaman` (Bab 4) adalah perempuan muda di pita jalur 1: nada dasar 236 Hz, lebih tinggi dan tipis daripada suara Maya (208 Hz), sengaja berbeda |

### Suara bicara

Suara Maya, anak, perempuan, dan empat suara di dalam rekaman (tiga di Bab 2, satu di Bab 4) memakai **sintesis formant** (`speak()` dan `speechPlan` di `audio/synth.js`, fonem di `audio/phonemes.js`). Hasilnya sengaja tidak jelas seperti rekaman lama, tetapi cukup terbaca. Karena sintesis ini bukan bicara sungguhan, **semua kalimat penting selalu punya teks suara** yang muncul sesuai waktu ucapan. Ini juga aksesibilitas: pemain tuli atau yang mematikan suara tidak kehilangan cerita.

Satu langkah peristiwa boleh juga berupa `{ at, stop: detik }`: direktur memanggil `engine.stopSfx(detik)`, yang menurunkan dan melepas semua suara efek yang sedang berjalan (ambience tidak tersentuh). Dipakai saat pemain menekan STOP atau pita terputus. Bila pemain melewati sebuah urutan cerita (`sequence:skipped`), direktur membatalkan semua langkah suara yang belum jalan, memotong suara yang sedang jalan, dan menutup keheningan yang masih berlangsung.

## Event audio dari brief

| Peristiwa | Id | Hasil |
|---|---|---|
| Nara masuk Kamar 307 | `nara_masuk_307` | Kunci berputar perlahan, dari depan dan dekat |
| Nara membaca buku tamu | `nara_baca_buku_tamu` | Halaman dibalik di belakang pemain |
| Nara menemukan kaset | `nara_temukan_kaset` | Mesin ketik dari dalam dinding |
| Nara memutar rekaman | `nara_putar_rekaman` | Pita mulai berputar (desis berlanjut sampai pita dihentikan), lalu Maya berbisik dari dekat kiri: "Jangan percaya resepsionis." |
| Mendekati ruang bawah tanah | `nara_dekati_bawah_tanah` | Napas berat di belakang |
| Nara menemukan Bima | `nara_temukan_bima` | Telepon berdering satu kali |
| Nara menemukan rekaman Nara kecil | `nara_temukan_rekaman_kecil` | Suara anak: "Kamu yang membuka pintu." |
| Nara hampir keluar | `nara_hampir_keluar` | Semua suara berhenti total (6,5 detik) |
| Ending | `ending_maya` | Maya: "Sekarang kamu tahu." |

## Bab 2: rekaman pertama, menit demi menit

Urutan `putar_rekaman` (`story/bab2/sequences.js`) adalah satu momen dengan tiga lapis: peristiwa cerita, keheningan, dan suara yang tidak dijelaskan. Waktunya dihitung dari rencana ucapan (`audio/phonemes.js`) dan dikunci oleh `test/bab2.flow.test.js`.

| Detik | Peristiwa | Isi |
|---|---|---|
| 0 | `nara_putar_rekaman` | Pita berputar. Maya berbisik "Jangan percaya resepsionis." (selesai sebelum detik 4,2) |
| 4,2 | `rekaman_percakapan` | Pak Arya dan Maya bergantian lima kali (Arya, Maya, Arya, Maya, Arya), tidak ada yang bicara bersamaan, selesai sebelum detik 23 |
| 23,1 | `hening_rekaman_berubah` | Keheningan mendadak 2,5 dtk. Ambience mati, **desis pita tetap**, supaya hening terasa seperti di dalam ruangan, bukan error |
| 25,6 | `rekaman_suara_berubah` | Maya: "Baik, Yah. Aku tidak" lalu, tanpa sambungan, suara yang terdengar seperti suara Nara: "pernah ada di sini." (selesai sebelum detik 30) |
| 30,2 | akhir urutan | Bukti masuk, dialog keputusan: hentikan pita atau biarkan sampai habis |

Dua akibat keputusan. Hentikan: `pita_dihentikan` (`stopSfx` memotong desis, klik STOP), lalu `pita_berputar_mundur`. Biarkan: `rekaman_lanjutan` (suara seperti Nara dan Maya membisikkan "Jangan percaya resepsionis." tidak serempak, sengaja tumpang tindih), lalu `pita_dipotong` (suara terputus dengan satu klik tajam), lalu `pita_berputar_mundur`. Suara yang berganti itu disebut "seperti suara Nara", bukan suara Nara: Bab 2 sengaja tidak memutuskan apakah ia suara dewasa atau anak kecil, dan tidak menjawab siapa yang menyuntingnya (keputusan 8 dan 13 di `docs/story-bible.md`). Keheningan di sini hanya mematikan ambience (bukan total), sehingga desis pita tetap terdengar.

Suara yang tidak pernah dijelaskan di Bab 2: pita berputar mundur dari balik dinding (`pita_berputar_mundur`, arah `dinding`), padahal pemutar di meja sudah berhenti. Ia terjadi di kedua cabang keputusan dan hanya diberi teks suara netral "[Pita berputar mundur]".

## Bab 3: dinding yang berbicara

Semua suara Bab 3 disintesis (resep lama dipakai ulang kecuali `dinding_bergeser`). Penempatan dan teks suara ada di `audio/events.js`, urutan adegan di `story/bab3/sequences.js` dan `story/bab3/rooms.js`.

| Momen | Id | Isi |
|---|---|---|
| Ambience | profil `dinding_hidup` | Dengung tinggi, angin dalam pipa, tik pita. Dua ruangan baru punya campuran sendiri di `ROOM_MIX`: `pelat_dinding` (hujan 0,7, dengung 1,6, jam mati) dan `ruang_rekam` (hujan mati, jam 0,5, dengung 1,9) |
| Suara acak khas | `ketukan_pintu` | Diundi oleh penjadwal suara acak (arah, jarak, volume, nada, dan jeda berubah tiap kali) |
| Suara yang tidak dijelaskan | `ketukan_tiga_belas` | Tiga belas ketukan lambat dari dalam dinding saat Kamar 307 dimasuki. Teks suara netral, tidak diikuti apa pun yang terlihat |
| Teka-teki pelat | `pelat_ditekan`, `pelat_melenting` | Paku benar: klik logam kecil. Paku salah: bunyi logam melenting (nada lebih tinggi) dan semuanya kembali ke awal |
| Keheningan 2,8 detik | `hening_sebelum_panel` | Ambience mati tepat sebelum panel terbuka. Urutan `panel_terbuka`: 0 ms hening, 2800 ms `dinding_bergeser`, 6900 ms dinding terbuka dan hotel berubah |
| Peristiwa cerita | `nara_temukan_kaset` | Rak kaset diperiksa: mesin ketik dari dalam dinding, padahal tidak ada mesin ketik di ruang rekam. Tidak dijelaskan |
| Bu Ratna | `ratna_mengetuk`, `ratna_pergi` | Dua ketukan sopan di pintu kamar, lalu langkah menjauh di lorong dengan kunci berdenting |
| Menyalin master | `nara_salin_master` | Desis pita sekitar 9 detik, lalu Maya (suara rekaman berfilter pita tua) menjawab ayahnya: "Baik, Yah. Aku tidak akan menyentuhnya lagi." dengan teks suara bernama pembicara |

Aturan bab terpenuhi: satu ambience, satu suara acak, satu peristiwa cerita, satu keheningan mendadak, satu suara tak dijelaskan. Lampu lorong berkedip tidak teratur setelah dinding terbuka (visual saja, tanpa suara tambahan). Setiap suara penting punya teks suara, diuji `test/audio.test.js` dan `tools/smoke.mjs`.

Di Bab 1, "Nara masuk Kamar 307: kunci berputar perlahan" benar-benar terdengar saat pemain memutar kunci di pintu 307 di lorong (diuji di `tools/smoke.mjs`: resep dimainkan, `played: true`, teks suara muncul).

## Bab 4: tamu yang tidak pernah keluar

Semua suara Bab 4 disintesis. Satu resep baru (`suara_ratna_rekaman`), sisanya memakai ulang resep lama. Penempatan dan teks suara ada di `audio/events.js`, urutan adegan di `story/bab4/sequences.js` dan `story/bab4/rooms.js`.

| Momen | Id | Isi |
|---|---|---|
| Ambience | profil `lantai_sepi` | Hujan reda, dengung, jam. Empat ruangan baru punya campuran sendiri di `ROOM_MIX`: `tangga_servis` (hujan 0,3, jam mati, dengung 1,4), `kantor_ratna` (hujan 0,55, jam 0,7, dengung 0,9), `gembok_utilitas` (hujan 0,2, jam mati, dengung 1,5), `ruang_utilitas` (hujan mati, jam 0,2, dengung 2) |
| Suara acak khas | `telepon_jauh` | Telepon berdering jauh, arah dan jarak diundi |
| Peristiwa cerita (dikunci tes) | `panggilan_terputus` | Telepon di meja kamar berdering, 3,6 detik kemudian nada putus dari dekat. Dipicu di pembuka Bab 4 (urutan `bab4_pembuka`: 0 ms `panggilan_terputus`, 3600 ms narasi, 5800 ms `hening_sambungan`, 8400 ms bab mulai dan lift mati) |
| Keheningan 2,2 detik | `hening_sambungan` | Ambience mati tepat setelah sambungan putus, sebelum lift berhenti total |
| Suara yang tidak dijelaskan | `tangis_jauh` | Tangis anak jauh di atas, saat pertama masuk tangga servis. Tidak ada anak di lantai tiga. Tidak diikuti apa pun yang terlihat |
| Pita jalur 1 | `rekaman_telepon_2004` | Desis pita, lalu suara perempuan muda mulai di 1200 ms: "Halo, polisi? Saya Ratna, dari Hotel Aruna. Tolong, di lantai tiga ada yang". Ucapan berhenti sekitar 8,7 detik (rate 0,95, dikunci tes: selesai sebelum klik pemotong di 8800 ms, jeda kurang dari 400 ms), lalu satu klik tajam dan 60 ms kemudian nada putus panjang. Kalimatnya sengaja tidak selesai. Urutan `putar_pita_pabx`: 0 ms hening, 2400 ms pita, 13000 ms bukti masuk |
| Gembok sandi | `gembok_ditekan`, `gembok_salah`, `gembok_terbuka_klik` | Klik kecil tiap tombol, bunyi buntu bernada rendah saat kode salah, satu klik berat saat terbuka (`gembok_terbuka`: 0 ms bunyi, 1800 ms pintu terbuka) |

Aturan bab terpenuhi: satu ambience, satu suara acak, satu peristiwa cerita, satu keheningan mendadak, satu suara tak dijelaskan. Tidak ada kejutan keras. Setiap suara penting punya teks suara (diuji `test/audio.test.js`, `test/bab4.flow.test.js`, dan `tools/smoke.mjs` yang memeriksa bahwa pita jalur 1 benar-benar dimainkan: desis, suara perempuan muda, klik pemotong, dan nada putus).

## Bab 5: malam ketujuh

Tidak ada resep baru (tetap 28, `synth.length === 28` dikunci smoke). Empat peristiwa baru hanya menyusun resep lama dengan arah dan jarak berbeda. Penempatan dan teks suara ada di `audio/events.js`, urutan adegan di `story/bab5/sequences.js` dan `story/bab5/rooms.js`.

| Momen | Id | Isi |
|---|---|---|
| Ambience | profil `ruang_bawah` | Dengung rendah, pipa, tetesan air. Lima ruangan baru punya campuran sendiri di `ROOM_MIX`: `pintu_bawah` (hujan 0,1, jam mati, dengung 1,5), `lorong_bawah` (hujan mati, jam mati, dengung 1,8), `pintu_sel` (hujan mati, jam mati, dengung 1,7), `sel_bima` (hujan mati, jam 0,1, dengung 1,4), `arsip_bawah` (hujan mati, jam 0,3, dengung 1,6) |
| Suara acak khas | `tetes_air` | Diundi penjadwal suara acak (arah kiri, kanan, belakang; jeda 5 sampai 12 detik) |
| Pembuka bab | `lift_berhenti_lantai_minus`, `pintu_depan_dikunci` | Di lobi pukul 05.52: lift berhenti dan pintunya terbuka (suara yang tidak dijelaskan, lift sudah mati sejak Bab 4), 5,6 detik kemudian kunci berputar dua kali di sisi luar pintu depan (`pintu_depan_dikunci`: 0 ms dan 1300 ms). Urutan `bab5_pembuka`: 0 ms lift, 3800 ms lampu lobi padam, 5600 ms kunci, 8800 ms bab mulai |
| Keheningan 3 detik | `hening_sebelum_pintu_bawah` | Ambience mati tepat sebelum pintu besi bergerak. Urutan `turun_ke_bawah`: 0 ms hening, 3400 ms pindah ke lorong bawah |
| Peristiwa cerita (dari brief, dikunci tes) | `nara_dekati_bawah_tanah` | Napas berat tepat di belakang pemain, 5000 ms sesudah turun (`napas_berat`, arah `belakang`, jarak `dekat`). Tidak ada siapa pun di belakang Nara |
| Teka-teki pelat sel | `pelat_sel_salah`, `sel_dibuka` | Pelat salah: bunyi buntu bernada rendah (`pita_stop` pitch 0,8). Pelat benar: palang besi di dalam pintu bergeser pelan (`kunci_berputar` pitch 0,75) |
| Peristiwa cerita (dari brief, dikunci tes) | `nara_temukan_bima` | Telepon berdering satu kali dari ruangan sebelah, di 3200 ms urutan `sel_terbuka_seq` (pintu sel terbuka di 0 ms, Nara masuk sel di 1800 ms), lalu 400 ms di dalam peristiwa (`telepon_sekali`, arah `sebelah`). Tidak dijelaskan siapa yang menelepon dan telepon mana (di arsip bawah ada telepon dinding bertanda 3, hanya petunjuk, bukan jawaban) |
| Jalur `cari_rekaman` | `bima_dibawa_pergi` | Empat langkah pelan menjauh lewat dinding, 3,2 detik kemudian satu kunci berputar jauh di atas. Tidak ada yang melihat siapa |

Aturan bab terpenuhi: satu ambience, satu suara acak, satu peristiwa cerita (dua dari brief), satu keheningan mendadak, satu suara tak dijelaskan. Tidak ada kejutan keras: napas berat terdengar pelan dan tidak diikuti apa pun yang terlihat. Rekaman terakhir ("Kamu yang membuka pintu itu") dan suara anak **tidak** diputar di Bab 5 (dijaga tes), dan kaset M.W. 5 salinan rusak yang bisa ditemukan di jalur `cari_rekaman` tidak punya peristiwa pemutaran.

## Bab 6, Tahap A: rekaman terakhir

Tiga resep baru (jadi 31, `synth.length === 31` dikunci smoke): dua suara bicara berfilter pita tua (jumlah suara pita tua jadi enam) dan satu bunyi benda. `suara_hadi_rekaman` (laki-laki, nada dasar 120 Hz, sedikit lebih tinggi dari Pak Arya di 108 Hz), `suara_ratna_sekarang` (Bu Ratna yang sekarang di kaset sapaan malam, nada dasar 200 Hz dan irama sengaja dekat dengan `suara_maya_rekaman` yang 208 Hz, bukan sama), dan `jam_tik` (tik jam dinding lobi, dipakai `jam_berdetak_lagi`). Sembilan peristiwa baru di `audio/events.js`. Urutan adegan di `story/bab6/sequences.js`, waktunya dikunci `test/bab6.flow.test.js`.

| Momen | Id | Isi |
|---|---|---|
| Keheningan sebelum rekaman | `hening_sebelum_rekaman_terakhir` | 2,8 detik, di detik 0 urutan `putar_m5_asli` dan `putar_m5_rusak`, sebelum pita bergerak (pembuka mulai di 3000 ms). Brief: matikan ambience 2 sampai 3 detik sebelum momen penting |
| Bagian pembuka (kedua kaset) | `rekaman_terakhir_pembuka` | 11,4 detik. Desis pita (`bed`), Pak Hadi berbisik "Cepat, Nak. Nona sudah menunggu." (mulai 1000 ms, selesai sekitar 4267 ms), kunci Kamar 307 diputar dari luar (4700 ms, 2,5 detik), pintu terbuka (7500 ms), Maya "Kamu yang membuka pintu itu." (9000 ms, selesai sekitar 11424 ms) |
| Kaset asli bersambung | `rekaman_terakhir_asli_lanjut` | Maya: "Bukan salahmu. Pulanglah ke ibumu." Arya dari jauh: "Maya." (4200 ms). Maya: "Ayah." (5800 ms). Pita berhenti di tengah napas (`pita_stop` dengan `potong`, 7200 ms) |
| Salinan rusak terpotong | `rekaman_terakhir_rusak_potong`, `nara_temukan_rekaman_kecil`, `rekaman_terakhir_rusak_habis` | Satu klik tajam tepat sesudah "itu", 0,8 detik kemudian suara anak kecil dari atas: "Kamu yang membuka pintu." (tanpa kata "itu", dari brief), lalu pita habis tanpa napas dan tanpa langkah |
| Kaset sapaan malam | `sapaan_malam_diputar` | Desis saluran, lalu Bu Ratna yang sekarang: "Selamat malam. Hotel Aruna. Resepsi dibuka kembali pukul enam pagi." |
| Jam dinding lobi | `jam_berdetak_lagi` | Enam tik satu per satu (`jam_tik`, `count: 6`), sekali saja (flag `jam_berdetak`), ke arah depan, 27000 ms sesudah rekaman asli dimulai atau 21300 ms sesudah salinan rusak. Gambar lobi juga berganti keadaan |
| Palka Bima | `palka_diketuk` | Tiga ketukan pelan dari bawah lantai tiap Nara masuk ruang rekam (jalur `cari_rekaman`) |
| Pesan lewat celah palka | `pesan_bima_diselipkan` | Selembar kertas diselipkan lewat celah di lantai |
| Suara tak dijelaskan | `langkah_anak_kecil` | Langkah kecil di belakang pemain, lima langkah, ringan |

Aturan bab terpenuhi untuk Tahap A: ambience `subuh_kosong`, suara acak `kayu_berderit`, peristiwa cerita `nara_temukan_rekaman_kecil` (dari brief), keheningan `hening_sebelum_rekaman_terakhir`, suara tak dijelaskan `langkah_anak_kecil`. Tidak ada kejutan keras: tak satu pun langkah suara melebihi gain 0,95. **Tidak dipicu di Tahap A:** `nara_hampir_keluar` ("hampir keluar", semua suara berhenti total 6,5 detik) dan `ending_maya` ("Sekarang kamu tahu."), keduanya tetap di peta peristiwa untuk Tahap B (dijaga tes). Suara sapaan, Pak Hadi, dan Maya belum dinilai telinga manusia.

## Bab 6, Tahap B: pintu depan dan ending

Empat resep baru (jadi 35, `synth.length === 35` dikunci smoke): satu suara bicara dan tiga bunyi benda. `suara_maya_hidup` adalah Maya yang bicara langsung di depan Nara dengan suara Bu Ratna yang sekarang: nada dasar 202 Hz, `rate` 0,82, **tanpa** efek pita tua (ia hidup, bukan rekaman). `rantai_jatuh` (rantai melorot dan jatuh ke ubin), `sirene_jauh` (sirene mendekat lalu melambat), dan `nada_modem` (nada sambung lalu lengkingan dua nada modem tua).

| Momen | Id | Isi |
|---|---|---|
| Modem jalur 3 (`sebar_bukti`) | `akhir_modem` | `nada_modem`, dekat, dengan teks suara |
| Sirene polisi | `akhir_sirene` | `sirene_jauh`, dari depan dan jauh |
| Rantai dipotong dari luar | `rantai_dipotong` | `rantai_jatuh` terpotong (`potong`), dari depan |
| Rantai dilepas dari dalam | `rantai_dilepas` | Klik gembok berat (`pita_stop`, `pitch` 1,3), 500 ms kemudian rantai jatuh |
| **Nara hampir keluar** (dari brief) | `nara_hampir_keluar` | **Semua suara berhenti total**, 6,5 detik. `engine.silence(ms, { total: true })` menurunkan bus ambience **dan** bus efek sampai nyaris nol dalam 0,15 detik, lalu naik pelan 1,6 detik sesudah hening |
| **Ending** (dari brief) | `ending_maya` | Maya: "Sekarang kamu tahu." (`suara_maya`, 1500 ms sesudah peristiwa dimulai), tampil juga sebagai teks suara |
| Ending Rahasia | `ending_maya_rahasia` | Kalimat yang sama dengan `suara_maya_hidup`, pembicara "Maya, di depanmu" |

Urutan di adegan pintu depan: langkah ke ambang, `nara_hampir_keluar`, jeda 6,7 detik, `ending_maya`, jeda 4,2 detik, layar ending. Suara Maya **sengaja menunggu** sampai hening total berakhir: suara yang dijadwalkan di dalam hening dua bus yang diturunkan tidak terdengar. Teks suara menampilkan "Sekarang kamu tahu." tepat sekali per urutan ending (dijaga tes dan smoke).

**Aturan lewati.** Tombol "Lewati adegan" melewati bagian sebelum ambang pintu, tetapi langkah bertanda `keep` (ambang pintu dan sesudahnya) tetap berjalan utuh dan tombolnya hilang, supaya hening total dan suara Maya tidak ikut terlewati (`Game.skipSequence`). Efek non-audio langkah yang dilewati tetap dijalankan seketika.

Aturan bab Tahap B terpenuhi: peristiwa cerita `nara_hampir_keluar` dan `ending_maya` dari brief, tidak ada kejutan keras (gain tertinggi 0,9, sirene 0,5), tidak ada kematian yang digambarkan lewat suara. **Belum didengar telinga manusia:** `suara_maya_hidup`, `rantai_jatuh`, `sirene_jauh`, `nada_modem`, dan takaran hening 6,5 detik lawan jeda 6,7 detik.

## Peta per bab

Setiap bab wajib punya: satu ambience utama, satu suara acak khas, satu peristiwa audio terikat cerita, satu keheningan mendadak, dan satu suara yang tidak dijelaskan. Data ada di `audio/ambience.js` (`CHAPTER_AUDIO`), dan `test/audio.test.js` memastikan keenam bab memenuhi kontrak ini.

| Bab | Ambience utama | Suara acak khas | Peristiwa cerita | Keheningan mendadak | Suara tak dijelaskan |
|---|---|---|---|---|---|
| 1 | `hujan_lobi`: hujan di kaca, dengung lampu, jam dinding | `langkah_jauh` | `nara_masuk_307` | `hening_sebelum_ketukan` (2,6 dtk) | `lift_jauh_tak_dijelaskan` |
| 2 | `hotel_malam`: hujan menipis, dengung, kayu tua | `gesekan_kursi` | `nara_putar_rekaman` | `hening_rekaman_berubah` (2,5 dtk) | `pita_berputar_mundur` |
| 3 | `dinding_hidup`: dengung tinggi, angin dalam pipa, tik pita | `ketukan_pintu` | `nara_temukan_kaset` | `hening_sebelum_panel` (2,8 dtk) | `ketukan_tiga_belas` |
| 4 | `lantai_sepi`: hujan reda, dengung, jam | `telepon_jauh` | `panggilan_terputus` | `hening_sambungan` (2,2 dtk) | `tangis_jauh` |
| 5 | `ruang_bawah`: dengung rendah, tetesan, pipa | `tetes_air` | `nara_dekati_bawah_tanah` | `hening_sebelum_pintu_bawah` (3,0 dtk) | `lift_berhenti_lantai_minus` |
| 6 | `subuh_kosong`: angin subuh, dengung hampir hilang | `kayu_berderit` | `nara_temukan_rekaman_kecil` | Tahap A: `hening_sebelum_rekaman_terakhir` (2,8 dtk). Tahap B: `nara_hampir_keluar` (6,5 dtk, total, dipakai di sepuluh urutan ending) | `langkah_anak_kecil` |

Keheningan sengaja 2 sampai 3 detik, sesuai brief ("matikan ambience 2 sampai 3 detik sebelum momen penting"), kecuali momen Bab 6 Tahap B (`nara_hampir_keluar`) yang memang "semua suara berhenti total".

Suara yang tidak dijelaskan hanya diberi teks suara netral ("Suara lift dari kejauhan") tanpa sumber, dan tidak pernah diikuti sesuatu yang terlihat.

## Suara acak dan variasi

`audio/scheduler.js` (murni, diuji tanpa Web Audio) memilih suara berikutnya:

- Suara yang sama tidak pernah dua kali berturut-turut.
- Tiga suara terakhir bobotnya dikurangi.
- Arah, jarak, volume, nada, dan jeda diundi tiap kali (nada pada rentang 0,92 sampai 1,08 supaya tidak terdengar sama).
- Tiap suara boleh punya jeda sendiri (mis. tangisan anak jarang, napas berat lebih jarang lagi).

Suara acak ditunda saat ada adegan berjalan atau saat hening, supaya tidak menabrak momen cerita.

## Pengaturan suara

Pengaturan ada di menu Pengaturan (bisa dibuka dari judul dan saat main). Disimpan di `k307:settings`.

- Volume utama, suasana, dan efek (tiga slider).
- Tombol **Coba suara** memutar satu suara tes pada volume saat ini.
- **Teks suara** (default aktif).
- Saat tab disembunyikan, audio ditangguhkan (`suspend`) dan dilanjutkan saat kembali.

## Cara menambah event audio

1. Tulis langkahnya di `audio/events.js`. Suara bicara memakai `phrases` dan `speaker`. Suara bukan bicara memakai `caption`.
2. Panggil dari adegan dengan efek `{ audio: 'id' }`.
3. Jalankan `node --test`. `test/audio.test.js` memastikan resep yang disebut ada, waktu langkah masuk akal, dan teks suara ada untuk peristiwa cerita.

## Batas verifikasi otomatis

Tes dan smoke test memastikan setiap resep merender **bukan hening dan tanpa NaN** lewat `OfflineAudioContext`, serta bahwa peristiwa terpicu dengan arah dan teks yang benar. Otomatisasi **tidak bisa menilai apakah suaranya enak atau menakutkan**. Seseorang harus mendengarkan memakai headphone. Ini langkah wajib sebelum rilis (lihat `docs/roadmap.md`).
