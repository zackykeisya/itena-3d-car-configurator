# itena. — 3D Car Configurator

Butuh Node.js 18+.

    npm install
    npm run dev

Buka alamat yang muncul (biasanya http://localhost:5173). `npm run build` untuk produksi.

- Ganti bodi dengan `.glb`: lihat komentar di `src/components/CarModel.jsx`.
- Aturan fitment ada di `src/data/cars.js`. Angkanya ilustratif, jangan dipakai untuk membeli part sungguhan.
- Keempat mobil memakai siluet yang sama; yang berbeda wheelbase dan batas clearance.

## Performa
Default "Hemat": render hanya saat ada perubahan, tanpa pantulan lantai dan post-processing.
Nyalakan "Ultra" di Panel Lampu untuk bloom dan lantai reflektif.

## Model GLB
Mazda: `2002_mazda_rx-7_spirit_r_type_a_fd.glb` (Mazda RX-7 Spirit R Type A 2002), pintu dari node `DoorL4`/`DoorR4`.
Supra: `94_toyota_supra.glb` (pintu dari tulang rig). R34: `02_nissan_skyline_r34_gt-r.glb` dan Civic: pintu dipotong menurut posisi. Logo ada di `public/brand/`.
Salin keempat file ke `public/models/` (nama persis, lihat `src/data/models.js`). Pintu dipecah otomatis menurut posisi;
ubah angka `door`, `eye`, `axle` di file itu bila perlu. jika gagal dimuat, muncul pesan error.
