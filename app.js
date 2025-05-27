const epochs = 50;

async function loadTopCoins() {
  const coinSelect = document.getElementById("coin");
  const loadingText = document.getElementById("loading-coins");
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=volume_desc&per_page=100"
    );
    const coins = await response.json();
    coinSelect.innerHTML = "";
    coins.forEach((coin) => {
      const option = document.createElement("option");
      option.value = coin.id;
      option.textContent = `${coin.name} (${coin.symbol.toUpperCase()})`;
      coinSelect.appendChild(option);
    });
    loadingText.style.display = "none";
    coinSelect.disabled = false;
  } catch (err) {
    loadingText.innerText = "❌ Gagal memuat daftar koin.";
    console.error(err);
  }
}

async function fetchCurrencyData(coinId, currency, days) {
  const url = `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=${currency}&days=${days}`;
  const response = await fetch(url);
  return await response.json();
}

function normalize(arr) {
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  return {
    norm: arr.map((v) => (v - min) / (max - min)),
    min,
    max,
  };
}

function denormalize(val, min, max) {
  return val * (max - min) + min;
}

function prepareData(prices, volumes) {
  const normPrice = normalize(prices);
  const normVolume = normalize(volumes);
  const sequences = [],
    labels = [];
  for (let i = 30; i < normPrice.norm.length; i++) {
    const seq = [];
    for (let j = i - 30; j < i; j++) {
      seq.push([normPrice.norm[j], normVolume.norm[j]]);
    }
    sequences.push(seq);
    labels.push(normPrice.norm[i]);
  }

  if (sequences.length < 1)
    throw new Error(
      `Data historis (${prices.length} hari) tidak cukup untuk melatih model. Minimal 31 hari data dibutuhkan.`
    );

  return {
    xs: tf.tensor3d(sequences),
    ys: tf.tensor2d(labels, [labels.length, 1]),
    normPrice,
    lastSequence: sequences[sequences.length - 1],
  };
}

let historyChart = null;

function renderSummary(data) {
  const tbody = document.getElementById("summary-body");

  // Hitung statistik sederhana
  const minPrice = Math.min(...data.prices.map((p) => p[1]));
  const maxPrice = Math.max(...data.prices.map((p) => p[1]));
  const startDate = new Date(data.prices[0][0]).toLocaleDateString();
  const endDate = new Date(
    data.prices[data.prices.length - 1][0]
  ).toLocaleDateString();

  tbody.innerHTML = `
            <tr>
                <td><strong>Periode</strong></td>
                <td>${startDate} - ${endDate}</td>
            </tr>
            <tr>
                <td><strong>Harga Minimum</strong></td>
                <td>${minPrice.toLocaleString("id-ID", {
                  maximumFractionDigits: 6,
                })}</td>
            </tr>
            <tr>
                <td><strong>Harga Maksimum</strong></td>
                <td>${maxPrice.toLocaleString("id-ID", {
                  maximumFractionDigits: 6,
                })}</td>
            </tr>
            <tr>
                <td><strong>Total Hari Data</strong></td>
                <td>${Math.round(data.prices.length / 24)} hari</td>
            </tr>
                `;

  // Siapkan data chart: tanggal dan harga
  const labels = data.prices.map((p) => new Date(p[0]).toLocaleDateString());
  const prices = data.prices.map((p) => p[1]);

  // Reset chart jika sudah ada sebelumnya
  if (historyChart) {
    historyChart.destroy();
  }

  const ctx = document.getElementById("historyChart").getContext("2d");
  historyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Harga Historis",
          data: prices,
          borderColor: "#1976d2",
          backgroundColor: "rgba(25, 118, 210, 0.2)",
          fill: true,
          tension: 0.3,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: "Tanggal",
          },
        },
        y: {
          display: true,
          title: {
            display: true,
            text: "Harga",
          },
        },
      },
    },
  });

  // Tampilkan div summary (kalau belum)
  document.getElementById("summary").style.display = "block";
}

async function trainAndPredict(coinId, currency, predictDays, historyDays) {
  startTrainingHints();
  const data = await fetchCurrencyData(coinId, currency, historyDays);
  const prices = data.prices.map((p) => p[1]);
  const volumes = data.total_volumes.map((v) => v[1]);

  const { xs, ys, normPrice, lastSequence } = prepareData(prices, volumes);

  let model = await loadModelFromServer(coinId);
  if (!model) {
    model = tf.sequential();
    model.add(tf.layers.lstm({ units: 50, inputShape: [30, 2] }));
    model.add(tf.layers.dense({ units: 1 }));
  }
  model.compile({ optimizer: "adam", loss: "meanSquaredError" });

  await model.fit(xs, ys, {
    epochs: 50,
    callbacks: {
      onEpochEnd: (epoch) => {
        const percent = Math.round(((epoch + 1) / 50) * 100);
        document.getElementById("progress-bar").style.width = `${percent}%`;
        document.getElementById(
          "progress-bar"
        ).innerText = `Latih: ${percent}%`;
      },
    },
  });

  await saveModelToServer(coinId, model);

  stopTrainingHints();

  const progressBar = document.getElementById("progress-bar");
  const progressContainer = document.getElementById("progress-container");
  progressContainer.style.display = "block";

  let input = tf.tensor3d([lastSequence]);
  const predictions = [];

  for (let i = 0; i < predictDays; i++) {
    const pred = model.predict(input);
    const value = pred.dataSync()[0];
    predictions.push(denormalize(value, normPrice.min, normPrice.max));
    lastSequence.push([value, lastSequence.at(-1)[1]]);
    lastSequence.shift();
    input = tf.tensor3d([lastSequence]);
  }

  renderSummary(data);
  document.getElementById("summary").style.display = "block";

  return predictions;
}

async function runPrediction() {
  const coinId = document.getElementById("coin").value;
  const currency = document.getElementById("currency").value;
  const predictDays = parseInt(document.getElementById("days").value);
  const historyDays = parseInt(document.getElementById("history").value);
  const predictionDiv = document.getElementById("prediction");
  const loadingText = document.getElementById("loading-text");

  if (!coinId) return alert("Pilih koin terlebih dahulu.");

  loadingText.innerText = `🔄 Melatih model dan memprediksi harga untuk ${coinId.toUpperCase()} (${currency.toUpperCase()})...`;
  document.getElementById("progress-bar").style.width = "0%";
  document.getElementById("progress-container").style.display = "block";
  document.getElementById("summary").style.display = "none";
  predictionDiv.innerHTML = "";

  try {
    const predicted = await trainAndPredict(
      coinId,
      currency,
      predictDays,
      historyDays
    );
    loadingText.style.display = "none";
    document.getElementById("progress-container").style.display = "none";

    let resultHTML = `📈 Prediksi harga selama ${predictDays} hari ke depan:<br><br>`;
    predicted.forEach((p, i) => {
      const formatted =
        currency === "idr"
          ? `Rp${p.toLocaleString("id-ID", {
              minimumFractionDigits: p < 1000 ? 4 : 2,
              maximumFractionDigits: p < 1 ? 8 : p < 1000 ? 6 : 2,
            })}`
          : currency === "usd"
          ? `$${p.toFixed(6)}`
          : `${p.toFixed(6)} ${currency.toUpperCase()}`;
      resultHTML += `Hari ke-${i + 1}: <strong>${formatted}</strong><br>`;
    });

    predictionDiv.innerHTML = resultHTML;
  } catch (err) {
    loadingText.innerText = `❌ Gagal prediksi: ${err.message}`;
    console.error(err);
  }
}

async function saveModelToServer(coinId, model) {
  await model.save(
    tf.io.withSaveHandler(async (artifacts) => {
      const modelJson = {
        modelTopology: artifacts.modelTopology,
        weightsManifest: [
          {
            paths: ["weights.bin"],
            weights: artifacts.weightSpecs,
          },
        ],
      };

      const formData = new FormData();
      formData.append(
        "modelJson",
        new Blob([JSON.stringify(modelJson)], {
          type: "application/json",
        }),
        "model.json"
      );

      formData.append(
        "weightsBin",
        new Blob([artifacts.weightData], {
          type: "application/octet-stream",
        }),
        "weights.bin"
      );

      const res = await fetch(`api/save-model.php?coin=${coinId}`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      console.log("Model saved:", result);
      showStatusMessage(
        `✅ Model berhasil disimpan untuk ${coinId}.`,
        "success"
      );
      return result;
    })
  );
}

async function loadModelFromServer(coinId) {
  try {
    const model = await tf.loadLayersModel(`models/${coinId}/model.json`);
    const msg = `✅ Model untuk ${coinId} berhasil dimuat dari server.`;
    console.log(msg);
    showStatusMessage(msg, "success");
    return model;
  } catch (err) {
    const warnMsg = `⚠️ Model tidak ditemukan untuk ${coinId}, akan dilatih dari awal.`;
    console.warn(warnMsg);
    showStatusMessage(warnMsg, "warn");
    return null;
  }
}

let statusTimeout;
function showStatusMessage(message, type = "info", duration = 10000) {
  const el = document.getElementById("status-message");
  el.innerText = message;
  el.style.color =
    type === "success"
      ? "green"
      : type === "error"
      ? "red"
      : type === "warn"
      ? "orange"
      : "#333";

  el.style.opacity = 1;

  // Bersihkan timeout sebelumnya jika ada
  if (statusTimeout) clearTimeout(statusTimeout);

  // Setelah `duration` ms, sembunyikan pesan
  statusTimeout = setTimeout(() => {
    el.style.opacity = 0;
    el.innerText = "";
  }, duration);
}

const hints = [
  "Tahukah kamu? Bitcoin pernah mencapai $68.000 pada tahun 2021.",
  "Model ini seperti murid, sedang belajar dari data.",
  "Sabar ya… jaringan saraf ini bukan anak indigo.",
  "Sambil nunggu, jangan lupa minum air putih!",
  "Prediksi ini bukan ramalan dukun. Ini ilmu data.",
  "Model ini bakal bikin kamu bilang: 'Wah, keren!'",
  "Semakin banyak data, semakin pintar dia.",
  "Mau tahu rahasia? Data adalah emas zaman digital.",
  "Sabar, model ini lagi asah instingnya.",
  "Sementara nunggu, coba pikirkan koin favoritmu.",
  "Teknologi AI makin maju, kamu pun makin pintar!",
  "Latihan keras, hasil manis. Sama seperti hidup.",
  "Prediksi harga memang rumit, tapi kita coba yang terbaik.",
  "Setiap epoch itu ibarat lompatan kecil model jadi lebih paham.",
  "Ingat, tren bisa berubah cepat, jadi jangan lengah!",
  "Belajar dari data itu seperti membaca cerita masa depan.",
  "Kalau bosan, coba stretching sebentar ya!",
  "Ini bukan sulap, ini TensorFlow.js di browsermu!",
  "Kalau berhasil, kamu bakal jadi trader jenius nih.",
  "Kalau gagal, kita belajar lagi dan lagi.",
  "Tahap ini seperti memoles berlian mentah jadi berkilau.",
  "Kamu tahu nggak? Volume perdagangan juga penting loh.",
  "Model sedang fokus, jangan ganggu ya!",
  "Sabar, ini bagian dari proses menuju akurasi terbaik.",
  "Data adalah bahan bakar AI, makin bersih makin kencang.",
  "Kalau sudah selesai, kita siap hadapi pasar!",
  "Model lagi belajar mengenali pola-pola kompleks.",
  "Prediksi ini pakai matematika dan statistik tingkat tinggi.",
  "Kalau pengen, kamu bisa coba utak-atik kode ini.",
  "Ngopi dulu, biar loadingnya makin santai.",
  "Pernah dengar istilah 'overfitting'? Model belajar terlalu keras, jangan sampai ya!",
  "Setiap epoch bikin model makin pintar seperti belajar di sekolah.",
  "Model ini kayak atlet yang latihan tiap hari untuk juara.",
  "Prediksi harga itu susah, makanya butuh banyak latihan.",
  "Jika kamu merasa bosan, coba lihat langit atau dengar musik.",
  "Ini proses optimasi, seperti nyari solusi terbaik di lab matematika.",
  "Proses ini makan waktu, tapi hasilnya sepadan.",
  "Kalau loadingnya lama, itu tandanya model makin serius belajar.",
  "Pernah dengar neural network? Itu yang lagi kita pakai.",
  "Jangan khawatir, proses ini otomatis dan aman.",
  "Model ini juga butuh istirahat, makanya ada progress bar-nya.",
];

let hintInterval;

function startTrainingHints() {
  const hintEl = document.getElementById("training-hint");
  hintEl.innerText = getRandomHint();
  hintInterval = setInterval(() => {
    hintEl.innerText = getRandomHint();
  }, 4000);
}

function stopTrainingHints() {
  clearInterval(hintInterval);
  document.getElementById("training-hint").innerText = "";
}

function getRandomHint() {
  return hints[Math.floor(Math.random() * hints.length)];
}

window.addEventListener("DOMContentLoaded", loadTopCoins);
