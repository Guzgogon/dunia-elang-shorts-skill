---
name: raka-3d
description: Buat gambar Raka 3D, gunakan modelnya, atau jaga konsistensi karakter Raka berjaket hijau dan berponi tembaga dalam potret, pose, dan adegan baru.
---

# Raka 3D

Pakai [tampak utuh](assets/full.png) untuk proporsi dan [potret](assets/portrait.png) untuk wajah, rambut, serta lencana. Bila alat mendukung gambar acuan, sertakan keduanya atau pilih yang paling sesuai dengan bingkai. Untuk komposisi gunakan [PNG transparan](assets/cutout.png). Untuk sudut kamera baru, putar [model statis](assets/Raka.glb) dengan wajah menghadap +Z dan sumbu vertikal +Y. Tekstur wajah sudah tertanam. Model belum memiliki rig.

## Ciri yang dijaga

- Pertahankan kepala silinder dengan rahang membulat, kulit persik hangat, alis tebal bersudut dan mata biru gelap berkilau putih. Mulut kecil berbentuk garis. Ekspresi boleh mengikuti adegan.
- Rambut cokelat tembaga berbentuk jambul berlapis, tersapu ke kiri Raka, ke kanan gambar saat ia menghadap kamera. Satu garis karamel melengkung di bagian depan. Kedua alis terlihat.
- Jaket varsity hijau tua #126057, lengan krem #FFEBC9, aksen kuning madu #F7B54B, dua saku serong dan ritsleting. Lencana bundar matahari terbit di dada kiri Raka, di kanan gambar saat ia menghadap kamera. Headphone hitam dengan cakram abu muda melingkari leher.
- Bentuk torso dan anggota badan berupa balok dengan sudut lembut. Kedua tangan berbentuk balok polos. Celana panjang arang berlipat di lutut, sepatu putih lebar dengan sol hitam. Pertahankan proporsi acuan saat berganti pose. Lebar kepala tanpa rambut sekitar 74% lebar torso tanpa lengan.

Untuk permintaan variasi, ubah bagian yang disebut pengguna. Cocokkan arah poni, sisi lencana, posisi headphone dan bentuk sepatu dengan acuan. Saat mengganti latar saja, gunakan PNG transparan agar piksel karakter tetap sama.

## Render lokal

Jalankan dari direktori skill dengan Node.js, memakai nama keluaran baru. Semua dependensi render sudah disertakan. Pilihan tampilan adalah `full`, `portrait` atau `cutout`. Skala 1, 2 atau 3 menghasilkan lebar 800, 1600 atau 2400 piksel. Ekspresi tersedia dalam mode `neutral` dan `sad`. Ekspor GLB memakai ekspresi netral.


```sh
node scripts/render.mjs hasil.png full 2 neutral
node scripts/render.mjs wajah.png portrait 2 sad
node scripts/render.mjs transparan.png cutout 2 neutral
node scripts/export-glb.mjs hasil.glb
```

Untuk AI gambar yang menerima deskripsi, salin teks berikut dan tambahkan pose, latar, atau suasana yang diminta.

> Raka, a stylized 3D boy with a softly rounded cylindrical peach face, thick dark angled brows, glossy deep blue eyes with white catchlights, and a tiny straight mouth. Voluminous sculpted chestnut hair swept to his left with one caramel forelock, both eyebrows visible. Dark teal varsity jacket, ivory sleeves, honey yellow piping, gold zipper, two slanted pockets and a round sunrise patch on his left chest. Black headphones with pale gray circular earcups around his neck. Compact beveled block torso, rectangular limbs, solid block hands, charcoal pants with knee seams, wide white shoes with black soles. Soft studio key light, subtle edge highlights. Keep the same silhouette, face and proportions as the reference images.
