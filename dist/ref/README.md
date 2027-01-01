# Raka 3D

Karakter 3D dengan rambut tembaga dan jaket varsity hijau. Paket memuat gambar, model statis, dan skill untuk menjaga tampilan Raka di berbagai adegan.

<img src="assets/full.png" alt="Raka dari kepala sampai sepatu" width="300"> <img src="assets/portrait.png" alt="Detail wajah Raka" width="360">

## Pakai di AI Anda

- **AI yang mendukung skill** — salin folder lengkap dengan nama `raka-3d` ke direktori skill aplikasi. Pastikan [SKILL.md](SKILL.md) langsung berada di dalam folder tersebut. Contoh permintaan yang bisa dipakai ialah “Gunakan $raka-3d untuk membuat potret Raka dengan ekspresi sedih.”
- **AI yang menerima gambar** — unggah [gambar seluruh badan](assets/full.png) dan [wajah](assets/portrait.png), lalu salin deskripsi di bagian akhir [SKILL.md](SKILL.md). Gunakan kembali gambar yang sama untuk setiap adegan. Hasil generatif dapat berbeda antaralat.
- **Editor gambar dan 3D** — gunakan [PNG transparan](assets/cutout.png) atau impor [Raka.glb](assets/Raka.glb). Model statis memuat tekstur wajah dan bagian tubuh terpisah tanpa kerangka animasi.

## Reproduksi lokal

Contoh perintah ada di [SKILL.md](SKILL.md). Skrip berjalan tanpa unduhan dan telah diuji dengan Node.js 24. Gunakan folder keluaran yang sudah ada dan nama berkas baru. Warna model GLB dapat berubah mengikuti pencahayaan aplikasi.

Three.js r160 disertakan bersama [lisensi MIT](vendor/THREE-LICENSE.txt).
