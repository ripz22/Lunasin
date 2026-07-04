# Lunasin — Bayar Tagihan & Isi Pulsa

Aplikasi web **frontend-only** (tanpa backend/API nyata) untuk simulasi pembayaran tagihan rutin
(listrik, air, internet, seminar), cicilan biaya kuliah/SPP, serta isi pulsa & paket data.
Dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)**.

> Fokus pengerjaan: **tampilan Desktop** (menyesuaikan ketentuan tugas untuk NIM ganjil).
> Tampilan tetap responsif penuh hingga ukuran mobile (bottom tab navigation).

---

## 🚀 Cara Menjalankan

Tidak perlu instalasi apa pun.

1. Ekstrak/download folder project ini.
2. Buka file **`index.html`** langsung di browser (Chrome/Edge/Firefox terbaru), **atau**
3. Untuk pengalaman terbaik (menghindari batasan CORS pada beberapa browser), jalankan local
   server sederhana dari dalam folder project, lalu buka `http://localhost:8000`:

   ```bash
   # Python 3
   python -m http.server 8000

   # atau Node.js (http-server)
   npx http-server -p 8000
   ```

Semua data bersifat **simulasi/dummy** dan tersimpan di `localStorage` browser masing-masing
pengguna — tidak ada koneksi ke server atau database sungguhan, dan tidak ada uang nyata yang
diproses.

---

## 🧩 Struktur Folder

```
lunasin/
├── index.html          # Struktur halaman (SPA shell: sidebar, topbar, view container)
├── css/
│   └── style.css        # Seluruh styling, tema terang/gelap, responsif
├── js/
│   ├── data.js           # Data dummy: tagihan PLN/PDAM/Internet/Seminar, SPP, provider HP
│   ├── utils.js           # Helper: format Rupiah, toast, modal, localStorage, loading state
│   ├── render.js           # Kumpulan fungsi generator HTML tiap halaman/komponen
│   └── app.js               # Router hash-based, state, validasi, alur pembayaran
└── README.md
```

---

## ✅ Daftar Fitur yang Diimplementasikan

### Navigasi (SPA style, hash-router)
- Beranda, Bayar Tagihan, Biaya Kuliah, Isi Pulsa, Riwayat Transaksi, Profil, Bantuan/FAQ
- Sidebar tetap (desktop) dan bottom tab bar (mobile) dengan indikator halaman aktif

### 1. Dashboard / Beranda
- Ringkasan saldo simulasi dengan indikator lingkar (progress ring) persentase pengeluaran bulanan
- Banner promo
- Quick access ke 4 kategori layanan utama
- Daftar transaksi terbaru & ringkasan pengeluaran per kategori (bar chart sederhana)

### 2. Bayar Tagihan (Listrik / PDAM / Internet / Seminar)
- Tab kategori dengan validasi format berbeda per kategori (regex + panjang karakter)
- Cek tagihan dengan skeleton loading state, lalu menampilkan kartu hasil tagihan lengkap
  (nama, alamat/detail, periode, denda jika ada, jatuh tempo, total tagihan)
- Deteksi **tagihan yang sudah lunas** (edge case) — tombol bayar disembunyikan dan status berubah
- 3 metode pembayaran wajib:
  - **Virtual Account**: pilih bank (BCA/BNI/Mandiri/BRI), nomor VA digenerate otomatis
  - **QRIS**: QR code asli digenerate via `qrcode.js`, dilengkapi countdown timer 5 menit
  - **Bayar di Teller**: kode bayar + daftar lokasi (Alfamart, Indomaret, Kantor Pos, dst.)
- Loading state saat proses bayar, lalu modal struk pembayaran

### 3. Biaya Kuliah / SPP
- Input & validasi NIM (9–12 digit)
- Menampilkan detail mahasiswa + tabel cicilan semester (6–8 item per NIM, kode tagihan unik)
- Checkbox multi-select cicilan, total otomatis terhitung, tombol "pilih semua"
- Item yang sudah lunas otomatis tersamarkan dan tidak bisa dipilih ulang
- Alur bayar sama seperti tagihan umum (3 metode pembayaran)

### 4. Isi Pulsa & Paket Data
- Grid 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis)
- **Deteksi provider otomatis** dari prefix nomor HP yang diketik
- Validasi nomor HP (10–13 digit, harus diawali `08`)
- Pilihan nominal pulsa cepat atau nominal custom, serta daftar paket data populer
- Preview transaksi sebelum lanjut ke pembayaran

### 5. Riwayat Transaksi
- Tabel riwayat lengkap tersimpan di `localStorage`
- Filter berdasarkan kategori dan metode pembayaran
- Lihat ulang struk transaksi lama
- Hapus riwayat (dengan modal konfirmasi)

### Fitur Pendukung
- **Validasi form** real-time & saat submit dengan pesan error kontekstual
- **Toast notification** (sukses/error/info/warning)
- **Modal/popup** untuk konfirmasi, metode bayar, dan struk
- **Loading state**: skeleton screen saat cek tagihan, overlay spinner saat proses bayar
- **Struk pembayaran** bisa **dicetak** (`window.print()`) atau **diunduh sebagai PDF** (`jsPDF`)
- **Dark/Light mode** toggle (tersimpan di localStorage)
- Halaman **Profil** (fake login/identitas) dan **FAQ** (accordion)
- Aksesibilitas dasar: label terhubung ke input, `aria-live` pada toast, `role="dialog"` pada
  modal, navigasi dapat diakses via keyboard, fokus terlihat jelas (`:focus-visible`)

### Edge Case yang Ditangani
- NIM tidak terdaftar → pesan error pada field
- Membayar tagihan yang sudah lunas → status berubah, tombol bayar disembunyikan
- Nomor HP tidak valid / provider tidak terdeteksi → validasi & toast error
- Tidak memilih metode pembayaran → tombol "Bayar Sekarang" baru muncul setelah metode dipilih
- Konfirmasi sebelum menghapus riwayat transaksi

---

## 🎨 Identitas Desain

- **Nama**: Lunasin (dari bahasa gaul Indonesia: "melunasi/menyelesaikan")
- **Warna**: teal-hijau tua (`#0F5C4C`) sebagai warna kepercayaan finansial, aksen mint
  (`#2ECC91`), latar netral hangat
- **Tipografi**: Fraunces (display/serif berkarakter untuk judul & angka besar), Plus Jakarta
  Sans (UI), IBM Plex Mono (kode VA, nominal, kode transaksi)
- **Elemen khas**: struk pembayaran bergaya kertas thermal (tepi bergerigi) dan "saldo ring"
  (progress ring melingkar) di dashboard

## 🛠️ Teknologi & Library (via CDN)
- Font Awesome 6 (ikon)
- Google Fonts (Fraunces, Plus Jakarta Sans, IBM Plex Mono)
- qrcode.js (generate QR code QRIS asli)
- jsPDF (export struk ke PDF)

## 📸 Screenshot
> Tambahkan screenshot tampilan Desktop dan Mobile di sini setelah menjalankan aplikasi
> (Desktop: buka `index.html` di lebar layar penuh. Mobile: gunakan Chrome DevTools →
> Responsive Mode, atau buka dari HP).

## 🎥 Video Demo
> Tautkan di sini link YouTube video tutorial penggunaan aplikasi (maks. 5 menit).

## 🔗 Live Demo
> Tautkan di sini link deploy (GitHub Pages / Netlify) jika sudah di-deploy.

---

## Catatan
Aplikasi ini sepenuhnya berjalan di sisi klien. Semua transaksi adalah simulasi untuk keperluan
pembelajaran frontend development — tidak ada uang sungguhan yang diproses, dan tidak ada
data yang dikirim ke server manapun.
