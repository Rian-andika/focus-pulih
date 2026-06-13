# Focus Pulih

Focus Pulih adalah aplikasi web kecil untuk membantu mengurangi kebiasaan scroll sosial media, melatih fokus, dan mengganti dorongan membuka feed dengan aktivitas yang lebih berguna.

## Fitur

- Timer fokus 15, 25, dan 45 menit.
- Pause 90 detik saat muncul dorongan membuka sosial media.
- Bacaan pendek dari sumber nyata/domain publik.
- Puzzle ringan untuk melatih logika dan problem solving.
- Checklist harian anti brain rot.
- Statistik sederhana: menit fokus, dorongan yang berhasil ditahan, streak, dan skor pulih.
- Data tersimpan lokal di browser menggunakan `localStorage`.

## Cara Menjalankan

Buka file `index.html` langsung di browser.

Tidak perlu install dependency karena proyek ini dibuat sebagai web statis dengan HTML, CSS, dan JavaScript murni.

## Struktur Folder

```text
focus-pulih/
  assets/
    focus-visual.png
  app.js
  index.html
  styles.css
  README.md
  .gitignore
```

## Publish ke GitHub

1. Buat repository baru di GitHub, misalnya `focus-pulih`.
2. Upload semua file di folder ini, atau push lewat Git.
3. Untuk GitHub Pages:
   - Buka Settings.
   - Pilih Pages.
   - Source: Deploy from a branch.
   - Branch: `main`.
   - Folder: `/root`.
4. Setelah aktif, aplikasi bisa dibuka lewat link GitHub Pages.

## Catatan

Aplikasi ini bukan pengganti bantuan profesional. Tujuannya adalah membantu membangun kebiasaan kecil yang lebih sehat: berhenti sebentar, memilih aktivitas pengganti, lalu kembali fokus.
