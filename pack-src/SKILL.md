---
name: enam-karakter-3d-blok
description: Paket enam karakter 3D bergaya blok bersih (Raka, Dimas, Bayu, Nara, Sari, Mira) dengan model GLB ber-rig, animasi idle/walk/wave/talk, dan gambar referensi full, portrait, serta cutout transparan. Gunakan saat pengguna meminta video, adegan, atau aset dengan salah satu dari enam karakter ini dan ingin tampilan karakter yang konsisten.
---

# SKILL: ENAM KARAKTER 3D BLOK

Skill ini berisi enam karakter 3D orisinal bergaya blok bersih: **Raka, Dimas, Bayu, Nara, Sari, Mira**. Setiap karakter punya model GLB ber-rig, empat animasi bawaan, dan tiga gambar referensi. Gunakan berkas di folder ini sebagai sumber identitas — jangan mendesain ulang karakter hanya dari deskripsi teks.

## 1. Daftar Karakter

| ID | Nama | Jenis kelamin | Rambut | Pakaian kunci |
|---|---|---|---|---|
| `CH_RK` | Raka | Laki-laki | Tembaga, gumpalan tebal tersapu samping, highlight oranye | Jaket varsity hijau tua, lengan krem, aksen emas, headphone di leher, celana abu gelap |
| `CH_DM` | Dimas | Laki-laki | Ikal hitam pekat, gumpalan keriting memenuhi kepala | Hoodie jingga, tali krem, saku depan, celana biru tua |
| `CH_BY` | Bayu | Laki-laki | Cepak pirang keemasan berbentuk blok datar | Kemeja denim biru bersaku dada, celana cokelat, kacamata gelap |
| `CH_NR` | Nara | Perempuan | Bob hitam sebahu, poni depan, sisi rambut rapi | Blazer merah berkerah krem V, blus dalam putih, celana abu gelap |
| `CH_SR` | Sari | Perempuan | Sanggul cokelat di atas kepala, rambut samping terlipat | Blus ungu berkerah krem, kancing emas, celana biru gelap |
| `CH_MR` | Mira | Perempuan | Biru, kuncir panjang disampirkan ke depan bahu | Jaket kuning bergaris hitam, ritsleting krem, celana biru tua |

Wajah tiap karakter berbeda: Raka (mata biru, alis tegas), Dimas (mata bulat cokelat, bintik freckle), Bayu (mata sipit biru-abu, kacamata), Nara (mata besar berbulu mata, bibir merah muda), Sari (mata hazel, tahi lalat), Mira (mata gelap besar, bibir penuh, gigi terlihat).

## 2. Berkas per Karakter

Untuk setiap nama `N` di `assets/N/`:

- `N.glb` — model utama glTF 2.0, tekstur tertanam, armature, 4 animasi.
- `full.png` — seluruh badan, 1600×2400, latar studio.
- `portrait.png` — potret kepala–dada, 1600×2000, latar hangat.
- `cutout.png` — seluruh badan, 1600×2400, latar transparan.

Gunakan `cutout.png` untuk komposisi latar apa pun, `portrait.png` untuk referensi wajah, dan `full.png` untuk proporsi tubuh.

## 3. Cara Memakai di Muse atau Alat Lain

1. Tentukan satu sampai tiga karakter dari daftar. Sebut **nama dan ID**-nya.
2. Lampirkan gambar referensi karakter tersebut ke prompt: `cutout.png` (dan `portrait.png` untuk close-up). Jika alat mendukung GLB, impor `N.glb` langsung.
3. Salin **kalimat identitas** karakter dari bagian 4 ke setiap prompt.
4. Untuk setiap shot, pertahankan bentuk tubuh, tinggi, wajah, rambut, dan pakaian; ubah hanya pose, ekspresi, kamera, dan latar.
5. Jika alat tidak mendukung gambar, tetap tulis kalimat identitas lengkap — jangan hanya menulis nama.

Jangan mencampur ciri karakter (mis. rambut Raka di badan Dimas). Jangan mengubah gender, warna kulit, gaya rambut, atau pakaian inti tanpa diminta.

## 4. Kalimat Identitas Siap Tempel

```text
RAKA (CH_RK) — stylized clean blocky 3D male character, 1.7m, A-pose reference, near-cubic rounded head, warm light skin, thick angled dark brows, deep blue eyes, small straight mouth, copper swept-back spiky layered hair with orange highlight streak, dark teal varsity jacket with cream sleeves, gold stripes and trim, round gold badge on left chest, black headphones resting around neck, charcoal trousers, cream block sneakers.
```

```text
DIMAS (CH_DM) — stylized clean blocky 3D male character, 1.7m, deep tan skin, rounded dark brown eyes, thick raised brows, black curly hair made of clustered rounded curls around the head, orange hoodie with cream drawstrings and front pocket, dark navy trousers, cream block sneakers.
```

```text
BAYU (CH_BY) — stylized clean blocky 3D male character, 1.7m, light skin, narrow blue-grey eyes behind dark rectangular glasses, straight blonde flat-top crew cut hair with sideburns, blue denim shirt with two chest pockets and cream collar, brown trousers, cream block sneakers.
```

```text
NARA (CH_NR) — stylized clean blocky 3D female character, 1.7m, porcelain light skin, large dark brown eyes with lashes, thin brows, pink lips, straight black bob hair to the shoulders with front fringe and side locks, crimson red blazer with wide cream V collar, white inner shirt, dark charcoal trousers, cream block sneakers.
```

```text
SARI (CH_SR) — stylized clean blocky 3D female character, 1.7m, warm tan skin, almond hazel eyes, arched brows, beauty mark, brown hair pulled into a high round bun with side strands, purple blouse with cream collar and gold buttons down the front, dark navy trousers, cream block sneakers.
```

```text
MIRA (CH_MR) — stylized clean blocky 3D female character, 1.7m, brown skin, large dark eyes, full lips showing white teeth, long blue hair tied in a long side ponytail draped over the front of one shoulder, bright yellow jacket with black stripes and cream zipper, dark navy trousers, cream block sneakers.
```

Style-lock tambahan untuk setiap prompt:

```text
STYLE LOCK: clean stylized blocky game avatar, rounded block limbs, ball-jointed elbows and knees, mitten block hands, block shoes, flat decal face, semi-matte plastic-painted material, crisp edges, soft studio lighting, production-quality 3D render.
```

## 5. Spesifikasi Model 3D

Berlaku sama untuk keenam GLB:

- Format: GLB glTF 2.0 mandiri, tekstur PNG tertanam, tanpa berkas eksternal.
- Tinggi: 1,700 m; pose A (lengan 20°); origin di tanah antara kedua kaki; menghadap −Z.
- Armature 20 tulang: `root`, `hips`, `spine`, `chest`, `neck`, `head`, `shoulder.L`, `shoulder.R`, `upper_arm.L`, `upper_arm.R`, `forearm.L`, `forearm.R`, `hand.L`, `hand.R`, `thigh.L`, `thigh.R`, `shin.L`, `shin.R`, `foot.L`, `foot.R`.
- Mesh terpisah: `head`, `hair`, `torso`, `upper_arm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `shoe.L/R`; tiap mesh terikat kaku ke satu tulang.
- Animasi: `idle` (2,4 s), `walk` (1,0 s), `wave` (1,6 s), `talk` (2,0 s, anggukan + gestur tangan). Loop mulus.

## 6. Prompt Gerak dan Referensi

Saat membuat video/animasi dari referensi:

```text
Use the attached character reference as the permanent identity of RAKA (CH_RK).
Preserve exact hair shape and color, face, jacket panels, headphones, proportions, and colors in every frame.
Only change pose, expression, camera, and environment according to the storyboard.
Animation style: pose-to-pose blocky motion with small overshoot; no morphing, no redesign, no extra limbs, no realistic human anatomy.
```

Untuk adegan dengan beberapa karakter, sebutkan ID dan posisi (kiri/tengah/kanan) serta jaga agar tinggi badan dan skala antar-karakter tetap konsisten.

## 7. Checklist Konsistensi

- [ ] Karakter dipilih dari enam nama/ID di atas; tidak menambah karakter baru tanpa referensi.
- [ ] Jenis kelamin, warna kulit, rambut, dan pakaian inti sesuai tabel.
- [ ] Bentuk tubuh blok, tangan tanpa jari, sendi bola di siku/lutut, sepatu blok.
- [ ] Wajah decal datar dengan mata, alis, dan mulut khas karakter.
- [ ] Tinggi dan skala antar-karakter konsisten.
- [ ] Gambar referensi dilampirkan atau GLB diimpor saat alat mendukung.
- [ ] Daftar berkas dan hasil uji diperiksa di `README.md` dan `LAPORAN-UJI.txt`.

## 8. Catatan Produksi

Model dan gambar pada paket ini dihasilkan dari kode di `scripts/rig.mjs`. Paket tidak menjamin mesin video AI mempertahankan identitas tanpa lampiran referensi; selalu lampirkan gambar/GLB. Batasan uji teknis dan angka aktual per karakter tercatat di `LAPORAN-UJI.txt`.
