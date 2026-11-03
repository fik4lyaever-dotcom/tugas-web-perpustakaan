# RUANG BACA — Website Perpustakaan Digital & Fisik

> Dunia Menyimpan Lebih Banyak Rahasia. · Your World of Knowledge.
> Dibuat oleh Andi Mulia (Teknik Informatika, Universitas Nahdlatul Ulama Sulawesi Tenggara) — proyek tugas perkuliahan.

## 1. Cara Menjalankan
1. Buka folder proyek di **Visual Studio Code**.
2. Jalankan ekstensi **Live Server** → klik "Go Live", atau klik kanan `index.html` → *Open with Live Server*.
3. Website berjalan penuh di browser tanpa server backend.

## 2. Struktur Folder
- `index.html`, `katalog.html`, `detail-buku.html`, `baca-buku.html`, `buku-fisik.html`, `about.html`, `login.html`, `register.html`, `profil.html`, `aturan.html`
- `admin/` — login, dashboard, kelola buku/pengguna/komentar, peminjaman
- `css/`, `js/` (core.js → data.js → app.js → halaman.js), `assets/`, `ebooks/`

## 3. Akun Demo
- **Admin**: username `admin`, kata sandi `admin123` → `admin/login.html`
- **Pengguna**: daftar sendiri via `register.html` (1 nomor HP = 1 akun)

## 4. Petunjuk Menguji Fitur
- **Baca digital**: Katalog → Detail → Mulai Membaca. Navigasi halaman, progress bar, progres tersimpan otomatis; pembaca selesai hanya dihitung **sekali per akun** saat halaman terakhir tercapai.
- **Suka / favorit / komentar (tambah-edit-hapus sendiri)**: wajib login.
- **Buku fisik**: Ajukan via website (pending → admin setujui/tolak ber-alasan di `admin/peminjaman.html`) atau via WhatsApp (nama, HP, judul, ID terisi otomatis ke wa.me/6282189772017 — mengirim pesan **belum** berarti disetujui; stok tidak berkurang otomatis).
- **Aturan pinjam**: pinjaman aktif atau denda belum lunas → tidak bisa meminjam lagi, tetapi boleh mengantre. Durasi 7 hari, denda telat Rp2.000/hari, rusak/hilang Rp50.000.
- **Tema**: tombol 🌙/☀️ tersimpan di localStorage. Dark & light mode tersedia.

## 5. Keterbatasan localStorage
- Data hanya tersimpan di **browser & perangkat yang sama**; membersihkan data situs akan menghapus semuanya.
- Hash kata sandi adalah simulasi — **bukan** keamanan setara server. Jangan pakai kata sandi akun sungguhan.
- Autentikasi, izin admin, dan validasi bersifat sisi-klien; versi publik membutuhkan backend + HTTPS.

## 6. Sumber & Catatan
Isi buku digital, sampul (gradien CSS), dan fakta adalah materi orisinal karya proyek ini. ChatGPT & Gemini digunakan sebagai teman diskusi konsep selama pengembangan.
