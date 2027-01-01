# Enam Karakter 3D Blok — Paket Skill

Paket karakter 3D bergaya blok bersih untuk dipakai di Muse atau aplikasi lain yang mendukung GLB/glTF 2.0 maupun referensi gambar. Berisi enam karakter ber-rig lengkap dengan animasi bawaan, gambar referensi, generator, dan laporan uji.

## Daftar Karakter

| Nama | Jenis kelamin | Rambut | Pakaian |
|---|---|---|---|
| Raka | Laki-laki | Tembaga, gumpalan tebal tersapu ke samping dengan highlights oranye | Jaket varsity hijau tua, lengan krem, garis aksen emas, celana abu gelap, sepatu krem, headphone di leher |
| Dimas | Laki-laki | Ikal hitam pekat berbentuk gumpalan keriting di sekeliling kepala | Hoodie jingga dengan tali krem dan saku depan, celana biru tua, sepatu krem |
| Bayu | Laki-laki | Cepak pirang keemasan berbentuk blok datar dengan sideburn | Kemeja denim biru dengan dua saku dada dan kerah krem, celana cokelat, sepatu krem, kacamata berbingkai gelap |
| Nara | Perempuan | Bob hitam sebahu dengan poni depan dan sisir samping | Blazer merah dengan kerah krem V, blus putih di dalam, celana abu gelap, sepatu krem |
| Sari | Perempuan | Sanggul cokelat di atas kepala dengan rambut samping terlipat ke belakang | Blus ungu berkerah krem dengan deretan kancing emas, celana biru gelap, sepatu krem |
| Mira | Perempuan | Biru, kuncir panjang panjang yang disampirkan ke depan bahu | Jaket kuning dengan garis hitam dan ritsleting krem, celana biru tua, sepatu krem |

## Isi Folder

```text
enam-karakter-3d/
├── SKILL.md                  Panduan pemakaian untuk Muse/AI
├── README.md                 Daftar karakter dan ringkasan teknis
├── LAPORAN-UJI.txt           Hasil uji model, animasi, dan gambar
├── assets/
│   ├── Raka/  Raka.glb, full.png, portrait.png, cutout.png
│   ├── Dimas/ Dimas.glb, full.png, portrait.png, cutout.png
│   ├── Bayu/  Bayu.glb, full.png, portrait.png, cutout.png
│   ├── Nara/  Nara.glb, full.png, portrait.png, cutout.png
│   ├── Sari/  Sari.glb, full.png, portrait.png, cutout.png
│   └── Mira/  Mira.glb, full.png, portrait.png, cutout.png
├── scripts/
│   └── rig.mjs               Generator GLB + render PNG (Node.js)
└── vendor/
    ├── three.core.min.js     Three.js r160 (modul inti)
    └── LICENSE-three.txt     Lisensi MIT Three.js
```

## Spesifikasi Teknis (berlaku untuk keenam GLB)

- Format **GLB glTF 2.0** mandiri; tekstur wajah PNG (1024×512) tertanam di dalam buffer GLB, tanpa berkas eksternal.
- Tinggi **1,700 m**, pose **A** (lengan 20°), origin di tanah tepat di antara kedua kaki, menghadap **−Z**.
- Armature 20 tulang dengan nama sama persis di semua karakter: `root`, `hips`, `spine`, `chest`, `neck`, `head`, `shoulder.L/R`, `upper_arm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `foot.L/R`.
- 15 mesh terpisah: `head`, `hair`, `torso`, `upper_arm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `shoe.L/R`. Tiap mesh terikat penuh (skin weight 1,0) ke satu tulang sehingga sendi menekuk kaku tanpa tarikan.
- Animasi bawaan: `idle` 2,4 s, `walk` 1,0 s, `wave` 1,6 s, `talk` 2,0 s. Semua LINEAR/slerp dengan kunci awal–akhir sama untuk loop mulus; `talk` menggabungkan anggukan kepala dan gestur kedua tangan.
- `full.png` 1600×2400, `portrait.png` 1600×2000, `cutout.png` 1600×2400 RGBA transparan.

## Lisensi dan Sumber

- Model, animasi, wajah, dan gambar dirender dari kode di `scripts/rig.mjs`. Bebas dipakai untuk proyek pengguna.
- Kepala dasar dan gaya rambut Raka diadaptasi dari paket sumber `raka-3d.zip` milik pengguna; lima karakter lain dibangun dari geometri primitif yang sama.
- `vendor/three.core.min.js`: Three.js r160, lisensi MIT (lihat `vendor/LICENSE-three.txt`).

## Batas Pengujian

Lihat `LAPORAN-UJI.txt`. Ringkasnya: 24 klip diuji 9 frame per klip; tidak ada NaN, regangan (≤4,9×10⁻⁸), atau simpangan sendi; tembus saat klip 0 mm (kapsul). Pada tekukan statis ekstrem 145° di luar klip, blok lengan/betis masih saling menembus 64–77 mm di lipatan sendi. Uji tembus memakai kapsul dan tidak mencakup kontak tangan–badan, pakaian, atau lantai.
