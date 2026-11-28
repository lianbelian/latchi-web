# LATCHI Web

Web room session untuk monitor dan berbagi layar lewat browser. Pivot dari LATCHI desktop karena masalah koneksi perangkat.

## Fitur yang ada

- Buat room (pemilik) dan dapat kode room + QR.
- Masuk room dengan kode atau scan QR (BarcodeDetector, jika didukung browser).
- Perangkat membagikan layar lewat browser (`getDisplayMedia`).
- Pemilik melihat tampilan layar perangkat di monitor.
- Pemilik bisa aktifkan/matikan status remote; perangkat melihat notifikasi jelas: **"HP Anda sedang di-remote dan dikontrol"**.
- Server WebSocket sederhana untuk signaling room.

## Batasan jujur

- Ini **bukan** remote kontrol OS Android penuh dari web. Browser web tidak bisa menyuntik input/touch ke sistem Android tanpa agen/aplikasi di perangkat.
- Yang bekerja sekarang: room, QR/kode, join, notifikasi remote, berbagi layar/monitor.
- Scan QR otomatis butuh browser dengan `BarcodeDetector`; kalau tidak ada, gunakan input kode.
- QR image dibuat lewat layanan QR publik; untuk produksi/offline, ganti dengan generator lokal.

## Jalankan lokal

```bash
cd D:/Download/LATCHI/lattis-web
npm install
npm start
```

Buka `http://localhost:3000` untuk akses di komputer yang sama.

## Akses dari HP, laptop, dan PC lain

Server lokal (`localhost`) tidak bisa dibuka dari perangkat lain. Untuk mencoba dari mana saja tanpa akun/kartu kredit, jalankan tunnel HTTPS publik:

```powershell
.\start-public.ps1
```

Script itu menyalakan server Node dan Cloudflare Tunnel, lalu mencetak URL `https://<nama>.trycloudflare.com`. Bagikan URL tersebut ke HP/laptop/PC lain. QR yang dibuat di dalam aplikasi otomatis memakai URL publik itu, bukan `localhost`.

URL publik aktif saat tunnel berjalan: `https://everyday-also-san-joyce.trycloudflare.com`

Tunnel quick bawaan Cloudflare bersifat sementara: alamat berubah setiap dijalankan ulang dan berhenti saat script/proses dimatikan. Untuk alamat permanen, pakai Render seperti di bagian berikut.

## Test

```bash
npm test
```

## Deploy gratis (tanpa kartu kredit)

Aplikasi ini **butuh server Node untuk WebSocket**, jadi GitHub Pages saja tidak cukup untuk room realtime.

### Render (paling cocok, gratis tanpa kartu kredit)

1. Push repo ini ke GitHub (sudah ada di `https://github.com/lianbelian/lattis-web`).
2. Buka https://dashboard.render.com → **New → Web Service** → pilih repo `lattis-web`.
3. Render akan membaca `render.yaml` yang sudah disediakan: plan `free`, build `npm install`, start `npm start`, Node 20.
4. Deploy. URL publik akan diberikan Render; gunakan URL itu sebagai alamat room/QR.

Fakta penting dari dokumentasi Render (https://render.com/docs/free), dicek 2026-11-28:
- Free web service benar-benar gratis dan tidak meminta kartu kredit untuk mulai.
- Service **spin down setelah 15 menit tanpa trafik**; bangun lagi dan memakan waktu sekitar 1 menit saat ada request atau koneksi WebSocket baru. Koneksi yang sedang aktif ikut terputus saat spin down.
- Filesystem bersifat sementara. Room disimpan di memori proses, jadi room hilang saat restart/redeploy. Untuk demo ini masih sesuai karena room memang sesi sementara.
- Kuota: 750 free instance hours/bulan; jika habis, service gratis ditangguhkan sampai bulan berikutnya. Jika bandwidth included habis dan tidak ada kartu kredit, service juga ditangguhkan.
- Render menyarankan free instance untuk testing/hobi, bukan produksi.

### Opsi lain

- **GitHub Pages / Netlify Drop / Cloudflare Pages**: gratis, tanpa CC, tapi hanya frontend statis — room realtime tidak berfungsi tanpa server WebSocket.
- **VPS atau server sendiri**: paling stabil untuk room realtime, tetapi berbayar.

Kesimpulan: untuk mencoba tanpa kartu kredit, pakai Render dengan `render.yaml` ini dan terima batasan spin-down. Untuk penggunaan terus-menerus, pindah ke plan berbayar atau server sendiri.

## Repo

Source ada di https://github.com/lianbelian/lattis-web (branch `main`).

Roadmap yang belum selesai: autentikasi room, jembatan agen/ADB untuk kontrol OS Android, dan aktivasi service Render (file `render.yaml` sudah disiapkan; deploy akhir butuh akun Render).