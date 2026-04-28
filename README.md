# 🧠 CRYPTO-PREDICT

CRYPTO-PREDICT adalah aplikasi web yang memungkinkan pengguna memprediksi harga cryptocurrency menggunakan model LSTM (Long Short-Term Memory) berbasis TensorFlow.js. Aplikasi ini dapat menyimpan dan memuat model pembelajaran ke/dari server, serta menyediakan opsi historis dan jangka waktu prediksi yang fleksibel.

## 🚀 Fitur Utama

- Prediksi harga kripto untuk:
  - Bitcoin
  - Ethereum
  - Dan lainnya...
- Pilihan jangka prediksi:
  - 1 hingga 7 hari ke depan
- Opsi data historis yang digunakan:
  - 30 hari
  - 90 hari
  - 180 hari
  - 365 hari
- Model LSTM yang dilatih langsung di browser dengan TensorFlow.js
- Load dan save model secara dinamis ke/dari server (per token)

## 📁 Struktur Proyek

```
crypto-predict/
├── api/
│   ├── get-model.php          # Mengambil model dari server
│   └── save-model.php         # Menyimpan model ke server
├── models/                    # Folder penyimpanan model per koin
│   ├── bitcoin/
│   ├── ethereum/
│   ├── moo-deng/
│   └── shiba-inu/
├── app.js                     # Logika frontend TensorFlow.js
├── index.php                  # Antarmuka pengguna utama
└── styles.css                 # Styling untuk UI
```

## 🧪 Teknologi yang Digunakan

- [TensorFlow.js](https://www.tensorflow.org/js) — untuk membangun dan melatih model ML di sisi klien
- PHP — untuk menyimpan dan memuat model ke server
- HTML/CSS/JavaScript — untuk antarmuka pengguna

## 📦 Cara Menjalankan

1. **Clone repositori:**

   ```bash
   git clone https://github.com/fatwakb/crypto-predict.git
   cd crypto-predict
   ```

2. **Setup server lokal (PHP):**

   Pastikan Anda memiliki server PHP (seperti XAMPP atau Laravel Valet). Letakkan proyek ini di direktori public Anda.

3. **Akses aplikasi:**

   Buka browser dan akses `http://localhost/crypto-predict/index.php`

4. **Gunakan aplikasi:**
   - Pilih koin, jangka historis, dan durasi prediksi.
   - Model akan dilatih langsung di browser.
   - Simpan model jika diperlukan, untuk menghindari pelatihan ulang.

## 📂 Catatan

- Model disimpan dalam folder `models/[nama-token]` di server.
- Model disimpan dalam format TensorFlow.js (`model.json` dan file bobot).
- Model hanya tersedia di sisi server setelah disimpan secara manual oleh pengguna.

## 📃 Lisensi

MIT License © FatwaKB
