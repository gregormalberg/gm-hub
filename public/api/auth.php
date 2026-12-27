<?php
header('Content-Type: application/json');
function reply($data, $code = 200) { http_response_code($code); echo json_encode($data); exit; }
set_exception_handler(function ($e) { error_log($e); reply(['error' => 'server error'], 500); });

$config = require dirname(__DIR__, 2) . '/gm-config.php';
session_set_cookie_params(['httponly' => true, 'secure' => true, 'samesite' => 'Strict']);
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'GET') reply(['user' => $_SESSION['user'] ?? null]);
if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) reply(['error' => 'bad request'], 400);

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $in['action'] ?? '';
if ($action === 'logout') { $_SESSION = []; session_destroy(); reply(['user' => null]); }

$name = trim((string)($in['name'] ?? ''));
$pass = (string)($in['password'] ?? '');
$db = new PDO($config['dsn'], $config['user'], $config['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

if ($action === 'register') {
  if (!hash_equals($config['invite'], (string)($in['invite'] ?? ''))) { sleep(1); reply(['error' => 'wrong invite code'], 403); }
  if (!preg_match('/^\w{3,20}$/', $name) || strlen($pass) < 8) reply(['error' => 'name: 3-20 letters or numbers, password: 8+'], 400);
  $avatar = max(1, min(5, (int)($in['avatar'] ?? 1)));
  try {
    $db->prepare('INSERT INTO users (name, pass, avatar) VALUES (?, ?, ?)')
       ->execute([$name, password_hash($pass, PASSWORD_DEFAULT), $avatar]);
  } catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    reply(['error' => 'name is taken'], 409);
  }
}

$q = $db->prepare('SELECT * FROM users WHERE name = ?');
$q->execute([$name]);
$row = $q->fetch();
if (!$row || !password_verify($pass, $row['pass'])) { sleep(1); reply(['error' => 'wrong name or password'], 401); }

session_regenerate_id(true);
$_SESSION['user'] = ['name' => $row['name'], 'avatar' => (int)$row['avatar']];
reply(['user' => $_SESSION['user']]);