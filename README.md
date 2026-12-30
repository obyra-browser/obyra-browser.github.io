# Situs Unduhan Obyra

Situs unduhan resmi berbahasa Indonesia untuk **Obyra 1.0.0**, browser desktop Windows (C++ native + Edge WebView2). Dibangun dari nol sebagai situs statis: tanpa framework, tanpa build step, tanpa permintaan jaringan eksternal. Semua font, gambar, dan berkas unduhan tersimpan lokal di folder ini.

## Menjalankan

Cara termudah (Windows, PowerShell):

```powershell
cd D:\dev\obyra-website
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Lalu buka <http://localhost:4173/> di browser. Tekan `Ctrl+C` di jendela PowerShell untuk menghentikan server. Jika port 4173 sedang dipakai, pilih port lain: `.\serve.ps1 -Port 8080`.

`serve.ps1` memakai `System.Net.HttpListener` bawaan Windows dan tidak memerlukan hak Administrator untuk `http://localhost:<port>/`. Server sudah memasang MIME type yang benar (termasuk `.woff2`), header `Content-Disposition: attachment` untuk `.exe`/`.zip`, dan penolakan path traversal.

Situs juga bisa dibuka langsung dengan klik dua kali `index.html`. Namun menjalankannya lewat `serve.ps1` lebih disarankan agar perilaku `download`, tombol salin checksum (Clipboard API), dan MIME type sama seperti saat di-hosting.

## Struktur proyek

```text
obyra-website/
├─ index.html                     Halaman tunggal: hero, fitur, studio tema, Kendali, unduhan, FAQ
├─ serve.ps1                      Server statis lokal (HttpListener)
├─ README.md                      Berkas ini
├─ favicon.ico                    Ikon situs (multi-resolusi)
├─ assets/
│  ├─ css/styles.css              Seluruh gaya: token warna, komponen, responsif, reduced-motion
│  ├─ js/main.js                  Interaksi: menu, reveal, demo tab, studio tema, tab Kendali, FAQ, toast, salin hash
│  ├─ fonts/                      Bricolage Grotesque, Plus Jakarta Sans, Instrument Serif (lokal, woff2)
│  └─ img/
│     ├─ icon-256.png             Ikon aplikasi Obyra
│     ├─ logo.png                 Logo Obyra 512×512 (mockup & ghost hero)
│     ├─ apple-touch-icon.png     Ikon 180×180
│     ├─ og-cover.jpg             Gambar pratinjau berbagi 1200×630
│     ├─ obyra-start.jpg          Tangkapan layar asli Obyra (1920×1032) untuk hero
│     └─ wallpapers/              8 wallpaper bawaan + thumbs/ (420×236) untuk galeri tema
└─ downloads/
   ├─ Obyra-Setup-1.0.0.exe       Installer sistem (6.289.920 byte)
   ├─ Obyra-Portable-1.0.0.zip    Versi portabel (2.941.338 byte)
   ├─ SHA256SUMS.txt              Checksum SHA-256
   └─ PANDUAN.txt                 Panduan singkat pemasangan
```

## Bagian halaman

| Bagian | ID | Isi |
| --- | --- | --- |
| Hero | `#top` | Judul, CTA unduh, tangkapan layar asli, kartu melayang |
| Fitur | `#fitur` | Bento: hibernasi tab (demo interaktif), pemblokir iklan, start page, privasi, tema, plus 6 fitur tambahan |
| Tampilan | `#tampilan` | Studio tema interaktif: 8 wallpaper, 6 aksen, mode Gelap/Terang/Sistem, jam langsung |
| Kendali | `#kendali` | 5 tab pengaturan: Tampilan, Privasi, Ekstensi, Performa, Pencarian & DNS |
| Unduhan | `#unduh` | Dua tombol unduh, spesifikasi rilis, checksum + tombol salin, langkah pemasangan |
| FAQ | `#faq` | 7 pertanyaan, akordeon `<details>` (hanya satu terbuka) |
| Footer | — | Tautan cepat, wordmark OBYRA SVG bergradasi, tahun otomatis |

Navigasi header menyorot bagian yang sedang dibaca; di layar ≤1080 px navigasi berubah menjadi menu tombol.

## Fakta produk yang dipakai di situs

Sumber kebenaran: `D:\dev\browser\README.md` dan kode sumber di `D:\dev\browser\src`. Ringkasnya:

- Obyra 1.0.0, Windows 10/11 64-bit, C++20 Win32 + Microsoft Edge WebView2, dibuat oleh J&J.
- Maksimal 24 tab; tab non-aktif dihibernasi otomatis (`TrySuspend`) kecuali YouTube; batas memori opsional di Pengaturan → Performa.
- Pemblokir iklan & pelacak (termasuk iklan YouTube), paksa koneksi HTTPS, hapus data saat keluar.
- 8 wallpaper bawaan + wallpaper kustom, 6 aksen (Violet, Biru, Zamrud, Oranye, Mawar, Grafit), mode Gelap/Terang/Sistem.
- 6 mesin pencari (Google, Bing, DuckDuckGo, Brave Search, Ecosia, Startpage), 12 bahasa antarmuka.
- Ekstensi WebExtension unpacked lokal (folder berisi `manifest.json`, tidak disalin ke profil), DNS-over-HTTPS (Sistem, Cloudflare, Google, Quad9, OpenDNS, AdGuard).
- `Obyra-Setup-1.0.0.exe`: installer sistem semua pengguna ke `C:\Program Files\Obyra`, butuh hak Administrator, jendela berbahasa Inggris, membuat pintasan Desktop + Start Menu, mendaftarkan uninstaller (`uninstall.exe`), lalu menjalankan Obyra.
- Wizard penyiapan 6 langkah tampil saat Obyra pertama kali dijalankan; bahasa awal Inggris, bisa diganti ke Indonesia di langkah pertama.
- Profil dan data pengguna: `%LOCALAPPDATA%\Obyra` (pengaturan `settings.ini`, `bookmarks.txt`, `history.txt`, `downloads.txt`, cache favicon, `User Data`).

Catatan: situs lama di `C:\Users\JONGJAVA\Documents\Default Project\Obyra` tidak dipakai sebagai acuan karena mempromosikan fitur yang tidak ada di rilis 1.0.0 (Ruang, Mode Fokus, Obyra Shield).

## Memperbarui rilis

1. Ganti berkas di `downloads/` dengan nama yang sesuai versi baru, misalnya `Obyra-Setup-1.1.0.exe`.
2. Hitung checksum dan perbarui `downloads/SHA256SUMS.txt`:

   ```powershell
   Get-FileHash .\downloads\Obyra-Setup-1.1.0.exe, .\downloads\Obyra-Portable-1.1.0.zip -Algorithm SHA256 |
     ForEach-Object { "{0}  {1}" -f $_.Hash.ToLower(), (Split-Path $_.Path -Leaf) }
   ```

3. Perbarui tautan, ukuran (`data-file`, `data-size`, teks ukuran), nomor versi, tanggal rilis, dan checksum di `index.html`. Cari `1.0.0`, `6,3 MB`, `2,9 MB`, dan hash `1d7f818b…`.
4. Perbarui `downloads/PANDUAN.txt` dan `README.md` bila perlu.
5. Jika ingin membangun ulang `Obyra-Portable-<versi>.zip` dari build:

   ```powershell
   $stage = Join-Path $env:TEMP "obyra-portable"
   Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
   New-Item -ItemType Directory -Path "$stage\Obyra" -Force | Out-Null
   Copy-Item D:\dev\browser\build\Obyra.exe "$stage\Obyra\Obyra.exe"
   Copy-Item D:\dev\browser\build\README.md "$stage\Obyra\README.md"
   Compress-Archive -Path "$stage\Obyra" -DestinationPath .\downloads\Obyra-Portable-1.0.0.zip -Force
   ```

## Detail teknis

- **Tanpa dependensi eksternal**: font, ikon (sprite SVG inline), gambar, dan skrip semuanya lokal. Tidak ada CDN, Google Fonts, atau pelacak.
- **Aksesibilitas**: skip link, atribut `aria-*` pada menu/tab/akordeon, `aria-pressed` pada tombol pilihan, navigasi keyboard pada tab Kendali (panah, Home, End), `:focus-visible`, dukungan `prefers-reduced-motion`.
- **Responsif**: breakpoint utama 1220, 1080, 820, 620, dan 380 px. Pratinjau tema memakai container query (`cqw`) sehingga skala jendela tiruan mengikuti lebar kontainer.
- **Pratinjau tema**: murni CSS/HTML di dalam `#themePreview`; wallpaper penuh dimuat malas saat dipilih (dan di-preload saat hover/fokus), jam memakai waktu lokal perangkat.
- **Toast unduhan**: muncul saat tautan `a[data-download]` diklik; unduhan tetap berjalan normal.
- **Kompatibilitas**: browser modern berbasis Chromium, Firefox, dan Safari terkini. `details[name]` untuk akordeon tetap dibantu skrip agar eksklusif di browser lama.

## Pemeriksaan yang sudah dilakukan

- **Lighthouse (desktop 1440, DPR 1)**: Accessibility 100, Best Practices 100, SEO 100; 0 temuan gagal, 0 error konsol.
- **Responsif**: 320, 360, 390, 768, 820, 1024, 1120, 1280, 1440, 1920 px — tidak ada scroll horizontal (`scrollWidth == clientWidth`) dan tidak ada elemen yang meluber.
- **Interaksi**: menu seluler (buka/tutup, Escape, klik di luar), sorotan navigasi saat gulir, tab Kendali (termasuk panah/Home/End), akordeon FAQ eksklusif, studio tema, salin checksum, toast unduhan.
- **Unduhan**: berkas `.exe` dan `.zip` yang diunduh lewat `serve.ps1` cocok SHA-256-nya dengan `downloads/SHA256SUMS.txt`, dan isi zip identik dengan build di `D:\dev\browser\build`.
- **Server**: 200 untuk semua aset, 404 untuk berkas tak ada, 405 untuk metode selain GET/HEAD, 403 untuk percobaan path traversal.

## Kredit

- Aplikasi, ikon, wallpaper, dan tangkapan layar: Obyra oleh J&J (`D:\dev\browser`).
- Font: Bricolage Grotesque, Plus Jakarta Sans, Instrument Serif (SIL Open Font License).
- Situs: dibuat khusus untuk Obyra, 29 Desember 2026.
