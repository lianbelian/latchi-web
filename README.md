# LATCHI Web

Web room session untuk monitor dan berbagi layar lewat browser. Aplikasi ini adalah kelanjutan dari LATCHI desktop karena masalah koneksi perangkat. Nama repo masih `lattis-web` (warisan), tetapi produk yang dijalankan adalah **LATCHI**.

## Link publik

- **Link pendek:** https://clck.ru/3XJPmz
- URL tunnel aktif: https://logos-sessions-hook-calgary.trycloudflare.com
- Cadangan ( redirect lain ): https://lh-static-website-interactive-web-ber58a9p2d.openbot.site

Link pendek mengarah ke tunnel aktif. Tunnel quick Cloudflare bersifat sementara: alamat berubah setiap `start-public.ps1` dijalankan ulang dan mati saat proses dimatikan. Setelah tunnel berganti, perbarui target redirect di link pendek.

## Fitur yang ada

- Buat room (pemilik) dan dapat kode room 6 karakter + QR.
- Masuk room dengan kode, link `?room=KODE`, atau scan QR.
- Scan QR memakai `BarcodeDetector` bila ada, dengan fallback lokal `jsQR` (`public/jsQR.js`). Manual input kode selalu tersedia.
- Perangkat bisa membagikan layar lewat `getDisplayMedia`.
- Jika browser tidak mendukung berbagi layar, perangkat tetap bisa mengirim gambar ke monitor lewat tombol **Kirim Gambar ke Monitor**.
- Pemilik melihat tampilan yang dibagikan di monitor.
- Pemilik bisa aktifkan/matikan status remote; perangkat melihat notifikasi jelas: **"HP Anda sedang di-remote dan dikontrol"**.
- Salin kode/link memakai Clipboard API dengan fallback `document.execCommand('copy')`.
- Server WebSocket sederhana untuk signaling room.

## Dukungan browser

Tidak ada keharusan Chrome/Edge versi terbaru. Frontend ditulis dengan gaya JavaScript ES5 dan memakai fallback untuk API yang tidak tersedia:

- Browser desktop/mobile modern (Chrome, Edge, Firefox, Safari, Samsung Internet, dll.) dapat memakai alur room penuh.
- Browser lama tetap bisa membuka halaman, membuat/masuk room, menyalin kode, dan melihat status. Fitur yang bergantung pada API khusus akan menampilkan pesan dan alternatif, bukan error.
- `getDisplayMedia`, kamera, `BarcodeDetector`, `navigator.clipboard`, dan `MutationObserver` dicek keberadaannya sebelum dipakai.

## Batasan jujur

- Ini **bukan** remote kontrol OS Android penuh dari web. Browser web tidak bisa menyuntik input/touch ke sistem Android tanpa agen/aplikasi di perangkat.
- Yang bekerja sekarang: room, QR/kode, join, notifikasi remote, berbagi layar/gambar ke monitor.
- Berbagi layar `getDisplayMedia` tidak tersedia di semua browser; gunakan tombol kirim gambar sebagai alternatif.
- Scan QR otomatis butuh kamera plus `BarcodeDetector` atau `jsQR`. Jika kamera dilarang atau tidak ada, ketik kode room.
- QR image dibuat lewat layanan QR publik; untuk produksi/offline, ganti dengan generator lokal.
- Room disimpan di memori proses. Restart/redeploy server menghilangkan room aktif.

## Jalankan lokal

```bash
cd D:/Download/LATCHI/lattis-web
npm install
npm start
```

Buka `http://localhost:3000` untuk akses di komputer yang sama.

## Akses dari HP, laptop, dan PC lain

`localhost` tidak bisa dibuka dari perangkat lain. Untuk mencoba dari mana saja tanpa akun/kartu kredit, jalankan tunnel HTTPS publik:

```powershell
.\start-public.ps1
```

Script itu menyalakan server Node dan Cloudflare Tunnel, lalu mencetak URL `https://<nama>.trycloudflare.com`. QR dan tautan room di dalam aplikasi otomatis memakai URL aktif yang sedang dipakai browser, bukan `localhost`.

## Test

```bash
npm test
```

Terakhir dijalankan: 7/7 lolos. Smoke test browser juga mencakup buat room, join via `?room=KODE`, deteksi QR fallback, dan notifikasi remote aktif.

## Deploy gratis (tanpa kartu kredit)

Aplikasi ini **butuh server Node untuk WebSocket**, jadi GitHub Pages saja tidak cukup untuk room realtime.

### Render (paling cocok, gratis tanpa kartu kredit)

1. Push repo ini ke GitHub (saat ini `https://github.com/lianbelian/lattis-web`, branch `main`).
2. Buka https://dashboard.render.com → **New → Web Service** → pilih repo `lattis-web`.
3. Render akan membaca `render.yaml` yang sudah disediakan: plan `free`, build `npm install`, start `npm start`, Node 20.
4. Deploy. URL publik akan diberikan Render; gunakan URL itu sebagai alamat room/QR dan perbarui link pendek.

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
