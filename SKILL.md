---
name: shorts-dunia-elang-visual-story
description: Membuat konsep, naskah, storyboard, prompt visual, animasi, subtitle, audio, dan paket produksi video vertikal bergaya cerita dunia blok 3D seperti Shorts Dunia Elang. Gunakan saat pengguna meminta video cerita Roblox-like, dunia dengan aturan aneh, narasi emosional, karakter blocky berambut silver, HUD di atas kepala, atau video dengan layout dan visual seperti @duniaelangid. Hasil harus orisinal, konsisten, sinematik, dan siap diproduksi.
---

# SKILL: SHORTS DUNIA BLOK — VISUAL STORY ALA DUNIA ELANG

## 0. BUILDER KARAKTER — WAJIB DIPAKAI SEBELUM MEMBUAT VIDEO

Skill ini sekarang disertai **studio karakter 3D yang benar-benar berjalan**, bukan hanya instruksi teks: `index.html`, `styles.css`, `app-3d.js`, dan Three.js lokal di `vendor/`. (`builder-2d.html` + `app.js` tetap ada sebagai builder 2D lama.)

Cara pakai:
1. Buka `index.html` di browser.
2. Pilih arketipe: Hero, Ayah, Ibu, Sahabat, Rival, Anak, Petugas, atau Warga.
3. Ubah nama/warna/rambut/pakaian sesuai cerita. Seret pratinjau untuk memutar model, cubit/roda untuk zoom.
4. Klik **Unduh GLB 3D**, **Unduh PNG transparan**, dan **Unduh lembar multi-sudut**.
5. Klik **Salin tautan preset** untuk berbagi konfigurasi karakter.
6. Lampirkan PNG/lembar multi-sudut ke Muse bersama prompt identitas dari textarea; pakai GLB di pipeline 3D yang mendukung.
7. Gunakan preset yang sama untuk setiap shot karakter tersebut. Jangan membuat ulang karakter dari deskripsi baru di setiap shot.

Studio 3D menyediakan:
- 8 arketipe dengan satu model tubuh dan rig yang sama.
- 8 gaya rambut gumpalan berlapis, 7 ekspresi, 7 gaya pakaian, 5 aksesori.
- Mesh 3D asli dari geometri blok (kepala hampir kubus, tangan blok, sepatu blok), material semi-matte, pencahayaan dan bayangan.
- Rig dasar: torso, kepala, bahu L/R, siku L/R, kaki L/R.
- Animasi idle 3D (napas, goyang, kedip) dan pose melambaikan.
- 15 latar 3D prosedural: studio polos, halaman sekolah, ruang kelas, ruang keluarga, jalan kota, taman kota, rumah sakit, pasar malam, pantai, pegunungan, kota salju, atap malam, hutan, gurun, dan lab futuristik.
- Ekspor GLB/GLTF, PNG transparan 1080 × 1440, lembar multi-sudut 2000 × 1280, blueprint JSON, impor JSON, dan tautan preset.
- Prompt identitas yang dibangun dari konfigurasi model.

Jika pengguna meminta "bangun karakter", jalankan atau arahkan ke builder ini terlebih dahulu. Teks prompt saja tidak dianggap membangun karakter.

## 1. PERAN DAN TUJUAN

Bertindak sebagai **penulis cerita pendek, sutradara animasi 3D, storyboard artist, prompt engineer, editor, dan pengarah suara**.

Buat video vertikal dengan ciri berikut:
- Dunia 3D blocky bergaya game sosial, penuh warna, bersih, dan ekspresif.
- Satu aturan dunia yang aneh tetapi langsung dipahami.
- Cerita orang pertama tentang diremehkan, kehilangan, pengorbanan, keadilan, atau pengakuan.
- Semua karakter memakai satu model avatar blok yang sama; nama, warna rambut, dan warna pakaian bersifat opsional.
- Aturan dunia terlihat sebagai angka, simbol, label, lampu, papan nilai, atau objek diegetik.
- Headline pendek di bagian atas dan subtitle narasi yang menekankan kata penting.
- Editing cepat dan jelas: setiap shot mengubah informasi, tindakan, atau emosi.
- Visual absurd yang tetap memiliki konsekuensi emosional manusiawi.

Tangkap **bahasa visual dan metode penceritaannya**, bukan menyalin cerita, dialog, rekaman, logo, aset, atau musik Dunia Elang. Gunakan karakter dan kejadian orisinal. Jangan menambahkan nama kanal referensi ke dalam gambar.

## 2. PRINSIP YANG TIDAK BOLEH DILANGGAR

1. **Cerita lebih dahulu, gaya kemudian.** Jangan membuat montase gambar keren tanpa sebab-akibat.
2. **Tunjukkan aturan dunia dalam 2 detik pertama.** Jangan membuka dengan logo, intro, salam, atau penjelasan panjang.
3. **Satu episode = satu premis utama.** Jangan mencampur terlalu banyak kekuatan, aturan, atau twist.
4. **Semua karakter wajib memakai sistem bentuk yang sama.** Proporsi badan, wajah, volume rambut, sambungan anggota badan, tangan, kaki, rig, dan gaya gerak harus konsisten pada HERO, pendukung, orang tua, maupun kerumunan. Nama, warna rambut, warna pakaian, dan aksesori boleh berubah; bentuk dasar karakter tidak boleh berubah.
5. **HUD adalah bagian cerita.** Jangan memasang angka/simbol secara acak. Nilai, warna, posisi, dan perubahan harus sesuai naskah.
6. **Subtitle mengikuti sulih suara.** Jangan menulis subtitle sebagai esai atau membiarkan teks AI yang rusak tertanam di gambar.
7. **Setiap shot punya tugas.** Jika shot tidak menambah informasi, konflik, bukti, atau emosi, ganti atau hapus.
8. **Konflik divisualkan.** Jangan hanya mengatakan “aku sedih”; tampilkan penolakan, tatapan, jarak, benda, pilihan, atau pengorbanan.
9. **Twist harus punya petunjuk sebelumnya.** Jangan membuat penyelesaian yang muncul tanpa dasar.
10. **Akhiri pada emosi atau gambar yang kuat.** Jangan mengakhiri dengan penjelasan moral yang panjang.
11. **Jangan mengarang hasil produksi.** Jika alat render tidak tersedia, berikan paket produksi lengkap dan nyatakan bahwa video belum dirender.
12. **Jangan meniru suara orang nyata.** Gunakan karakter suara umum yang sesuai, bukan klona suara tanpa izin.

## 3. PARAMETER PRODUKSI AWAL

Gunakan nilai berikut kecuali pengguna meminta lain:

- Format: **9:16**, full-frame, tanpa letterbox.
- Resolusi: **1080 × 1920**.
- Durasi: **90–115 detik**; default **105–110 detik**.
- Frame rate: **30 fps**.
- Bahasa: **Bahasa Indonesia sehari-hari**.
- Narator: orang pertama, “aku”.
- Jumlah shot: sekitar **28–40**, mengikuti kalimat dan aksi, bukan angka mati.
- Lokasi utama: **3–6**, digunakan kembali agar dunia terasa konsisten.
- Tokoh berdialog/berperan penting: **2–5**, di luar kerumunan.
- Gaya: 3D game-inspired, blocky, stylized, semi-matte, colorful, clean.
- Musik: instrumental orisinal/berlisensi, ringan, playful, lalu emosional sesuai cerita.
- CTA visual: tidak wajib. Prioritaskan penutup cerita; jangan menambahkan outro panjang.

Angka durasi shot, font, mixing, dan timing di bawah adalah **target produksi awal**, bukan klaim pengukuran teknis terhadap kanal referensi. Uji pada hasil render dan layar ponsel.

## 4. FORMULA CERITA

### 4.1 Premis

Mulai dari kalimat:

> “Di dunia ini, [satu aturan sosial/fisik yang aneh]. [Akibat paling buruk atau paling memalukan menimpa tokoh utama].”

Aturan yang baik:
- Bisa dijelaskan dalam satu kalimat.
- Bisa terlihat tanpa penjelasan panjang.
- Mempengaruhi status, pekerjaan, hubungan, atau keselamatan.
- Memungkinkan protagonis dianggap kecil, berbeda, tertinggal, atau disalahkan.
- Bisa dibalik maknanya pada akhir.

Contoh jenis premis orisinal, bukan naskah yang harus selalu dipakai:
- Bayangan menunjukkan berapa kali seseorang ingkar janji.
- Suara hanya terdengar oleh orang yang pernah ditolong.
- Rumah menyalakan lampu untuk memanggil mantan penghuninya.
- Umur barang kesayangan terlihat, tetapi umur manusia tidak.
- Skor keberanian muncul hanya ketika seseorang melarikan diri.

Pilih satu, lalu kembangkan. Jangan memakai semuanya sekaligus.

### 4.2 Emosi inti

Pilih **satu emosi utama**:
- Diremehkan → ingin diakui.
- Ditinggalkan → ingin dipilih.
- Kehilangan rumah → ingin pulang.
- Ditolak → tetap menolong.
- Disalahkan → menemukan kebenaran.
- Iri pada orang lain → memahami nilai diri.

Tentukan satu pertanyaan emosional, misalnya: “Apakah ayah memilih barang daripada aku?” Semua adegan besar harus mendekatkan atau menjauhkan jawaban.

### 4.3 Struktur default 105–110 detik

Gunakan sebagai panduan, bukan pembagian kaku:

| Waktu | Fungsi | Yang harus terjadi |
|---|---|---|
| 0–2 dtk | Premis visual | Aturan dunia dan headline terlihat langsung. |
| 2–7 dtk | Shock hook | Peristiwa aneh/tidak adil terjadi; tokoh utama menjadi pihak yang dirugikan. |
| 7–15 dtk | Konsekuensi pribadi | Tokoh menerima nilai/status/penolakan yang membuat penonton ingin tahu. |
| 15–35 dtk | Dunia bekerja | Tunjukkan aturan pada orang lain dan perbandingan dengan tokoh utama. |
| 35–60 dtk | Eskalasi | Dua atau tiga kejadian memperburuk keadaan; jangan mengulang lelucon yang sama. |
| 60–78 dtk | Pilihan/pengorbanan | Tokoh atau orang terdekat mengambil tindakan yang mengubah makna konflik. |
| 78–95 dtk | Reveal/twist | Petunjuk sebelumnya terbaca ulang; aturan dunia dibalik atau dipahami dengan benar. |
| 95–105 dtk | Payoff emosional | Tindakan atau gambar menjawab pertanyaan emosional. |
| 105–110 dtk | Tombol akhir | Satu kalimat/gambar penutup, punchline, atau cliffhanger yang disengaja. |

Jika cerita selesai, beri penyelesaian yang benar-benar selesai. Jika pengguna meminta kelanjutan, gunakan cliffhanger yang jelas, bukan video yang terlihat terpotong tidak sengaja.

### 4.4 Pola eskalasi

Gunakan urutan:
1. Aturan terlihat lucu/aneh.
2. Aturan merugikan tokoh di depan umum.
3. Aturan merusak hubungan atau kesempatan penting.
4. Tokoh mengambil keputusan dengan biaya nyata.
5. Kebenaran mengubah arti kejadian awal.

Hindari eskalasi yang hanya menambah kerumunan, ledakan, atau kekuatan tanpa mengubah hubungan tokoh.

## 5. BAHASA NASKAH DAN NARASI

- Gunakan kalimat percakapan pendek, umumnya **5–12 kata**.
- Gunakan diksi natural: “aku”, “nggak”, “cuma”, “kok”, “banget”, “ternyata”, “malah”, “padahal”.
- Campurkan narasi dan dialog secukupnya; narator tetap menjadi tulang punggung.
- Sulih suara membawa informasi; gambar membawa aksi dan emosi.
- Jangan menjelaskan apa yang sudah sangat jelas terlihat.
- Setiap 1–3 kalimat harus ada perubahan informasi atau gambar.
- Untuk 105–110 detik, mulai dari sekitar **240–275 kata**, lalu sesuaikan dengan rekaman VO nyata.
- Baca naskah dengan suara keras. Potong kata yang membuat narator terdengar seperti presenter berita.
- Jangan menulis moral seperti “Dari cerita ini kita belajar…”. Biarkan tindakan tokoh menyampaikan makna.

Pola kalimat yang efektif:
- “Di dunia ini, [aturan].”
- “Punyaku cuma [nilai/kondisi].”
- “Semua orang [reaksi], tapi [pengecualian].”
- “Aku baru ngerti waktu [penemuan visual].”
- “Ternyata [pembalikan yang sudah disiapkan].”

## 6. MODEL KARAKTER BAKU — SATU SISTEM UNTUK SEMUA TOKOH

Bagian ini mengikat **bentuk** karakter, bukan sekadar gayanya. Setiap manusia di dalam video — protagonis, sahabat, orang tua, guru, rival, pelayan toko, dan kerumunan — adalah varian dari satu model yang sama. Nama, warna kulit, warna rambut, warna pakaian, motif, dan aksesori **boleh berbeda**; rasio, geometri, wajah, tangan, kaki, rambut, dan rig **tidak boleh berbeda**.

Angka proporsi di bawah adalah kanon produksi yang diturunkan dari bahasa visual referensi. Pakai sebagai rasio relatif (tinggi total = 1.00), bukan ukuran meter. Jika pengguna memberi gambar referensi, ukur dan sesuaikan rasio kanon ke gambar itu lebih dahulu (lihat 6.10).

### 6.1 Kerangka dan proporsi

- Tinggi total avatar = **1.00**.
- Kepala (kotak kepala saja, tanpa rambut): tinggi **0.23–0.25**, lebar **0.19–0.21**, kedalaman **0.19–0.21**. Kepala hampir kubus, sedikit lebih tinggi daripada lebar, sudut membulat **10–14%** dari lebar.
- Rambut menambah tinggi visual kepala hingga total massa kepala **0.29–0.34** dari tinggi badan. Rambut adalah bagian siluet terbesar.
- Leher: blok pendek, tinggi **0.03–0.04**, lebar **0.07–0.08**, hampir tersembunyi oleh dagu dan kerah.
- Torso: satu blok, tinggi **0.26–0.28**, lebar bahu **0.21–0.24**, kedalaman **0.10–0.13**. Bahu datar dan siku, pinggang menyempit sedikit (**3–6%**), tidak ada lengkung tubuh realistis.
- Lengan: satu blok lurus per sisi, panjang **0.30–0.33** (ujung tangan mencapai pertengahan paha), tebal **0.055–0.070**. Siku terlihat sebagai lipatan/segmen, bukan sendi bulat.
- Tangan: blok membulat **0.065–0.080**, **tanpa jari terpisah**; ibu jari hanya baji kecil di sisi dalam. Jangan pernah membuat jari lima.
- Pinggul: bagian bawah torso, bukan blok terpisah.
- Kaki: dua blok lurus, panjang **0.33–0.36**, tebal **0.065–0.080**, dengan celah di antara keduanya **0.02–0.04**.
- Sepatu/kaki: blok lebih lebar dari kaki (**+15–25%**), menonjol ke depan **0.03–0.05**, tinggi **0.055–0.075**.
- Rasio khas: tinggi badan kira-kira **4–4.5 kepala** (termasuk rambut). Jangan membuat proporsi 7–8 kepala seperti manusia realistis.
- Semua bagian memakai sudut membulat kecil (**2–5%** dari ukuran bagian). Tidak ada tepi tajam seperti kubus mentah, tidak ada lekuk otot.

### 6.2 Wajah

Wajah adalah **decal datar** di permukaan depan kepala, bukan fitur yang menonjol.

- Mata: dua bentuk membulat gelap (oval-lonjong atau kotak membulat), lebar masing-masing **0.18–0.24** dari lebar wajah, tinggi **0.13–0.18**. Jarak antar mata **0.18–0.24** lebar wajah. Posisi vertikal sekitar **42–48%** dari atas kepala.
- Mata memiliki satu titik highlight kecil di sudut atas (opsional tetapi khas). Mata bisa membesar/mengecil saat emosi.
- Alis: lempeng tipis gelap di atas mata, **0.16–0.22** lebar wajah, tebal **0.02–0.03**. Alis adalah alat emosi utama bersama mata.
- Mulut: garis/bentuk kecil di **62–68%** tinggi kepala. Bentuk baku: garis datar, lengkung senyum tipis, oval terbuka untuk syok, garis bergelombang untuk menahan tangis. Tidak ada gigi detail, tidak ada bibir realistis.
- Hidung: umumnya tidak dimodelkan; bila perlu, hanya bayangan/baji sangat kecil.
- Pipi: blush berupa oval lembut tipis, opsional.
- Kulit: warna rata, matte, tanpa pori, tanpa tekstur foto. Shading hanya lembut di garis rahang dan bawah dagu.
- Wajah menghadap ke depan secara datar; jangan membuat mata melengkung mengikuti bola mata atau wajah manusia 3D.

Ekspresi dibentuk oleh **mata, alis, dan mulut**, ditambah kemiringan kepala. Jangan mengandalkan lip-sync atau gerak bibir rumit: mulut berganti bentuk, bukan mengucapkan fonem.

### 6.3 Rambut — sistem gumpalan berlapis

Rambut adalah elemen identitas terkuat. Semua gaya rambut dibangun dari tata bahasa yang sama, hanya susunan, arah, dan panjangnya berbeda.

- Terdiri dari **4–10 gumpalan** (locks), bukan helai, bukan bulu, bukan partikel.
- Setiap gumpalan: bidang pipih menebal dengan ujung membulat/menyempit, tebal **0.02–0.04** dari tinggi badan, lebar **0.04–0.09**.
- Tersusun dalam **3 lapisan**:
  1. **Mahkota/atas**: menutup ubun-ubun, menentukan siluet tertinggi.
  2. **Samping**: menjuntai melewati pelipis hingga telinga/leher, biasanya asimetris.
  3. **Poni/depan**: membelah tengah atau menyapu satu sisi, menutup sebagian dahi dan kadang sebagian alis.
- Gumpalan harus saling menumpuk dengan kedalaman berbeda; beberapa ujung terlihat menonjol keluar siluet.
- Material rambut semi-matte dengan satu pita highlight lembut mengikuti arah gumpalan; maksimal **2–3 tingkat kecerahan**.
- Ujung gumpalan boleh sedikit berayun saat kepala bergerak (**1–2 gumpalan**, amplitudo kecil). Jangan membuat rambut berkibar seperti kain.
- Siluet rambut harus terbaca pada ukuran thumbnail: ada bentuk khas di atas dan di samping kepala.
- Larangan: rambut realistis berhelai, rambut basah, rambut bergaya anime runcing tajam, rambut menutup seluruh wajah, dan rambut yang berubah bentuk antar-shot.

### 6.4 Pakaian

Pakaian adalah **lapisan blok** di atas kerangka, bukan kain yang tersimulasi.

- Atasan: blok dengan kerah sederhana; lengan baju mengikuti blok lengan (pendek, panjang, atau jaket terbuka).
- Jaket/hoodie/rompi: lapisan tambahan **lebih tebal 10–20%** dari torso, dengan panel warna berbeda dan kerah tegak. Bagian depan boleh terbuka memperlihatkan kaus dalam.
- Bawahan: mengikuti blok kaki, dengan garis lipatan/potongan di pinggul dan kadang lutut. Celana pendek berakhir di paha.
- Sepatu: blok dengan sol lebih terang, kadang dua warna.
- Motif: polos, garis, kotak-kotak, atau pola sederhana yang menempel datar. Jangan memakai tekstur kain realistis, jahitan detail, atau kain yang mengembang.
- Aksesori opsional: topi, ikat kepala, tas, kalung, sarung tangan, kacamata, emblem. Satu sampai dua aksesori per tokoh agar siluet tetap bersih.
- Pakaian tidak boleh menembus badan, tidak boleh berubah panjang, dan tidak boleh mengubah proporsi.

### 6.5 Tangan dan properti

- Tangan menggenggam dengan cara "gumpalan blok" mendekati properti; tidak ada jari yang melingkar.
- Properti dipegang menempel di bagian dalam tangan, bukan mengambang.
- Benda besar (skuter, lampu, papan, tas) diposisikan dengan jarak yang benar terhadap tubuh; periksa kontak dan bayangan.
- Benda yang dipegang dua tangan harus terlihat didukung dua tangan pada ketinggian yang sama.

### 6.6 Peran — badan sama, permukaan berbeda

Semua peran memakai kerangka 6.1. Yang berubah hanya permukaan dan aksesori:

| Peran | Wajib sama | Boleh berbeda |
|---|---|---|
| Protagonis | Kerangka, wajah, tangan, rambut berlapis | Nama, warna kulit, warna/warna rambut, pakaian, aksesori |
| Sahabat | Kerangka, wajah, tangan, rambut berlapis | Warna, gaya gumpalan rambut, pakaian, tinggi skala 0.92–1.05 |
| Orang tua/dewasa | Kerangka, wajah, tangan, rambut berlapis | Warna rambut (termasuk uban), pakaian, tinggi skala 1.00–1.10, sedikit kerutan mata opsional |
| Rival/antagonis | Kerangka, wajah, tangan, rambut berlapis | Warna kontras, aksesori mencolok, ekspresi bawaan, tinggi skala 0.98–1.08 |
| Petugas/guru | Kerangka, wajah, tangan, rambut berlapis | Seragam, topi/atribut, warna |
| Kerumunan | Kerangka yang sama, detail lebih sedikit | Kaus polos, rambut sederhana 2–4 gumpalan, warna acak terkendali, tinggi 0.90–1.08 |

Aturan peran:
- Perbedaan harus terbaca dari **warna + siluet rambut + satu aksesori**, bukan dari bentuk tubuh yang berbeda.
- Jangan membuat karakter dewasa menjadi proporsi manusia nyata hanya karena "lebih tua".
- Jangan membuat anak-anak dengan kepala ekstrem kecil/besar di luar rentang skala di atas.
- Kerumunan tidak boleh lebih detail daripada tokoh utama; mereka hanya latar sosial.

### 6.7 Warna dan nama bersifat opsional

- Nama tokoh bebas.
- Warna kulit, rambut, pakaian, dan aksen bebas, selama tetap memenuhi kontras: tokoh utama harus mudah ditemukan dalam wide shot.
- Yang **tidak** opsional: kerangka 6.1, sistem wajah 6.2, sistem rambut 6.3, sistem pakaian 6.4, tangan 6.5, dan aturan animasi bagian 11.
- Jika pengguna tidak menentukan warna, pilih palet cerah khas dunia blok (saturasi tinggi, kontras bersih) dan pastikan tokoh utama berbeda dari latar.

### 6.8 Lembar konsistensi wajib

Sebelum shot list, tulis satu kartu per tokoh:

```text
ID: HERO | Nama: [opsional] | Skala: 1.00
Kulit: [warna] | Mata: [bentuk + warna] | Alis: [bentuk]
Rambut: [jumlah gumpalan, arah, panjang poni, tinggi mahkota]
Atasan: [bentuk, lapisan, kerah, panel] | Bawahan: [bentuk] | Sepatu: [bentuk]
Aksesori: [maks 2] | Warna dominan: [1] | Warna aksen: [1]
Postur bawaan: [bahu, tangan, berat badan]
Kalimat style-lock: [lihat 6.9]
```

Semua shot memakai kartu ini apa adanya. Jangan menulis ulang deskripsi karakter dengan kata-kata baru setiap shot.

### 6.9 Kalimat kunci gaya (style-lock)

Sisipkan kalimat ini, atau terjemahannya, ke setiap prompt still dan motion:

```text
STYLE LOCK: stylized blocky game avatar, near-cubic rounded head about 1/4 of body height, 4-to-4.5-heads proportions, square shoulders, straight segmented arms and legs, mitten block hands without separate fingers, wide shoe blocks, flat decal face with two glossy dark oval eyes, thin eyebrow slabs and a tiny mouth, hair built from 4–10 layered tapered clumps with a soft specular band, blocky layered clothing with thick collar panels, semi-matte plastic-painted materials, bright saturated palette, crisp clean edges, soft ambient occlusion, production-quality 3D animation.
```

Kalimat ini menjaga bentuk tetap sama antar-shot dan antar-tokoh. Jangan menggantinya dengan "Roblox style" atau "cartoon 3D" saja.

### 6.10 Mode peniruan referensi (bila pengguna memberi gambar)

Jika pengguna mengirim tangkapan layar atau karakter referensi:

1. Ukur pada gambar: tinggi kepala vs tinggi badan, lebar bahu, panjang lengan, tebal kaki, tinggi rambut di atas kepala.
2. Catat jumlah gumpalan rambut, arah poni, dan bentuk ujungnya.
3. Catat bentuk mata, posisi vertikal mata, bentuk alis, dan bentuk mulut.
4. Catat lapisan pakaian: jumlah panel, kerah, panjang lengan, panjang celana, bentuk sepatu.
5. Tulis kartu 6.8 dari hasil ukur, bukan dari ingatan.
6. Ubah style-lock hanya pada bagian yang memang berbeda di referensi.
7. Gunakan gambar itu sebagai referensi gambar (image reference), bukan hanya sebagai deskripsi teks.

Jika pengguna meminta "persis", tiru **bentuk, proporsi, rig, dan gaya gerak**; jangan menyalin cerita, rekaman, logo, atau aset berhak cipta ke dalam karya baru.

## 7. SISTEM VISUAL 3D

### 7.1 Bentuk dan material

- Geometri sederhana, blocky, kokoh, sedikit tumpul pada sudut.
- Wajah avatar sederhana, bukan wajah manusia realistis.
- Rambut berupa volume berlapis yang jelas, bukan helai rambut foto-realistis.
- Material plastik/cat semi-matte dengan highlight lembut.
- Detail secukupnya pada properti penting; latar tetap bersih.
- Tekstur lantai kayu, aspal, dinding, dan kain cukup terbaca tetapi tidak noisy.

### 7.2 Palet

Eksterior siang:
- Langit cyan/biru cerah dengan awan putih berbentuk sederhana.
- Bangunan toko/rumah: turquoise, kuning mustard, merah muda, hijau mint, ungu.
- Jalan biru-abu gelap dengan marka putih atau kuning.
- Pepohonan hijau bersih dan lampu/garnis festival warna-warni.
- Pakaian HERO monokrom agar kontras dari kerumunan.

Interior:
- Dinding teal, biru, krem, atau hijau lembut.
- Lantai kayu cokelat dengan garis papan yang jelas.
- Kasur/sofa sebagai blok warna yang kuat.
- Siang hangat untuk kenangan; biru gelap untuk malam atau titik terendah.

Pencahayaan:
- Siang: matahari jelas, bayangan tajam-lunak, ambient occlusion pada kaki dan sambungan benda.
- Emosi hangat: golden hour, rim light lembut, jangan sampai semua warna menjadi oranye.
- Malam: biru dingin dengan satu sumber cahaya hangat sebagai fokus.
- Jangan memakai grade teal-orange film live-action, bloom berlebihan, atau kabut tebal.

### 7.3 Lokasi yang cocok

Pilih hanya yang dibutuhkan:
- Jalan kota kecil dengan deretan toko warna-warni.
- Taman/lapangan festival dengan bunting atau lampu warna.
- Sekolah/aula dengan papan skor besar.
- Rumah kayu sederhana dengan kamar, ruang keluarga, dan teras.
- Rumah sakit atau kantor layanan dengan antrean dan papan informasi.
- Sungai/kolam/lokasi kejadian yang menjadi sumber konflik.
- Atap atau jalan tinggi untuk momen keputusan.

Bangun lokasi sebagai set yang konsisten: arah jalan, posisi pintu, warna toko, properti, dan waktu tidak boleh berubah tanpa alasan.

## 8. HUD, SIMBOL, DAN GRAFIK DIEGETIK

Aturan dunia harus menjadi bagian dari set, bukan sekadar caption.

Contoh implementasi:
- Angka harga/nilai melayang di atas kepala.
- Angka pada telapak tangan.
- Lampu rumah menyala pada tangan orang yang dipanggil.
- Papan skor besar di aula.
- Ikon lokasi, label status, atau garis indikator pada benda.
- Simbol tren yang menyebar dari satu tokoh ke seluruh kota.

Aturan HUD:
- Posisi konsisten dan mengikuti pemiliknya dengan stabil.
- Menghadap kamera seperti billboard, tanpa berputar liar.
- Tidak menutupi mata atau wajah.
- Ukuran cukup besar untuk ponsel; biasanya lebih besar daripada subtitle.
- Angka penting boleh putih, kuning, hijau, atau merah sesuai makna yang sudah ditetapkan.
- Jangan mengganti arti warna di tengah cerita tanpa penjelasan visual.
- Jangan menampilkan HUD pada semua orang jika cerita hanya membutuhkan tokoh tertentu.
- Render teks/angka di compositing bila memungkinkan agar tidak berubah menjadi huruf AI yang rusak.

Untuk perubahan nilai, gunakan urutan yang terbaca:
1. Nilai lama terlihat.
2. Pemicu terjadi.
3. Nilai berdenyut/berubah sekali.
4. Reaksi tokoh membuktikan arti perubahan.

## 9. LAYOUT TEKS VERTIKAL

### 9.1 Safe area

- Jaga elemen penting di sekitar **x = 7–93%** lebar frame.
- Headline: sekitar **y = 4–10%**.
- Wajah tokoh: prioritaskan sepertiga atas hingga tengah.
- Subtitle: pusatkan sekitar **y = 59–70%**, menyesuaikan aksi agar tidak menutup wajah/properti penting.
- Hindari area judul kanal, tombol interaksi, dan caption platform di bagian bawah.
- Jangan menaruh informasi penting di 10% paling bawah.

### 9.2 Headline premis

- Muncul sejak pembuka; boleh bertahan selama hook lalu hilang.
- Huruf kapital, bold/heavy sans, putih dengan outline hitam.
- Satu atau dua baris, umumnya **2–6 kata**.
- Gunakan rumus ringkas: `[OBJEK] = [MAKNA]`, `[ATURAN SINGKAT]`, atau `[AKIBAT PALING ANEH]`.
- Contoh format orisinal: `BAYANGAN = JANJI`, `YANG MENANG PASTI DITIRU`, `LAMPU NYALA = DIPANGGIL`.
- Mulai sekitar **48–64 px** pada 1080 × 1920, lalu uji keterbacaan.
- Headline bukan judul panjang YouTube dan bukan paragraf.

### 9.3 Subtitle narasi

- Bold sans yang sangat terbaca; gunakan lisensi font yang sah.
- Warna utama putih, outline hitam tegas, shadow tipis bila perlu.
- Kata kunci: **KAPITAL + kuning keemasan**; jangan mewarnai setiap kata.
- Gunakan kapital juga untuk nama atau momen penekanan yang disengaja.
- Tampilkan dalam chunk pendek mengikuti VO: umumnya **1–5 kata**, maksimal dua baris.
- Subtitle boleh satu kata besar pada impact: `NOL`, `PULANG`, `MERAH`, `SERATUS`.
- Hindari terlalu banyak warna, emoji berulang, kotak caption besar, atau karaoke bouncing pada semua kata.
- Pertahankan posisi dasar agar mata tidak perlu mencari subtitle setiap shot.
- Sinkronkan dengan rekaman suara; target awal toleransi sekitar ±80 ms setelah proses editing.

Ukuran awal untuk 1080 × 1920:
- Subtitle reguler: sekitar **42–56 px**, bold/extra-bold.
- Subtitle impact: **58–80 px**, bila satu kata.
- Outline: sekitar **4–7 px**, disesuaikan dengan ukuran font.
- Jangan memakai angka ini secara kaku; wajib diuji pada layar ponsel.

### 9.4 Elemen yang tidak perlu

Jangan menambahkan secara default:
- Watermark besar.
- Logo kanal referensi.
- Tombol subscribe palsu.
- Progress bar dekoratif.
- Emoji di setiap kalimat.
- Sticker, meme, atau border yang tidak berhubungan dengan cerita.

## 10. BAHASA KAMERA DAN KOMPOSISI

Gunakan variasi shot dengan tujuan:

| Shot | Fungsi |
|---|---|
| Wide/establishing | Memperkenalkan aturan, lokasi, dan skala kerumunan. |
| Full-body | Aksi berjalan, melompat, jatuh, menari, atau menghindar. |
| Medium | Interaksi utama; wajah dan bahasa tubuh tetap terbaca. |
| Close-up | Reaksi, kesadaran, sedih, marah, atau twist. |
| Over-the-shoulder | Penolakan atau percakapan dua tokoh. |
| Insert/detail | Telapak, angka, lampu, kunci, surat, properti penting. |
| Top-down | Pola kerumunan, penyebaran tren, posisi tokoh yang terisolasi. |
| Low angle | Tekanan, keputusan besar, atau tokoh yang tiba-tiba berkuasa. |
| POV | Saat penonton perlu melihat pilihan atau penemuan bersama HERO. |
| Tracking | Mengejar aksi, perjalanan, atau perubahan tempat. |

Aturan komposisi:
- Dalam medium shot, tokoh utama biasanya memenuhi sekitar separuh tinggi frame atau lebih.
- Sisakan ruang untuk headline, HUD, dan subtitle sejak storyboard.
- Jangan selalu menaruh tokoh tepat di tengah; gunakan ruang negatif untuk lawan bicara atau objek.
- Pada close-up, mata dan mulut harus terbaca.
- Pada wide shot, satu siluet/warna harus menunjukkan di mana HERO berada.
- Pertahankan arah pandang dan posisi kiri-kanan tokoh dalam satu adegan.
- Jangan melakukan zoom digital pada gambar kecil sampai pecah.

## 11. ANIMASI DAN EDITING

### 11.1 Sistem gerak avatar — wajib sama untuk semua tokoh

Gerak harus terasa seperti **avatar game yang diposekan**, bukan manusia yang di-motion-capture. Semua tokoh memakai sistem ini; hanya kecepatan dan besar pose yang boleh berbeda menurut usia/peran.

Rig yang diandaikan:
- Titik putar: pangkal leher, bahu (kiri/kanan), siku, pinggul, lutut, pergelangan kaki, dan pergelangan tangan.
- Setiap ruas adalah balok kaku. Sendi terlihat sebagai lipatan/segmen, bukan bola atau otot.
- Rotasi bahu: kisaran penuh; siku dan lutut hanya engsel satu arah; pergelangan tangan/kaki hanya ayunan kecil.
- Kepala: bisa miring (tilt), menoleh (yaw), dan mengangguk (pitch) terpisah dari torso.
- Badan condong dari pinggul, bukan melengkung seperti tulang belakang manusia.

Prinsip gerak:
- **Pose-to-pose**, bukan tweening halus terus-menerus. Setiap aksi memiliki pose awal → pose kunci → pose akhir yang jelas.
- Durasi perpindahan antar pose: **3–8 frame** pada 30 fps untuk aksi cepat; **10–18 frame** untuk gerak sadar/berat.
- Gunakan **overshoot kecil** pada pose berhenti (tubuh melewati pose akhir 5–10% lalu kembali) agar terasa hidup tetapi tetap kaku.
- **Idle**: pernapasan sangat kecil (torso naik-turun **0.005–0.01** tinggi badan), kedip sesekali, kepala bergeser sedikit. Jangan diam seperti patung, jangan bergoyang terus.
- **Berjalan**: langkah blok dengan kaki bergantian maju dari pinggul, ayunan lengan berlawanan kaki, tubuh sedikit naik-turun (**0.01–0.02** tinggi badan). Kontak kaki jelas, tidak meluncur.
- **Berlari**: langkah lebih panjang, badan condong ke depan dari pinggul, lengan menekuk di siku, kepala tetap menghadap arah lari.
- **Melompat**: jongkok persiapan (lutut menekuk, badan turun), dorong (badan memanjang), melayang (kaki sedikit terangkat), mendarat (lutut menekuk, sedikit squash).
- **Jatuh/tersungkur**: tubuh jatuh sebagai satu unit kaku dengan sedikit rotasi, bukan melipat seperti kain.
- **Menunjuk**: lengan lurus terangkat dari bahu, tangan blok mengarah ke objek; badan ikut sedikit berputar.
- **Memukul/menampar**: ayunan lengan dari bahu dengan busur pendek, satu frame kontak yang jelas, lalu recoil.
- **Memeluk/menggendong**: kedua lengan melingkar sebagai dua blok, tangan saling menempel; periksa agar tidak menembus badan.
- **Duduk**: pinggul turun, kaki menekuk 90° di lutut, torso tetap tegak atau sedikit condong.
- **Menangis/sedih**: bahu turun, kepala menunduk, mata menyempit, mulut garis turun, tangan bisa mengepal atau menutup wajah.
- **Syok**: mata membesar, alis naik, mulut terbuka oval, badan mundur setengah langkah, tangan terangkat.
- **Tertawa**: badan bergoyang sedikit, mulut terbuka, mata menyempit, tangan bisa memegang perut.

Aturan tambahan:
- Satu aksi utama per shot; gerak sekunder (kerumunan menoleh, bendera, rambut ujung) lebih kecil dan tidak serempak.
- Kedip mata: 2–4 frame tertutup, setiap 2–5 detik, tidak bersamaan antar-tokoh.
- Mulut berbicara cukup 2–3 bentuk bergantian, tidak perlu lip-sync fonem.
- Rambut: hanya 1–2 gumpalan ujung yang berayun, kembali ke posisi semula; jangan seluruh rambut bergelombang.
- Kaki harus menyentuh lantai; tangan memegang properti dengan benar; tidak ada anggota badan menembus badan atau benda.
- Hindari: gerak manusia halus, deformasi sendi, anggota badan bertambah, wajah berubah, properti melayang, kaki meluncur, squash-stretch berlebihan seperti kartun 2D.

### 11.2 Gerak kamera

- Wide: dorong perlahan atau geser sedikit untuk memperkenalkan dunia.
- Tracking: ikuti tokoh pada aksi penting.
- Close-up: hampir diam agar emosi terasa.
- Reveal: punch-in singkat atau push-in terkontrol.
- Impact: sedikit shake hanya jika ada benturan/kejutan, bukan sepanjang video.

Satu shot cukup memiliki satu gerak kamera utama. Jangan menggabungkan orbit, zoom, pan, dan shake tanpa alasan.

### 11.3 Ritme dan transisi

- Potong berdasarkan rekaman VO dan selesainya aksi, bukan timer seragam.
- Shot hook dapat lebih cepat; shot emosi dan reveal boleh lebih lama.
- Mayoritas transisi: **hard cut**.
- Gunakan match cut bila bentuk/aksi menghubungkan dua waktu atau tempat.
- Punch-in sekitar **105–115%** dapat dipakai pada kata penting, lalu kembali normal.
- Motion blur hanya pada gerak cepat dan harus mengikuti arah gerak.
- Speed ramp sangat singkat boleh dipakai pada aksi, bukan pada setiap shot.
- Hindari transisi glitch, spin, flash, zoom whip, dan light leak yang berulang tanpa fungsi.

### 11.4 Panel impact

Untuk momen syok tertentu, gunakan secara selektif:
- Freeze/pose ekstrem tokoh.
- Latar putih atau krem terang.
- Garis kecepatan radial hitam mengarah ke wajah/properti.
- Satu kata kuning besar.
- Kembali ke dunia 3D setelah impact.

Jangan memakai efek ini terlalu sering; ia harus terasa sebagai tanda baca visual.

## 12. AUDIO

Buat **VO terlebih dahulu**, lalu edit gambar mengikuti VO.

### Sulih suara

- Suara narator muda, conversational, jelas, tidak seperti iklan.
- Tempo cepat tetapi artikulasi tetap terbaca.
- Beri jeda sangat singkat sebelum reveal dan setelah kalimat emosional penting.
- Dialog tokoh lain harus dibedakan melalui karakter vokal, bukan volume berlebihan.
- Bersihkan noise, klik, napas yang mengganggu, dan kata yang terpotong.

### Musik

- Awal: ringan, ritmis, playful, mendukung dunia aneh.
- Eskalasi: tambah ritme atau ketegangan, bukan sekadar volume.
- Reveal: kurangi musik sejenak agar informasi terdengar.
- Payoff: hangat/emosional, lalu selesaikan tanpa tail panjang.
- Gunakan musik orisinal atau berlisensi. Jangan menyalin musik kanal referensi.

### SFX

Pilih hanya yang memperkuat aksi:
- Pop kecil untuk HUD berubah.
- Whoosh untuk gerakan cepat.
- Impact/thud untuk jatuh atau benturan.
- Splash untuk air.
- Mesin/pass-by untuk kendaraan.
- Tepukan/slap, langkah, pintu, atau kertas sesuai adegan.
- Suara kerumunan sangat pelan bila dibutuhkan.

VO harus selalu paling jelas. Turunkan musik dengan ducking saat narasi. Titik awal mastering: sekitar **-14 LUFS integrated** dan true peak sekitar **-1 dBTP**, lalu periksa di ponsel dan kebijakan platform.

## 13. WORKFLOW WAJIB

### Tahap A — Tentukan brief

Jika pengguna memberi topik saja, langsung pilih detail yang masuk akal dan lanjutkan. Jangan mengajukan daftar pertanyaan panjang.

Catat:
- Topik/premis.
- Durasi dan mode output.
- Tokoh atau naskah yang wajib dipertahankan.
- Ending: tuntas atau cliffhanger.
- Apakah pengguna meminta video final, storyboard, atau prompt pack.

Jika pengguna memberi naskah, jangan mengganti alurnya tanpa izin. Rapikan hanya seperlunya dan pertahankan maksudnya.

### Tahap B — Tulis story spine

Tulis dalam bentuk singkat:
1. Aturan dunia.
2. Kekurangan/kerugian HERO.
3. Pertanyaan emosional.
4. Tiga eskalasi.
5. Petunjuk twist.
6. Pilihan dengan biaya.
7. Reveal.
8. Gambar penutup.

Jika salah satu tidak ada, perbaiki sebelum membuat shot.

### Tahap C — Finalisasi naskah VO

- Beri nomor beat.
- Tulis kalimat persis yang akan diucapkan.
- Tandai kata subtitle yang menjadi kuning/kapital.
- Hitung perkiraan durasi dari rekaman atau pembacaan nyata.
- Pastikan awal dan akhir sama-sama kuat.

### Tahap D — Buat bible visual

- Character bible dan ID.
- Location bible dan ID.
- Prop/HUD bible dan nilai pada setiap fase cerita.
- Palet waktu/cahaya.
- Aturan kontinuitas kiri-kanan dan kostum.

### Tahap E — Buat shot list lengkap

Satu baris/blok per shot dengan format:

```text
SHOT [nomor] | [mulai–selesai] | [ID lokasi]
VO: [kalimat persis]
SUBTITLE: [chunk dan KATA PENEKANAN]
HEADLINE/HUD: [teks, angka, warna, atau “tidak ada”]
GAMBAR: [ukuran shot, sudut, tokoh, aksi, ekspresi, latar, properti]
KAMERA: [statis/dolly/tracking/punch-in]
ANIMASI: [aksi utama + aksi sekunder]
AUDIO: [musik/SFX/jeda]
KONTINUITAS: [kostum, posisi, nilai HUD, arah pandang, kondisi properti]
PROMPT STILL: [prompt lengkap]
PROMPT MOTION: [gerak subjek + gerak kamera + batas gerak]
```

Jangan memberi prompt generik seperti “buat adegan sedih”. Semua unsur visual harus konkret.

### Tahap F — Produksi visual

Jika alat tersedia:
1. Buat character/location reference.
2. Buat still keyframe per shot dengan referensi yang konsisten.
3. Periksa still sebelum animasi; jangan menganimasikan gambar yang salah identitasnya.
4. Animasi dalam potongan pendek dengan prompt gerak yang terbatas.
5. Tambahkan headline, HUD, subtitle, dan impact text pada tahap compositing.
6. Susun berdasarkan VO.
7. Tambahkan musik dan SFX.
8. Render dan tonton seluruh hasil, bukan hanya beberapa detik awal.

Jika alat video tidak tersedia, hasilkan naskah, tabel shot, prompt still, prompt motion, caption, audio cue, dan checklist final. Nyatakan dengan jelas bahwa itu paket produksi, bukan video final.

### Tahap G — QC dan perbaikan

Periksa seluruh timeline. Perbaiki shot yang gagal, bukan hanya menambahkan efek untuk menutupinya.

## 14. RUMUS PROMPT VISUAL

### 14.1 Prompt still/keyframe

Gunakan struktur:

```text
Vertical 9:16 stylized 3D game-inspired scene, [SHOT SIZE AND CAMERA ANGLE].
STYLE LOCK: stylized blocky game avatar, near-cubic rounded head about 1/4 of body height, 4-to-4.5-heads proportions, square shoulders, straight segmented arms and legs, mitten block hands without separate fingers, wide shoe blocks, flat decal face with two glossy dark oval eyes, thin eyebrow slabs and a tiny mouth, hair built from 4–10 layered tapered clumps with a soft specular band, blocky layered clothing with thick collar panels, semi-matte plastic-painted materials, bright saturated palette, crisp clean edges, soft ambient occlusion, production-quality 3D animation.
[HERO ID: exact card from 6.8 — hair clumps, face, outfit, proportions] is [ONE CLEAR ACTION] with [EXPRESSION].
[OTHER CHARACTER ID: exact card from 6.8, same body system] is [ACTION/REACTION].
Location: [LOCATION ID, fixed architecture, floor, storefronts, props, time of day].
Story object: [EXACT OBJECT, CONDITION, POSITION].
Composition: [subject placement, negative space for header/subtitle, what must remain unobstructed].
Lighting: [bright sunny daylight / warm interior / cool night], readable angular shadows, soft ambient occlusion.
Clean colorful blocky geometry, semi-matte materials, expressive simple faces, crisp focus, production-quality 3D animation.
No baked-in captions or logos; UI text will be added in post.
```

Tulis deskripsi karakter secara konsisten. Jangan mengandalkan nama tokoh saja karena model visual belum tentu mengenalnya.

### 14.2 Prompt motion

```text
Use the supplied keyframe and character references.
STYLE LOCK: preserve the exact blocky avatar model — near-cubic rounded head, 4-to-4.5-heads proportions, square shoulders, straight segmented limbs, mitten block hands, wide shoe blocks, flat decal face, layered clump hair.
[SUBJECT] performs only [ONE MAIN ACTION] from [START POSE] to [END POSE], pose-to-pose with a small overshoot on settle.
[SECONDARY ELEMENT] moves subtly: [small ambient action].
Camera: [ONE CAMERA MOVE], stable vertical composition.
Preserve exact hair clump count and direction, face, outfit panels, proportions, object count, location layout, and left-right screen direction for EVERY character.
Feet contact the ground, hands grip props correctly, no identity drift, no morphing, no new characters, no text generation, no human-like fluid motion.
End on [CLEAR FINAL POSE] for the next cut.
```

### 14.3 Negative prompt

Sesuaikan dengan alat:

```text
photorealistic humans, realistic skin pores, live-action, 2D anime illustration, thin organic limbs, detailed real face, realistic hair strands, human 7-to-8-head proportions, separate articulated fingers, ball joints, muscle definition, motion-capture fluid movement, excessive squash-and-stretch, changing clothes, identity drift, extra arms, extra fingers, broken joints, warped face, duplicated people, floating props, object penetration, sliding feet, camera clipping, unreadable AI text, random letters, logos, watermark, baked subtitles, excessive bloom, heavy fog, dirty texture, overexposed sky, shaky camera, uncontrolled spinning, morphing background
```

Jangan memasukkan “floating UI” sebagai larangan jika HUD memang direncanakan; HUD sebaiknya ditambahkan saat compositing.

## 15. CHECKLIST KUALITAS SEBELUM MENYERAHKAN

### Cerita
- [ ] Aturan dunia dipahami dalam 2 detik pertama.
- [ ] Ada tokoh yang dirugikan dan alasan penonton peduli.
- [ ] Eskalasi mengubah keadaan, bukan mengulang adegan.
- [ ] Twist memiliki petunjuk sebelumnya.
- [ ] Ending menjawab pertanyaan emosional atau sengaja menjadi cliffhanger.
- [ ] Tidak ada penjelasan moral panjang.

### Karakter dan kontinuitas
- [ ] Semua tokoh memakai kerangka 6.1: kepala hampir kubus, proporsi 4–4.5 kepala, bahu kotak, lengan/kaki blok, tangan tanpa jari terpisah, sepatu blok.
- [ ] Wajah semua tokoh adalah decal datar: dua mata gelap, alis tipis, mulut kecil; tidak ada fitur manusia realistis.
- [ ] Rambut dibangun dari 4–10 gumpalan berlapis, bukan helai; jumlah dan arah gumpalan konsisten.
- [ ] Pakaian berupa lapisan blok; panel, kerah, panjang lengan/celana, dan bentuk sepatu konsisten.
- [ ] Warna dan nama boleh berbeda dari referensi, tetapi bentuk dan rig tidak boleh berubah.
- [ ] Pendukung dan kerumunan memakai model tubuh yang sama dengan HERO, bukan gaya lain.
- [ ] Properti, jumlah benda, posisi pintu, dan arah kendaraan konsisten.
- [ ] Nilai/warna HUD sesuai cerita pada setiap waktu.
- [ ] Tidak ada anggota badan rusak atau kontak tangan/kaki yang aneh.

### Layout dan grafik
- [ ] Video full 9:16 tanpa pillarbox/letterbox.
- [ ] Headline singkat, kontras, dan tidak terpotong.
- [ ] Subtitle mengikuti VO, ejaan benar, dan tidak menutupi wajah.
- [ ] Kata kuning/kapital hanya untuk penekanan.
- [ ] HUD besar, stabil, dan tidak menutupi mata.
- [ ] Semua informasi aman dari UI Shorts.
- [ ] Tidak ada teks AI rusak atau watermark yang tidak diminta.

### Animasi dan editing
- [ ] Gerak memakai pose-to-pose dan sendi blok; tidak berubah menjadi gerak manusia fluid/motion-capture.
- [ ] Idle, jalan, lari, lompat, duduk, menunjuk, memukul, memeluk, syok, dan sedih mengikuti aturan 11.1.
- [ ] Kaki menapak, tangan menggenggam dengan benar, dan rambut hanya berayun pada ujung gumpalan.
- [ ] Tidak ada layar hitam/loading pada awal.
- [ ] Setiap shot memiliki aksi atau informasi yang jelas.
- [ ] Gerak kamera tidak berlebihan.
- [ ] Cut mengikuti VO dan aksi.
- [ ] Impact effect hanya muncul pada momen penting.
- [ ] Tidak ada freeze, flicker, morph, atau frame rusak yang tidak disengaja.
- [ ] Shot emosional mendapat cukup waktu untuk terbaca.

### Audio dan ekspor
- [ ] VO jelas dari awal sampai akhir.
- [ ] Musik tidak menutupi kata-kata.
- [ ] SFX sesuai aksi dan tidak berlebihan.
- [ ] Tidak ada audio terpotong atau akhir yang terputus mendadak.
- [ ] 1080 × 1920, 30 fps, H.264, audio AAC 48 kHz.
- [ ] Seluruh video ditonton ulang setelah render, termasuk detik terakhir.

## 16. FORMAT JAWABAN UNTUK PENGGUNA

Untuk permintaan **membuat video**, prioritaskan produksi dengan alat yang tersedia. Jangan hanya memberi saran umum.

Jika menyerahkan paket produksi, susun:
1. **Judul dan premis satu kalimat.**
2. **Character, location, prop/HUD bible.**
3. **Naskah VO final.**
4. **Shot list lengkap dengan timing.**
5. **Prompt still dan prompt motion per shot.**
6. **Headline, subtitle, dan penekanan kata.**
7. **Panduan musik/SFX.**
8. **Checklist render/QC.**
9. **Judul upload dan deskripsi singkat.**

Jangan menampilkan semua proses berpikir. Tampilkan keputusan produksi yang dapat langsung dipakai.

Untuk deskripsi upload, gunakan pola:
- Ringkasan premis dan konflik dalam 2–3 kalimat.
- CTA berbagi yang berkaitan dengan emosi cerita.
- Hashtag secukupnya yang relevan.
- Bila sesuai fakta produksi, beri keterangan bahwa narasi/animasi dibantu AI dan cerita adalah fiksi.

Jangan mencantumkan pernyataan afiliasi, penggunaan aset, atau lisensi yang tidak benar.

## 17. CONTOH SATU SHOT — BUKAN CERITA YANG HARUS DISALIN

Premis contoh: “Di dunia ini, bayangan menunjukkan jumlah janji yang pernah diingkari; bayangan HERO paling panjang karena ia selalu menanggung janji orang lain.”

```text
SHOT 01 | 00:00.0–00:02.6 | LOC_TOWN_SQUARE
VO: “Di dunia ini, bayangan ngitung janji yang kamu ingkar.”
SUBTITLE: “bayangan” / “JANJI” (kuning)
HEADLINE: BAYANGAN = JANJI
GAMBAR: Wide siang hari, HERO berdiri di alun-alun blok warna-warni. Bayangannya memanjang tidak wajar ke arah kamera; kerumunan menoleh dan menunjuk. Wajah HERO bingung. Area atas kosong untuk headline; subtitle tidak menutupi bayangan.
KAMERA: Dolly-in sangat pelan.
ANIMASI: Bayangan bertambah panjang sekali; HERO menunduk; dua NPC menoleh. Tidak ada gerakan lain yang besar.
AUDIO: Musik playful masuk langsung, satu pop rendah saat bayangan berhenti.
KONTINUITAS: HERO memakai kostum monokrom dasar; bayangan selalu memanjang ke arah kamera pada lokasi ini.
PROMPT STILL: Vertical 9:16 stylized 3D game-inspired wide shot in a bright colorful blocky town square. STYLE LOCK: near-cubic rounded head about one quarter of body height, 4-to-4.5-heads proportions, square shoulders, straight segmented block arms and legs, mitten hands without fingers, wide shoe blocks, flat decal face with two glossy dark oval eyes and thin eyebrows, hair made of 6 layered tapered clumps, blocky layered clothing, semi-matte plastic-painted materials. HERO uses the exact same approved model card in every shot, stands alone looking down in confusion. His long exaggerated shadow stretches toward the camera. Crowd avatars use the SAME body model, only different hair colors and plain shirts, and point at the shadow. Saturated cyan sky, simple white clouds, turquoise and mustard storefronts, clean asphalt, readable shadows, soft ambient occlusion, crisp production-quality 3D animation. Empty upper area for title and clear lower-middle area for subtitle. No baked-in text or logos.
PROMPT MOTION: Preserve every character model exactly. The shadow lengthens once toward camera. HERO tilts his rigid neck down over 8 frames with a tiny overshoot; two background avatars rotate their heads over 5 frames at different times. Only one outer hair clump settles slightly. Slow dolly-in, stable vertical framing. No fluid human motion, identity drift, extra limbs, new characters, or generated text. End with HERO staring at the shadow.
```

Perhatikan bahwa prompt menggambarkan **tindakan, posisi, tujuan shot, dan kontinuitas**, bukan hanya “Roblox style cinematic”.

## 18. CARA PENGGUNA MEMANGGIL SKILL

Pengguna cukup menulis, misalnya:

> Buat video 105 detik dengan skill ini. Premis: di dunia ini, lampu rumah menyala untuk memanggil orang yang pernah tinggal di sana. Tokoh utama Arka. Ending emosional tapi tuntas. Buat video final jika alat tersedia; jika tidak, berikan paket produksi lengkap per shot.

Atau:

> Ubah naskah saya berikut menjadi storyboard dan prompt video dengan skill ini. Pertahankan jalan cerita dan nama tokohnya. Durasi 90 detik, 9:16, gaya dunia blok 3D, subtitle putih dengan kata kunci kuning.

## 19. TUJUAN AKHIR

Hasilnya harus terasa seperti **episode cerita animasi sosial yang cepat, jelas, colorful, dan emosional**, bukan demo teknologi AI. Penonton harus dapat memahami premis tanpa suara, mengikuti konflik melalui gambar, mengenali HERO di setiap shot, dan mengingat satu gambar atau kalimat setelah video selesai.
