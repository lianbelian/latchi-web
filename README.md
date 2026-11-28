# LATTI Web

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

Buka `http://localhost:3000`.

## Test

```bash
npm test
```

## Deploy gratis (tanpa kartu kredit, umum)

- **Frontend statis** bisa di GitHub Pages/Netlify Drop/Cloudflare Pages, tapi fitur room WebSocket butuh server Node.
- Untuk server WebSocket gratis, opsi yang biasa dicoba: Render free web service, Glitch, atau Railway trial/plan tertentu. Ketersediaan/kebijakan kartu kredit bisa berubah; cek syarat saat daftar.
- Paling pasti tanpa CC: jalankan lokal/VPS sendiri, atau pakai GitHub Pages hanya untuk demo statis (tanpa room realtime).

## Repo

Source ada di https://github.com/lianbelian/lattis-web (branch `main`).

Roadmap yang belum selesai: autentikasi room, jembatan agen/ADB untuk kontrol OS Android, dan deploy ke host Node gratis.