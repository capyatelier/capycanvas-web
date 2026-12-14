---
title: "Membuka dan menyimpan"
description: "Membuka gambar dan foto, menyimpan berkas .capy, dan bekerja dengan beberapa gambar yang terbuka."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

Perintah di halaman ini ada di menu **Berkas**. Di Sketsa, buka menu ini dari
**Menu Utama** di bilah judul.

## Membuka gambar atau foto

Anda dapat membuka gambar `.capy` serta foto berformat OpenEXR, TIFF, PNG, WebP, BMP,
JPEG, GIF, HEIF, dan AVIF. Setiap berkas terbuka di tabnya sendiri.

Berkas Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`), dan Procreate (`.procreate`) dibuka sebagai gambar berlapis.

Lakukan salah satu langkah berikut:

- Pilih **Berkas > Buka…**. Anda dapat memilih beberapa berkas sekaligus, kecuali di Linux.
- Tekan **Ctrl+O**.
- Di Lukis dan Foto, pilih **Buka…** di bilah alat Perintah.
- Di editor web atau di Linux, seret berkas ke nama gambar atau ke tab di bilah judul.
- Jika Anda memasang editor web sebagai aplikasi, buka file yang didukung dengan {appName} dari sistem Anda.

## Setelah membuka berkas dari aplikasi lain

Jika ada yang berubah atau dilewati saat membuka satu berkas berlapis, laporan impor muncul secara otomatis. Pilih **Berkas > Laporan Impor…** untuk melihatnya lagi.

Jika laporan menampilkan gambar tersimpan, pilih **Bandingkan** untuk melihatnya di atas gambar kerja. **Gunakan Gambar Rata** mengganti lapisan hasil impor dengan gambar tersimpan. Anda bisa mengurungkan penggantian ini dalam satu langkah.

Lihat [lapisan dan efek yang berubah saat diimpor](/id/known-gaps/).

## Foto

Foto terbuka sebagai gambar baru dengan lapisan lukis yang dinamai sesuai file. Gambar mempertahankan ukuran asli foto, profil warna, dan, secara default, kedalaman bit.

- GIF atau WebP animasi hanya membuka bingkai pertamanya.
- Foto dapat berukuran hingga 32768 piksel di setiap sisi.
- Foto CMYK hanya dapat dibuka jika memiliki profil warna tertanam.
- Foto HEIF dan AVIF HDR tidak dapat dibuka.

Jika **RGB dan skala abu-abu tanpa profil** disetel ke **Tanyakan** di
[Preferensi](/id/docs/preferences/), foto tanpa profil warna membuka dialog
**Pilih interpretasi gambar**.

## Mengimpor gambar sebagai lapisan

Anda dapat menambahkan gambar ke gambar saat ini sebagai lapisan baru.

Lakukan salah satu langkah berikut:

- Pilih **Berkas > Impor Gambar sebagai Lapisan…**.
- Tekan **Ctrl+Shift+O**.
- Seret gambar ke kanvas, atau ke salah satu baris panel **Lapisan**.

Setiap gambar menjadi [lapisan Objek](/id/docs/layers/types/) bernama sesuai file, di atas lapisan terpilih, dengan [handel transformasi](/id/docs/transform/move-transform/) untuk menempatkannya. Gambar yang lebih besar dari kanvas diperkecil agar muat.

Anda tidak dapat mengimpor berkas `.capy`. Di editor web, ukuran gambar maksimal 512 MiB.

## Menyimpan

Lakukan salah satu langkah berikut:

- Pilih **Berkas > Simpan**.
- Tekan **Ctrl+S**.
- Di Lukis dan Foto, pilih **Simpan** di bilah alat Perintah.

### Menyimpan ke Gambar

**Simpan** menyimpan gambar berikut di **Gambar**.

- Gambar baru.
- Foto dan berkas lain yang dimasukkan lewat **Impor** di **Gambar**.
- Berkas Photoshop, Clip Studio, dan Procreate yang dibuka lewat **Berkas > Buka…**.
- Berkas `.capy` dan foto yang dibuka lewat **Berkas > Buka…** di peramban tanpa pemilih berkas untuk menyimpan, seperti Firefox atau Safari.

Di editor web, gambar dalam **Gambar** secara bawaan disimpan di peramban.

Pilih **Berkas > Simpan Salinan…** untuk membuat berkas `.capy` terpisah. Penyimpanan
berikutnya tetap masuk ke **Gambar**. Di Firefox dan Safari, salinannya diunduh.

### Menyimpan berkas yang dibuka dari disk

Langkah ini berlaku di aplikasi desktop dan seluler, serta di peramban yang menyediakan pemilih berkas untuk menyimpan, seperti Chrome dan Edge di komputer.

- Jika Anda membuka berkas `.capy`, **Simpan** memperbarui berkas tersebut. Chrome dan Edge dapat meminta izin saat Anda pertama kali menyimpan.
- Untuk foto yang dibuka dengan **Berkas > Buka…**, **Simpan** pertama kali meminta folder dan nama
  untuk berkas `.capy` baru. Penyimpanan berikutnya memperbarui berkas `.capy` itu. Berkas foto asli
  tetap utuh.

Pilih **Berkas > Simpan Sebagai…** untuk menyimpan ke berkas `.capy` lain. Jika Anda
menyimpan lewat pemilih berkas, **Simpan** selanjutnya memperbarui berkas baru.

![Menu Berkas.](shot:files/file-menu)

**Simpan** tidak tersedia selama pemangkasan atau transformasi sedang terbuka.

## Isi berkas .capy

File `.capy` menyimpan setiap lapisan dengan mask dan pengaturannya, gambar sumber Objek yang disematkan dan tekstur Kertas impor, filter, seleksi dan panduan tersimpan, ruang warna, kedalaman bit dan pencampuran, serta data EXIF, XMP, dan IPTC foto. File ini tidak menyimpan riwayat urung, tampilan, atau seleksi aktif.

## Gambar hanya-lihat

File `.capy` yang tidak dapat disunting {appName}, termasuk file berformat lebih baru yang tidak didukung atau file rusak, terbuka dalam dialog, bukan tab.

Pilih **Copy Original File…** untuk menyimpan berkas `.capy` asli atau
**Export Preview Image…** untuk menyimpan pratinjaunya sebagai PNG. Di editor web,
masing-masing tombol memulai unduhan.

## Tab gambar

![Tiga tab gambar di bilah judul, salah satunya ditandai belum disimpan.](shot:files/drawing-tabs)

Bilah judul menampilkan tab untuk setiap gambar yang terbuka. Jika hanya satu gambar
yang terbuka, bilah judul menampilkan nama dan ukuran gambar itu.

Pilih tab untuk beralih ke gambarnya, atau gunakan tombol berikut:

| Untuk | Editor web | Linux |
| --- | --- | --- |
| Menampilkan gambar sebelumnya | **Alt+Page Up** | **Ctrl+Page Up** atau **Ctrl+Shift+Tab** |
| Menampilkan gambar berikutnya | **Alt+Page Down** | **Ctrl+Page Down** atau **Ctrl+Tab** |
| Membuka daftar Gambar | **Ctrl+Alt+D** | **Ctrl+Shift+A** |

Di editor web, seret tab ke samping untuk mengubah urutan tab.

Tanda ● sebelum nama menandai perubahan yang belum disimpan. Pada bilah judul yang
sempit, tab berubah menjadi satu tombol yang membuka daftar Gambar.

Setiap tab menyimpan riwayat urungkan, tampilan, dan seleksinya sendiri. Tab bukan
bagian dari ruang kerja.

## Gambar…

![Daftar Gambar dengan tiga gambar.](shot:files/drawings-list)

Anda dapat melihat semua gambar yang terbuka dalam satu daftar.

Lakukan salah satu langkah berikut:

- Pilih **Berkas > Gambar…** atau **Jendela > Gambar…**.
- Di editor web, klik kanan sebuah tab.

Pilih baris untuk beralih ke gambarnya, seret pegangan di sebelah kirinya untuk mengubah
urutan, atau pilih **×** untuk menutup gambar. Urutan tab memiliki **Urungkan urutan tab**
dan **Ulangi urutan tab** sendiri di bagian bawah daftar.

## Menutup gambar

Lakukan salah satu langkah berikut:

- Pilih **Berkas > Tutup**.
- Tekan **Ctrl+W**. Di editor web, tekan **Ctrl+Alt+W**.
- Pilih **×** di tab gambar.

Jika gambar memiliki perubahan yang belum disimpan, dialog bertanya "Simpan perubahan
pada “*nama*”?" dengan **Batal**, **Buang Perubahan**, dan **Simpan**.

Saat Anda menutup gambar terakhir, editor web membuka gambar kosong yang baru. Di Linux,
jendela tertutup.

## Membuka kembali setelah dimulai ulang

Semua gambar yang terbuka, baik sudah disimpan maupun belum, terbuka kembali saat Anda
memulai {appName} berikutnya, masing-masing dengan riwayat urungkan, tampilan, seleksi,
dan ekspor terakhirnya. Keluar dari {appName} tidak meminta Anda menyimpan.

Di editor web, menghapus data situs akan menghapus gambar yang belum disimpan.

Setelah {appName} tertutup secara tak terduga, gambar yang terbuka kembali menampilkan
"(dipulihkan)" setelah namanya sampai Anda menyimpannya.

## Jendela Baru

Di Windows, macOS, Linux, dan iPad, **Berkas > Jendela Baru** (**Ctrl+Shift+N**)
membuka jendela lain dengan gambarnya sendiri.
