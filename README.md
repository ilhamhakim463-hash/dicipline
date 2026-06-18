# FORGE — Disiplin Harian (versi Pro)

Tracker disiplin harian kelas premium: checklist rutinitas & latihan, **dark/light mode**,
animasi halus, **galeri foto progres** (per tanggal, before/after, timeline), **streak**,
**riwayat 30 hari**, dan tombol **video tutorial** tiap gerakan.

Semua berjalan **offline** di browser. Data & foto tersimpan **privat di perangkat**
(tidak diunggah ke mana pun).

---

## Cara menjalankan

Buka `index.html` di browser.

> Untuk fitur penuh (foto & kamera bekerja paling mulus), jalankan lewat server kecil:
> ```
> python -m http.server 8000
> ```
> lalu buka http://localhost:8000

---

## Struktur

```
disiplin-pro/
├── index.html         ← halaman utama
├── css/
│   ├── styles.css     ← CSS final (Tailwind ter-compile + tema + animasi)
│   └── source.css     ← sumber CSS
├── js/
│   ├── data.js        ← SEMUA JADWAL & VIDEO (edit di sini)
│   ├── db.js          ← penyimpanan foto (IndexedDB)
│   └── app.js         ← logika aplikasi
└── assets/
    ├── videos/        ← (opsional) taruh file .mp4 tutorial di sini
    └── icons/
```

---

## Fitur

**Tema gelap / terang** — tombol switch di kanan atas. Pilihanmu diingat.

**Tab Hari Ini** — checklist rutinitas pagi, makan, tidur (tiap hari) + latihan
(terjadwal sesuai hari). Ring persentase, streak api, dan **confetti** saat 100%.

**Tab Progres (Foto):**
- *Tambah Foto* → pilih sumber: **Kamera**, **Galeri/Gambar**, atau **File/format lain**.
- **Sebelum vs Sesudah** — geser garis emas untuk membandingkan foto terlama vs terbaru.
- **Timeline Transformasi** — slider untuk memutar foto dari hari ke hari.
- **Grid Hari ke Hari** — semua foto per tanggal; ketuk untuk lihat besar, beri catatan, atau hapus.

**Tab Riwayat** — statistik streak, hari penuh, rata-rata; heatmap 30 hari; catatan harian.

---

## Mengisi video tutorial

Di `js/data.js`, tiap gerakan:
```js
{ t:'Cobra Stretch — 3×20 dtk', search:'cobra stretch tutorial', videoUrl:'' }
```
- `videoUrl` kosong → tombol **"Cari"** (buka YouTube).
- `videoUrl` diisi → tombol **"Tutorial"**, video tampil di dalam app. Isi dengan:
  - link embed YouTube: `https://www.youtube.com/embed/KODE`
  - atau file lokal: `assets/videos/cobra.mp4`

---

## Catatan penyimpanan foto

Foto disimpan di **IndexedDB browser** (besar & banyak, tetap offline). Artinya foto
hanya ada di perangkat & browser tempat kamu menambahkannya. Kalau suatu saat ingin
foto bisa diakses lintas perangkat, perlu disambungkan ke backend / cloud — strukturnya
sudah rapi di `js/db.js` sehingga mudah dialihkan.

---

## Compile ulang CSS (opsional)

```
npm install -D tailwindcss@3.4.16
npx tailwindcss -i css/source.css -o css/styles.css --minify
```

---

## ✨ Fitur baru (versi jangka panjang)

**Berat & Ukuran (tab "Berat")** — catat berat badan tiap hari, hitung BMI otomatis
(isi tinggi sekali), lihat grafik perkembangan dan total perubahan dari awal.

**Tren Konsistensi (tab "Riwayat")** — grafik garis persentase harianmu 30 hari terakhir.
Kelihatan kurva naik/turun disiplinmu, bukan cuma kotak heatmap.

**Cadangkan Data / Backup (tab "Riwayat")**
- **Ekspor** → unduh satu file `.json` berisi SEMUA data: centang, riwayat, streak,
  berat, dan foto.
- **Impor / Pulihkan** → pilih file `.json` itu untuk mengembalikan semuanya
  (mis. setelah ganti HP atau bersihkan browser).
- **Penting:** lakukan ekspor berkala. Ini satu-satunya cara data aman jangka panjang.

**PWA — bisa di-install seperti aplikasi**
- Buka lewat HTTPS atau localhost, lalu di browser pilih **"Add to Home Screen" / "Install"**.
- Setelah terpasang, FORGE buka tanpa address bar, jalan **offline penuh**, dan punya ikon
  sendiri di home screen — terasa seperti aplikasi native.
- File pendukung: `manifest.webmanifest`, `sw.js`, dan ikon di `assets/icons/`.

> Catatan PWA: agar service worker & install aktif, aplikasi harus dibuka via
> `http://localhost` (mis. `python -m http.server 8000`) atau hosting HTTPS — bukan
> dengan klik dua kali `index.html` (protokol file:// tidak mengizinkan service worker).

---

## Responsif

Sudah dioptimalkan untuk semua media: HP kecil (≤360px) sampai monitor lebar (≥1280px).
Judul & elemen memakai `clamp()` agar skala mulus, grid foto auto-menambah kolom di layar
besar, target sentuh diperbesar di perangkat layar sentuh, dan ada penyesuaian khusus untuk
mode landscape HP.
