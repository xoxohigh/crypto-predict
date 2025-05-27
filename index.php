<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Prediksi Harga Koin Kripto</title>

    <!-- Google Fonts & Material Icons -->
    <link href="https://fonts.googleapis.com/css?family=Roboto:300,400,500,700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">

    <!-- Styles.css -->
    <link href="styles.css" rel="stylesheet">

    <!-- App.js -->
    <script src="app.js" defer></script>

    <!-- TensorFlow -->
    <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs"></script>

    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>

<body>
    <h1>📊 Prediksi Harga Kripto</h1>

    <div class="container">
        <div id="loading-coins">🔄 Memuat daftar koin dari CoinGecko...</div>

        <label for="coin">Pilih Koin</label>
        <select id="coin" disabled>
            <option value="">Memuat...</option>
        </select>

        <label for="currency">Pilih Pair</label>
        <select id="currency">
            <option value="usd">USD</option>
            <option value="idr">IDR</option>
            <option value="eur">EUR</option>
        </select>

        <label for="days">Prediksi untuk (hari)</label>
        <select id="days">
            <option value="1">1 Hari</option>
            <option value="3">3 Hari</option>
            <option value="5">5 Hari</option>
            <option value="7">7 Hari</option>
        </select>

        <label for="history">Data Historis</label>
        <select id="history">
            <option value="90">3 Bulan</option>
            <option value="180">6 Bulan</option>
            <option value="270">9 Bulan</option>
            <option value="365">1 Tahun</option>
        </select>

        <button onclick="runPrediction()">🔍 Prediksi</button>

        <div id="loading-text">Silakan pilih koin dan pair lalu klik "Prediksi".</div>

        <div id="status-message" style="margin-top: 1em; color: #555;"></div>

        <div id="progress-container" style="display: none;">
            <div id="progress-bar">0%</div>
        </div>

        <p id="training-hint" style="text-align: center; color: gray; font-style: italic;"></p>

        <div id="summary" style="margin-top: 24px; display: none;">
            <h3 style="text-align:center; color:#1976d2; font-weight:500;">📋 Ringkasan Data Historis</h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.95em;">
                <tbody id="summary-body">
                    <!-- akan diisi lewat JavaScript -->
                </tbody>
            </table>
            <canvas id="historyChart" style="margin-top: 20px;"></canvas>
        </div>

        <div id="prediction"></div>
    </div>
    <footer class="footer">
        Dibangun dan dirakit dengan ❤️ oleh
        <a href="https://instagram.com/fatwakb" target="_blank" rel="noopener noreferrer">@fatwakb</a>.
        Cek portofolio saya di <a href="https://github.com/fatwakb" target="_blank" rel="noopener noreferrer">GitHub</a> dan profil pribadi di
        <a href="https://fatwakb.github.io" target="_blank" rel="noopener noreferrer">fatwakb.github.io</a>.
    </footer>
</body>

</html>