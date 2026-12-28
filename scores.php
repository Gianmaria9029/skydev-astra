<?php
// The file contains only the ten public records returned by GET.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function failScore($code) {
    http_response_code($code);
    echo '{"error":true}';
    exit;
}
$file = __DIR__ . '/skydev-top10.json';
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    $data = is_file($file) ? file_get_contents($file) : '[]';
    if ($data === false) failScore(503);
    echo $data;
    exit;
}
if ($method !== 'POST') failScore(405);
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') failScore(415);
$body = file_get_contents('php://input', false, null, 0, 513);
if ($body === false || strlen($body) > 512) failScore(413);
$row = json_decode($body, true, 3);
if (!is_array($row) || count($row) !== 5 ||
    !is_string($row['name'] ?? null) || !preg_match('/^[A-Z0-9-]{1,12}$/D', $row['name']) ||
    !in_array($row['jet'] ?? null, ['cat','raptor','eagle','fulcrum'], true)) failScore(422);
foreach (['score'=>9999999, 'stage'=>4, 'kills'=>9999] as $key=>$max) {
    if (!is_int($row[$key] ?? null) || $row[$key] < ($key === 'stage' ? 1 : 0) || $row[$key] > $max) failScore(422);
}
// Serialize updates, then replace the complete snapshot in one operation.
$lock = fopen($file . '.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) failScore(503);
$list = is_file($file) ? json_decode(file_get_contents($file), true) : [];
if (!is_array($list)) failScore(503);
foreach ($list as $i=>$previous) {
    if ($previous['name'] !== $row['name']) continue;
    if ($previous['score'] >= $row['score']) exit('{"updated":false}');
    unset($list[$i]);
}
if (count($list) >= 10 && $row['score'] <= $list[9]['score']) exit('{"updated":false}');
$list[] = $row;
usort($list, function($a,$b) { return $b['score'] <=> $a['score']; });
$data = json_encode(array_slice($list, 0, 10));
$tmp = $file . '.tmp';
if (file_put_contents($tmp, $data) !== strlen($data) || !rename($tmp, $file)) failScore(503);
echo '{"updated":true}';
