# 🌱 Cricula

> Tracker pengolahan sampah organik rumah tangga — seperti Strava, tapi untuk kompos & maggotmu.

![Cricula App](https://img.shields.io/badge/status-MVP-brightgreen) ![React](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple)

---

## Tentang Cricula

Cricula adalah aplikasi gamifikasi untuk mendorong pemilahan dan pengolahan sampah organik skala rumah tangga. Pengguna memilih alat pengolah sampah yang mereka gunakan, lalu mendapat task harian, poin, streak, dan badge — persis seperti Strava, tapi untuk kompos dan maggot.

### Alat yang Didukung
| Alat | Deskripsi |
|------|-----------|
| 🧺 Takakura | Keranjang kompos aerobik dengan sekam |
| 🪣 Ember Komposting | Fermentasi anaerobik |
| 🏺 Loseda | Lubang resapan biopori |
| 🛢️ Drum Komposting | Drum kapasitas besar |
| 🐛 Maggot Box | Baki BSF pengurai cepat |

### Fitur
- ✅ **Daily Task System** — task berbeda tiap alat, termasuk siklus panen
- 🔥 **Streak Harian** — motivasi konsistensi seperti Duolingo
- ⭐ **Poin & Level** — dari Pemula Hijau sampai Legenda Sampah
- 🏅 **Badge & Milestone** — pencapaian spesial
- 📊 **Statistik Dampak** — kg terolah, CO₂ dicegah, nilai kompos
- 📤 **Share Card** — kartu aktivitas bergaya infografis untuk di-share ke Instagram

---

## Cara Menjalankan

```bash
# Clone repo
git clone https://github.com/USERNAME/cricula.git
cd cricula

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173) di browser.

## Build untuk Produksi

```bash
npm run build
```

Output akan ada di folder `dist/`.

---

## Tech Stack

- **React 18** — UI library
- **Vite 5** — build tool & dev server
- **CSS-in-JS** — inline styles (tidak perlu config tambahan)
- **Google Fonts** — DM Serif Display + Nunito

---

## Roadmap

- [ ] Backend & autentikasi pengguna
- [ ] Push notification pengingat harian
- [ ] Leaderboard komunitas RW
- [ ] Export share card sebagai gambar (html2canvas)
- [ ] Weekly & monthly report card
- [ ] Integrasi dengan bank sampah digital

---

## Lisensi

MIT © Cricula — [cricula.id](https://cricula.id)
