# Kamar 307: Sistem Bukti

Kode: `src/core/evidence.js` (murni, tanpa DOM). Data bukti Bab 1: `story/bab1/evidence.js`. Uji: `test/evidence.test.js`, `test/chapter1.flow.test.js`.

## Prinsip

Brief mensyaratkan tingkat reliabilitas ini:

| Status | Arti untuk pemain | Cara kerja di kode |
|---|---|---|
| Terverifikasi | Didukung dua bukti atau lebih | Paling sedikit **dua sumber independen** yang sudah dibandingkan pemain dan saling mendukung |
| Tidak stabil | Hanya berasal dari satu rekaman | Kurang dari dua sumber pendukung. Ini status awal bukti biasa |
| Terkontaminasi | Dipengaruhi ingatan, ketakutan, atau manipulasi | Bawaan (`taint`). Bisa dibersihkan bila bukti tertentu (`clearedBy`) sudah dimiliki |
| Palsu | Sengaja dibuat menyesatkan | Bawaan tersembunyi (`nature: 'fake'`), tetapi **baru tampil Palsu setelah terbongkar** |

Status bukan label tetap. Setiap kali pemain menemukan atau membandingkan bukti, semua status dihitung ulang (`refreshStatuses`) dan perubahannya diumumkan: toast "Status berubah: ..." dan entri otomatis di Catatan Kasus. Pemain bisa melihat satu bukti naik dari Tidak stabil ke Terverifikasi, atau runtuh ke Palsu.

## Jebakan inti: bukti palsu belum terbongkar tampak biasa

Kebenaran tersembunyi (`nature`, `fakeReason`) tidak pernah dikirim ke UI sebelum terbongkar. `describe()` hanya memberi status dan alasan yang boleh diketahui pemain. Akibatnya:

- Bukti palsu yang belum diperiksa tampil sebagai Tidak stabil, seperti bukti lain.
- Bukti palsu yang belum terbongkar **masih bisa ikut menjadi pendukung** bukti lain. Pemain yang buru-buru memverifikasi lewat bukti itu akan salah.
- Bukti palsu baru berubah menjadi **Palsu** setelah pemain membandingkannya dengan bukti kredibel yang bertentangan. "Kredibel" artinya bukan palsu dan tidak terkontaminasi.
- Begitu satu bukti palsu terbongkar, bukti yang tadinya terverifikasi hanya karena bukti palsu itu turun statusnya.

## Aturan hitung

Urutan penentuan status (`statusOf`):

1. Bukti palsu yang terbongkar → **Palsu**.
2. Bukti terkontaminasi yang belum dibersihkan → **Terkontaminasi**.
3. Jumlah sumber independen yang mendukung >= 2 (`VERIFY_THRESHOLD`) → **Terverifikasi**.
4. Selain itu → **Tidak stabil**.

Pendukung yang dihitung (`supportersOf`) harus:

- Dimiliki pemain.
- Hubungannya **sudah dibandingkan** pemain (hubungan yang belum diperiksa tidak dihitung).
- Bukan palsu terbongkar dan bukan terkontaminasi.

Independen (`independentSources`): dua bukti dari kelompok `source` yang sama dihitung satu. Contoh: dua halaman dari register hotel yang sama tidak membuat sesuatu terverifikasi.

Hubungan antarbukti ditulis sekali di data (`links` pada salah satu bukti), arah ke dua sisi dibentuk otomatis oleh registry. Tiap hubungan punya `type` (`supports` atau `contradicts`) dan `note` (penjelasan yang tampil saat pemain membandingkan). Pasangan tanpa hubungan menghasilkan hasil "tidak berkaitan" dengan kalimat penjelasan netral.

## Yang bisa dilakukan pemain (sudah ada)

| Aksi | Cara | API |
|---|---|---|
| Mengumpulkan | Memeriksa titik di ruangan | `game.addEvidence(id)` |
| Melihat | Panel Bukti (tombol B) | `game.evidenceView(id)` |
| Menandai penting | Tombol bintang di detail bukti | `game.toggleImportant(id)` |
| Membandingkan dua bukti | Pilih dua di daftar lalu tekan Bandingkan | `game.compareEvidence(a, b)` |
| Mengubah kesimpulan | Catatan Kasus, bukti yang diandalkan | `game.setConclusion(...)` |

Aksi yang struktur datanya sudah ada tetapi UI-nya menyusul: **menyusun timeline** (`data/timeline.js`, `game.setTimeline`, `game.checkTimeline`) dan **menuduh tersangka** (`game.accuse`, aturan di `MYSTERIES[].accusation`).

## Catatan Kasus dan bukti

`src/core/casebook.js` menyimpan entri otomatis (dari bukti, perubahan status, dan keputusan) dan kesimpulan pemain per misteri. Kekuatan kesimpulan dihitung dari status bukti yang diandalkan:

| Tingkat | Arti |
|---|---|
| kosong | Belum menyimpulkan |
| tanpa_bukti | Menyimpulkan tanpa mengutip bukti |
| rapuh | Salah satu bukti yang diandalkan Palsu |
| lemah | Belum ada bukti Terverifikasi di antara yang diandalkan |
| cukup | Ada satu bukti Terverifikasi, atau ada dua tetapi masih ada yang Terkontaminasi |
| kuat | Dua bukti Terverifikasi atau lebih dan tidak ada yang bermasalah |

Bila status satu bukti yang diandalkan memburuk setelah pemain menyimpulkan (jadi Palsu, Terkontaminasi, atau turun dari Terverifikasi), kesimpulan itu otomatis ditandai **perlu ditinjau** (`needsReview`) dengan penjelasan kenapa. Pemain bisa mengubah kesimpulan kapan saja, dan riwayat revisinya tersimpan.

## Bab 1: lima bukti, empat tingkat sekaligus

Brief koordinator menyarankan dua sampai empat bukti. Bab 1 memakai **lima**, sebagai satu-satunya jumlah yang memungkinkan keempat tingkat reliabilitas tampil bersamaan dan setiap tingkat punya satu contoh jelas:

| Bukti | Status akhir Bab 1 | Alasan |
|---|---|---|
| Berkas Kasus: Tujuh Tamu Hilang | Terverifikasi | Didukung jam tangan Bima dan kunci 307, dua sumber berbeda |
| Jam Tangan Bima | Tidak stabil | Satu benda, belum ada yang mendukung |
| Register: Check-out Bima | Palsu | Bertentangan dengan jam tangan yang berhenti 03.13; kolom "keluar" ditulis ulang |
| Daftar Tamu Lama (Tulisan Pudar) | Terkontaminasi | Tulisan pudar dan dibaca setelah namanya sudah dibacakan, mata mudah mengisi huruf |
| Kunci 307 di Papan | Tidak stabil | Mungkin hanya kunci duplikat |

Alur pemain yang membuktikan keempat tingkat (juga diuji di `test/chapter1.flow.test.js`): bandingkan Register dengan Jam Tangan (Register terbongkar Palsu), bandingkan Berkas dengan Jam Tangan, lalu Berkas dengan Kunci 307 (Berkas Terverifikasi).

## Menambah bukti baru

1. Tulis definisi di berkas bab (mis. `story/bab2/evidence.js`) dengan bentuk seperti Bab 1: `id`, `title`, `kind`, `source`, `summary`, `detail`, `mysteries`, `entry`, dan salah satu dari `nature: 'fake'` + `fakeReason`, `taint: { reason, clearedBy }`, atau `unstableReason`, plus `links`.
2. Daftarkan di `story/index.js`.
3. Jalankan `node --test`. `validateContent` akan menolak hubungan ke bukti yang tidak ada, bukti palsu tanpa hubungan `contradicts` (tidak akan pernah terbongkar), bukti ganda, atau hubungan tanpa catatan.
