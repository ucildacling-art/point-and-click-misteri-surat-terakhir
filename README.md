# Misteri Surat Terakhir

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ucildacling-art/point-and-click-misteri-surat-terakhir/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ucildacling-art/point-and-click-misteri-surat-terakhir/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Game point-and-click misteri orisinal berbahasa Indonesia yang dibuat dengan HTML5 Canvas 2D dan WebAudio untuk bounty [make.fun Best Point and Click Game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Kisah

Penjaga mercusuar Tanjung Senja, Tuan Wirawan, menghilang di tengah malam badai tepat sebelum fajar menyingsing. Detektif Arka memasuki ruang kerja tuanya ditemani asisten penjaga, Pak Darmo, untuk memecahkan teka-teki berantai 3 langkah sebelum matahari terbit.

## Fitur Utama

- **Lukisan Ruang Kerja 2D Berbasis Kode**: Jendela badai dengan sorot lampu mercusuar, lampu meja berendar hangat, partikel debu melayang, rak buku log pelayaran, jam dinding berbandul, serta pergeseran fajar di akhir permainan.
- **Karakter & NPC dengan Memori Kontekstual**: Detektif Arka berjalan di ruangan dengan siluet topi fedora dan kaca pembesar, sementara Pak Darmo mengingat progres investigasi Anda.
- **Teka-teki Berantai 3 Langkah**:
  1. Periksa **Laci Meja** yang terkunci untuk menemukan petunjuk awal.
  2. Periksa **Rak Buku & Jam** untuk membaca catatan buku harian dan berbicara dengan **Pak Darmo**.
  3. Geser **Lukisan Mercusuar** untuk mengambil **Kunci Kuningan**, pilih di inventaris, lalu buka **Laci Meja** dan baca **Surat Terakhir**.
- **Audio Prosedural WebAudio**: Klik antarmuka, derap langkah kayu, kunci bergetar, geseran bingkai lukisan, dentang jam & kertas, hingga harmoni penutup beserta tombol mute.
- **100% Offline & Mandiri**: Tanpa aset eksternal, tanpa CDN, tanpa permintaan jaringan di runtime.

## Kontrol

- **Mouse**: Klik lantai untuk berjalan, klik hotspot untuk berinteraksi, klik slot inventaris untuk memilih atau membaca surat.
- **Keyboard**: `Tab` untuk berpindah fokus hotspot, `Enter` / `Spasi` untuk berinteraksi atau mempercepat dialog, `1` / `2` untuk slot inventaris, `H` untuk sorot petunjuk, `M` untuk mute suara, `R` untuk memulai ulang setelah selesai.

## Struktur File

- `game/index.html` — Dokumen utama permainan (1280×720 responsif).
- `game/css/style.css` — Tata letak layar penuh responsif dan tema mahoni hangat.
- `game/js/scene.js` — Renderer Canvas 2D untuk latar, pencahayaan, karakter, HUD, dan modal surat.
- `game/js/hotspots.js` — Definisi 4 hotspot interaktif dan logika teka-teki 3 langkah + memori NPC.
- `game/js/dialogue.js` — Kotak dialog bawah dengan potret karakter dan efek ketik.
- `game/js/inventory.js` — Strip inventaris 2 slot (Kunci Kuningan & Surat Terakhir) dengan ikon tergambar.
- `game/js/audio.js` — Synthesizer suara WebAudio API.
- `game/js/main.js` — Game loop, kontrol mouse/keyboard, dan preset `?shot=` deterministik.
- `main.ts` — Skrip Node 22 untuk menyalin `game/` + `screenshots/` dan menulis `dossier.json`.

## Menjalankan Secara Lokal

```bash
# Bermain di browser lokal (port 8080)
node serve.ts

# Membangun output & dossier.json secara deterministik
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Lisensi

MIT License — lihat [LICENSE](LICENSE).
