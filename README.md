# SundaLingo 🌿

Aplikasi belajar Bahasa Sunda ragam Priangan untuk penutur Bahasa Indonesia. Dibangun dengan Next.js App Router, React, TypeScript, Tailwind CSS, dan penyimpanan lokal.

## Fitur
- 30 lesson dalam tiga level: Dasar, Menengah, dan Lanjutan.
- Latihan pilihan ganda, feedback langsung, serta pencatatan kesalahan dan jawaban yang dipelajari.
- XP, streak harian, progress kurikulum, dan achievement.
- Koleksi kosakata dengan pencarian, filter ragam, dan audio browser.
- Backup dan restore progres JSON.
- Mode guest tanpa akun, API key, atau backend berbayar.
- Responsive untuk desktop dan smartphone.

## Menjalankan lokal
```bash
npm install
npm run dev
```
Buka http://localhost:3000.

## Production
```bash
npm run build
npm start
```

## Catatan materi dan audio
Materi menggunakan contoh awal ragam Sunda Priangan. Kosakata, contoh, dan pemakaian tingkat tutur tetap perlu ditinjau penutur asli/editor bahasa sebelum dianggap sebagai rujukan akademik. Suara memakai Speech Synthesis bawaan browser; dukungan suara Sunda tidak dijamin dan fallback dapat menggunakan suara Indonesia.

## Privasi
Progres disimpan di localStorage pada browser/perangkat yang digunakan. Gunakan fitur Export JSON untuk backup atau pindah perangkat. Tidak ada akun atau sinkronisasi cloud.
