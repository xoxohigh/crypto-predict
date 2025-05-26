<?php
// api/get-model.php
$coin = isset($_GET['coin']) ? preg_replace('/[^a-z0-9_-]/i', '', strtolower($_GET['coin'])) : '';
$filename = isset($_GET['file']) ? basename($_GET['file']) : '';

$filePath = __DIR__ . "/../models/$coin/$filename";

if (!file_exists($filePath)) {
    http_response_code(404);
    echo "File not found.";
    exit;
}

$mime = ($filename === 'model.json') ? 'application/json' : 'application/octet-stream';
header('Content-Type: ' . $mime);
readfile($filePath);
