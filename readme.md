Tentu, ini adalah draf `README.md` yang disusun secara profesional dan komprehensif. Draf ini menonjolkan fitur-fitur yang sudah kita bangun, gaya desain **Riddle UI** yang unik, dan arsitektur *coding* murni `if-else` tanpa *loop* yang menjadi nilai jual teknis (*technical highlight*) luar biasa untuk portofolio Anda.

Anda bisa langsung menyalin kode di bawah ini dan menyimpannya sebagai `README.md` di repositori GitHub Anda:

---

```markdown
# 🛒 Toko Titik - Katalog & Pemesanan Sembako Digital

Toko Titik adalah website toko sembako dan kebutuhan rumah tangga yang dirancang untuk memudahkan pelanggan mencari produk dan melakukan pemesanan secara online. Website ini difungsikan sebagai katalog interaktif dan sistem pemesanan digital yang mengarahkan proses *checkout* secara otomatis ke WhatsApp pengelola toko, tanpa memerlukan sistem *login* atau *payment gateway* yang rumit bagi pelanggan.

Proyek ini dibangun dengan fokus pada kecepatan, desain antarmuka yang berani, dan arsitektur logika yang sangat unik.

## ✨ Fitur Utama

### 🛍️ Sisi Pelanggan (Customer Facing)
* **Pemesanan Tanpa Login:** Pelanggan dapat langsung memilih barang, mengatur jumlah, dan melakukan *checkout*.
* **Keranjang Pintar (LocalStorage):** Keranjang belanja tetap tersimpan meski halaman di-*refresh*, dan akan otomatis dikosongkan setelah pesanan berhasil di-*checkout*.
* **Integrasi WhatsApp Dinamis:** Ringkasan pesanan diformat dengan sangat rapi (menggunakan Markdown WA dan emoji) dan langsung diarahkan ke nomor WhatsApp toko.
* **Filter Real-time & Pencarian:** Pencarian produk dan penyaringan kategori yang berjalan seketika (*real-time*).
* **Riddle UI & Dialog Kustom:** Menggunakan desain bergaya *Neo-Brutalism* dengan kotak dialog (*pop-up*) kustom yang interaktif, menggantikan *alert* bawaan *browser*.

### 🔒 Sisi Pengelola (Admin Panel)
* **Supabase Authentication:** Keamanan akses panel admin terenkripsi.
* **Manajemen Produk & Kategori (CRUD):** Tambah, edit, hapus produk dan kategori secara dinamis.
* **Supabase Storage:** Fitur unggah (*upload*) foto produk langsung dari *dashboard* admin.
* **Manajemen Pesanan & Stok Otomatis:** 
  * Stok produk otomatis terpotong saat pesanan baru masuk untuk mencegah *overselling*.
  * Fitur *restock* otomatis jika pesanan dibatalkan (Cancel).
  * Tombol *Bulk Actions* (Sapu Jagat) untuk mengubah status banyak pesanan sekaligus.
* **Dasbor Analitik (Recharts):** Visualisasi data pendapatan harian dan distribusi kategori produk dalam bentuk grafik bergaya *Bento Box*.
* **Pengaturan Toko Dinamis:** Admin dapat mengubah nomor WhatsApp, Teks Marquee (teks berjalan), alamat toko, dan jam operasional kapan saja.

## 🎨 Desain UI/UX (Riddle UI / Neo-Brutalism)
Antarmuka website ini mengusung tema **Riddle UI (Neo-Brutalism)**. Desain ini ditandai dengan:
* Garis tepi (*border*) hitam yang tebal.
* Bayangan jatuh (*hard drop shadows*) yang solid.
* Transisi mikro (*press down effect*) saat tombol diklik.
* Palet warna kontras yang berani (vibrant) berpadu dengan latar belakang yang tegas (*stark background*).

## 🧠 Arsitektur Teknis: Zero-Loop / Pure If-Else Constraint
Salah satu keunikan utama secara rekayasa perangkat lunak dalam proyek ini adalah penerapan **Strict If-Else Architecture**. 
Seluruh logika bisnis, manipulasi *array*, agregasi data grafik, pencarian, dan sinkronisasi stok dibangun murni menggunakan percabangan `if-else` bersarang dan **fungsi rekursif (Recursive Functions)**. Proyek ini **100% bebas dari iterasi loop tradisional** seperti `for`, `while`, `forEach`, `reduce`, atau logika *native filter*. Konsep ini memastikan pemrosesan status *state* yang unik, fungsional, dan sangat disiplin.

## 🛠️ Teknologi yang Digunakan
* **Frontend:** React, Vite
* **Styling:** Tailwind CSS, Lucide React (Icons)
* **Backend & Database:** Supabase (Database PostgreSQL, Authentication, Storage)
* **Data Visualization:** Recharts

## 👨‍💻 Pengembang

Proyek ini dikembangkan oleh **Ahmad Alwi Tio Wicaksono (Alwi)**, seorang mahasiswa S1 program studi Pendidikan Teknologi Informasi di Universitas Negeri Surabaya.