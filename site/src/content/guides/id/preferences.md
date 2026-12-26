---
title: "Preferensi"
description: "Dialog Preferensi dan pengaturan di halaman Tampilan, Warna, Sentuh, Pena & Mouse, dan Tentang."
related: ["input/pen", "input/pen-pressure", "input/keyboard", "customize/zen", "color-management/color-spaces"]
---

Anda dapat mengubah pengaturan untuk seluruh aplikasi di dialog **Preferensi**. Setiap
perubahan langsung diterapkan dan disimpan.

![Dialog Preferensi pada halaman Tampilan.](shot:preferences/appearance)

## Membuka Preferensi

Lakukan salah satu langkah berikut:

- Pilih **Edit > Preferensi**. Di macOS, pilih **Settings…** di menu aplikasi.
- Tekan **Ctrl+,**.
- Di Lukis dan Foto, pilih tombol roda gigi di ujung kanan bilah judul.
- Ketik "Preferensi" di [pencarian perintah](/id/docs/start/command-search/).

Preferensi terbuka pada **Tampilan**. Pilih **Edit > Pintasan Papan Ketik** untuk pintasan keyboard, atau **Tentang {appName}** dari menu aplikasi untuk Tentang.

Selama Preferensi terbuka, pintasan kanvas, tombol pena, dan ketukan jari tidak
melakukan apa pun.

## Mencari preferensi

Pilih **Cari preferensi** di bagian atas bilah samping, atau mulai mengetik di mana pun
di luar kolom teks.

Pencarian juga menemukan pintasan papan ketik, tombol pena, dan ketukan jari. Memilih
pintasan akan membuka editor pintasannya. Dalam bahasa lain, pencarian juga mencocokkan
nama dalam bahasa Inggris.

![Hasil pencarian "cursor" di bilah samping Preferensi.](shot:preferences/search)

## Mengatur ulang pengaturan

Di web dan di aplikasi Linux, klik kanan pengaturan, atau tahan dengan jari atau pena,
lalu pilih **Atur Ulang ke Bawaan**. Item menu ini menampilkan nilai bawaannya. Item ini
tidak tersedia selama pengaturan masih bernilai bawaan.

Mengosongkan kolom angka atau kolom warna hex juga memulihkan nilai bawaan.

![Menu Atur Ulang ke Bawaan pada pengaturan Warna dasar tema gelap.](shot:preferences/reset-menu)

## Tampilan

Warna dasar dan warna aksen hanya mengubah antarmuka, tidak pernah mengubah gambar.

### Bahasa

Mengatur bahasa antarmuka. **Gunakan bahasa sistem** adalah bawaannya, dan setiap
bahasa dicantumkan dengan namanya sendiri.

### Tema warna

Pilih **Sistem** (bawaan), **Terang**, atau **Gelap**. Perintah **Mode Gelap** di
pencarian perintah beralih antara **Terang** dan **Gelap**.

### Transparansi panel

Mengatur seberapa banyak karya yang diburamkan terlihat menembus panel dan bilah:
**Nonaktif**, **Rendah** (bawaan), **Sedang**, atau **Tinggi**. Lihat
[Panel dan kolom](/id/docs/customize/panels/).

### Warna dasar tema gelap

Mengatur warna abu-abu antarmuka pada tema gelap. Pilih contoh warna, atau **Khusus**
untuk mengetik warna hex enam digit.

### Warna dasar tema terang

Mengatur warna abu-abu antarmuka pada tema terang, dengan pilihan yang sama.

### Warna aksen

**Sistem** memakai warna aksen sistem operasi. Pilihan ini adalah bawaan di Linux,
Windows, macOS, dan Android, dan tidak tersedia di web atau iPad. Pilihan lainnya adalah
**Biru** (bawaan di web dan iPad), **Hijau kebiruan**, **Hijau**, **Kuning**,
**Jingga**, **Merah**, **Merah muda**, **Ungu**, **Abu-abu batu**, dan **Khusus**.

### Tampilkan Capy dalam mode Zen

Mempertahankan tombol Capy di layar dalam [Mode Zen](/id/docs/customize/zen/). Aktif
secara bawaan.

### Ikon tombol

Mengatur gambar tombol Capy: **Menengadah** (bawaan), **Menghadap depan**, **Mandi**,
atau **Tidur**.

## Warna

Pengaturan **Membuka foto** berlaku untuk foto yang Anda buka.

![Pengaturan Membuka foto di halaman Warna pada Preferensi.](shot:preferences/color)

### Presisi pengeditan

**Kedalaman sumber** (bawaan) mempertahankan kedalaman bit foto itu sendiri. **16-bit**
membuka foto 8-bit sebagai 16-bit, dan foto pecahan mengambang tetap pecahan mengambang.

### Foto tanpa profil

Mengatur cara foto tanpa profil warna dibuka. Foto yang memiliki profil mempertahankan profilnya.

- **Anggap profil bawaan** (bawaan) memakai sRGB untuk foto RGB dan skala abu-abu, serta US Web Coated CMYK untuk foto CMYK.
- **Tanyakan** membuka dialog **Pilih interpretasi gambar**.

### Kelola Profil…

Membuka pustaka profil warna. Lihat
[Ruang warna, kedalaman bit, dan pembauran](/id/docs/color-management/color-spaces/).

### Gunakan Lewat Langsung untuk grup baru

Mengatur grup baru ke [Lewat Langsung](/id/docs/layers/blend-modes/). Nonaktif secara
bawaan. Grup yang sudah ada tidak berubah.

## Sentuh

**Seret satu jari** dan ketukan jari di bawah **Gestur sentuh** dijelaskan dalam [Gerakan sentuh](/id/docs/input/touch/). Aplikasi macOS tidak memiliki **Seret satu jari**.

### Putar dengan dua jari

Memungkinkan putaran dua jari memutar tampilan. Matikan untuk membatasi gerakan dua jari ke geser dan zum.

### Cubit cepat untuk menyesuaikan

Cubitan cepat ke dalam menampilkan seluruh gambar di tengah, tanpa rotasi atau pembalikan. Aktif secara bawaan.

### Renggangkan untuk memulihkan tampilan

Tepat setelah cubitan cepat untuk menyesuaikan, merenggangkan dua jari dengan cepat mengembalikan tampilan sebelumnya. Aktif secara bawaan.

## Pena & Mouse

Pengaturan pena pada halaman ini dijelaskan dalam [Pena](/id/docs/input/pen/) dan [Kemiringan pena](/id/docs/input/pen-tilt/).

### Roda mouse

Pilih apakah roda mouse tanpa tombol pengubah menggeser atau menzum kanvas. Menahan **Ctrl** menggunakan tindakan lainnya.

### Kecepatan geser saat menggulir

Mengatur skala seberapa jauh roda tetikus, trackpad, dan stik kiri pengontrol game
menggulir kanvas, dari 0.25 × hingga 4.00 × (bawaan 1.00 ×).

### Kecepatan zum saat menggulir

Mengatur skala zum dengan **Ctrl** dan roda tetikus, atau dengan stik kanan pengontrol
game, dari 0.25 × hingga 4.00 × (bawaan 1.00 ×).

## Pintasan Papan Ketik

Pemetaan tombol, tombol pengubah, dan pintasan di halaman ini dijelaskan di
[Pintasan papan ketik](/id/docs/input/keyboard/).

## Tentang

Halaman **Tentang** mencantumkan baris **Versi**, **Lisensi aplikasi**,
**Perenderan kanvas**, **Situs web**, **Kode sumber**, dan **Dipersembahkan untuk**.

## Tempat preferensi disimpan

Setiap perangkat menyimpan preferensinya sendiri. Di aplikasi web, preferensi milik
peramban dan dipakai bersama oleh semua tabnya. Untuk memindahkan tombol pintasan,
tombol pengubah, tombol pena, dan ketukan jari ke perangkat lain, ekspor pemetaan tombol
dari halaman [Pintasan Papan Ketik](/id/docs/input/keyboard/).
