# Dunia Elang Shorts Skill

Skill untuk membuat video vertikal 9:16 bergaya cerita dunia blok 3D seperti Shorts **@duniaelangid**: satu aturan dunia yang aneh, protagonis yang dirugikan, HUD/nilai di atas kepala, subtitle putih dengan kata kunci kuning, dan animasi avatar blok yang khas.

File utama: **[SKILL.md](SKILL.md)**

## Studio Karakter 3D

Buka **[index.html](index.html)** di browser untuk memakai studio karakter 3D yang benar-benar berjalan:

- 8 arketipe: Hero, Ayah, Ibu, Sahabat, Rival, Anak, Petugas, Warga — satu model tubuh dan rig untuk semua.
- Mesh 3D asli dari geometri blok, rambut gumpalan berlapis, 7 ekspresi, 7 gaya pakaian, 5 aksesori.
- Rig dasar (torso, kepala, bahu, siku, kaki), animasi idle 3D, dan pose melambaikan.
- 15 latar 3D prosedural (sekolah, kelas, rumah, kota, taman, rumah sakit, pasar malam, pantai, gunung, salju, atap malam, hutan, gurun, lab) dengan pencahayaan siang/malam.
- Seret untuk memutar, cubit/roda untuk zoom.
- Ekspor **GLB/GLTF**, PNG transparan 1080 × 1440, lembar multi-sudut 2000 × 1280, blueprint JSON, impor JSON, dan tautan preset.

Cara pakai dengan Muse:
1. Buat karakter di studio 3D.
2. Unduh GLB, PNG transparan, dan lembar multi-sudut.
3. Lampirkan PNG/lembar multi-sudut ke Muse bersama prompt identitas dari studio.
4. Pakai preset yang sama untuk setiap shot.

Builder 2D lama tetap tersedia di **[builder-2d.html](builder-2d.html)**. Tanpa referensi dari studio, kemiripan karakter hanya bergantung pada teks dan tidak dijamin.

## Yang dikunci skill ini

- **Model karakter baku** — kepala hampir kubus, proporsi 4–4,5 kepala, bahu kotak, lengan/kaki blok, tangan tanpa jari terpisah, sepatu blok, wajah decal datar, rambut 4–10 gumpalan berlapis.
- **Satu sistem tubuh untuk semua peran** — protagonis, sahabat, orang tua, rival, petugas, dan kerumunan hanya berbeda warna, gaya rambut, pakaian, aksesori, dan skala.
- **Sistem gerak avatar** — pose-to-pose, sendi kaku, overshoot kecil, idle, jalan, lari, lompat, duduk, menunjuk, memeluk, menangis, syok.
- **Layout vertikal** — safe area, headline premis di atas, subtitle di tengah-bawah, kata kunci kapital + kuning.
- **Prompt still, prompt motion, dan negative prompt** yang memuat style-lock bentuk karakter.
- **Checklist QC** cerita, karakter, layout, animasi, audio, dan ekspor.

Nama tokoh, warna kulit, warna rambut, dan warna pakaian **opsional**. Bentuk, proporsi, rig, dan gaya gerak **tidak opsional**.

## Cara pakai

Tempel isi `SKILL.md` ke Muse, lalu beri brief:

```text
Buat video 105 detik dengan skill ini.
Premis: di dunia ini, bayangan menunjukkan jumlah janji yang pernah diingkari.
Tokoh utama: bebas, warna terserah.
Ending emosional dan tuntas.
Buat video final jika alat tersedia; jika tidak, berikan paket produksi lengkap per shot.
```

Atau untuk mengubah naskah yang sudah ada:

```text
Ubah naskah saya berikut menjadi storyboard dan prompt video dengan skill ini.
Pertahankan jalan cerita dan nama tokoh. Durasi 90 detik, 9:16, subtitle putih dengan kata kunci kuning.
```

Studio membuat **model karakter 3D asli (mesh, material, rig dasar, GLB)** sebagai referensi identitas, bukan jaminan hasil Muse akan identik. Untuk hasil terdekat, selalu lampirkan PNG/lembar multi-sudut ke Muse dan pakai GLB di pipeline 3D yang mendukung — jangan hanya menempel prompt teks. Rig dasar tidak otomatis menjadi animasi penuh di setiap aplikasi.

## Menilai hasil

Generate satu full-body shot dan satu animasi berjalan 3–5 detik lebih dahulu. Periksa:

1. Proporsi kepala terhadap badan.
2. Bentuk tangan: blok, tanpa jari terpisah.
3. Rambut: gumpalan berlapis, bukan helai.
4. Wajah: mata oval datar, alis tipis, mulut kecil.
5. Seluruh tokoh memakai model tubuh yang sama.
6. Gerak kaku berpose, bukan gerak manusia halus.

Jika salah satu gagal, perbaiki style-lock di prompt sebelum memproduksi seluruh shot.

## Catatan

Skill ini menangkap bahasa visual dan metode penceritaan referensi. Cerita, naskah, dialog, aset, logo, dan musik harus orisinal; jangan menyalin rekaman atau karya berhak cipta milik kanal referensi.
