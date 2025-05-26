<?php
// api/save-model.php
header('Content-Type: application/json');

define('MODEL_DIR', __DIR__ . '/../models/');

if (!isset($_GET['coin']) || empty($_GET['coin'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Parameter coin wajib diisi']);
    exit;
}

$coin = preg_replace('/[^a-z0-9_-]/i', '', strtolower($_GET['coin']));
$coinDir = MODEL_DIR . $coin . '/';

if (!is_dir($coinDir)) {
    mkdir($coinDir, 0755, true);
}

if (!isset($_FILES['modelJson']) || !isset($_FILES['weightsBin'])) {
    http_response_code(400);
    echo json_encode(['error' => 'File modelJson dan weightsBin harus diupload']);
    exit;
}

$modelJsonPath = $coinDir . 'model.json';
$weightsBinPath = $coinDir . 'weights.bin';

if (!move_uploaded_file($_FILES['modelJson']['tmp_name'], $modelJsonPath)) {
    http_response_code(500);
    echo json_encode(['error' => 'Gagal menyimpan model.json']);
    exit;
}

if (!move_uploaded_file($_FILES['weightsBin']['tmp_name'], $weightsBinPath)) {
    http_response_code(500);
    echo json_encode(['error' => 'Gagal menyimpan weights.bin']);
    exit;
}

echo json_encode(['success' => true, 'message' => "Model untuk '$coin' berhasil disimpan."]);
