<?php

header('Content-Type: application/json; charset=utf-8');

require_once 'db.php';

// ========================================
// SESSION CONFIGURATION
// ========================================

$sessionLifetime = 60 * 60 * 24 * 30; // 30 days

ini_set('session.gc_maxlifetime', (string)$sessionLifetime);
ini_set('session.use_strict_mode', '1');

session_set_cookie_params([
    'lifetime' => $sessionLifetime,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Lax'
]);

session_start();

// ========================================
// API CONFIGURATION
// ========================================

$action = $_GET['action'] ?? '';

function respond($success, $message, $data = []) {
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data));

    exit;
}

// ========================================
// REGISTER
// ========================================

if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    $nickname = trim($_POST['nickname'] ?? '');
    $password = $_POST['password'] ?? '';
    $avatar = filter_var($_POST['avatar'] ?? 1, FILTER_VALIDATE_INT);

    if (!preg_match('/^[a-zA-Z0-9_]{3,20}$/', $nickname)) {
        respond(false, 'El nickname debe tener entre 3 y 20 caracteres y solo puede contener letras, números y guiones bajos.');
    }

    if (strlen($password) < 8 || !preg_match('/[0-9]/', $password)) {
        respond(false, 'La contraseña debe tener al menos 8 caracteres y un número.');
    }

    if ($avatar === false || $avatar < 1 || $avatar > 10) {
        respond(false, 'Avatar no válido.');
    }

    $stmt = $pdo->prepare(
        "SELECT id FROM usuarios WHERE nickname = ?"
    );
    $stmt->execute([$nickname]);

    if ($stmt->fetch()) {
        respond(false, 'Este nickname ya está en uso.');
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    try {
        $stmt = $pdo->prepare(
            "INSERT INTO usuarios (nickname, password_hash, avatar_id)
             VALUES (?, ?, ?)"
        );

        $stmt->execute([$nickname, $passwordHash, $avatar]);

    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            respond(false, 'Este nickname ya está en uso.');
        }

        respond(false, 'No se pudo crear la cuenta.');
    }

    $userId = $pdo->lastInsertId();

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id' => $userId,
        'nickname' => $nickname,
        'avatar_id' => $avatar
    ];

    respond(true, 'Cuenta creada correctamente.', [
        'user' => $_SESSION['user']
    ]);
}

// ========================================
// LOGIN
// ========================================

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    $nickname = trim($_POST['nickname'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($nickname === '' || $password === '') {
        respond(false, 'Completa todos los campos.');
    }

    $stmt = $pdo->prepare(
        "SELECT id, nickname, password_hash, avatar_id,
                failed_login_attempts, locked_until
         FROM usuarios
         WHERE nickname = ?"
    );

    $stmt->execute([$nickname]);
    $user = $stmt->fetch();

    if (!$user) {
        respond(false, 'Nickname o contraseña incorrectos.');
    }

    // Check whether the account is locked
    if ($user['locked_until'] !== null) {

        $now = new DateTime();
        $lockedUntil = new DateTime($user['locked_until']);

        if ($now < $lockedUntil) {
            $minutes = max(1, (int) ceil(
                ($lockedUntil->getTimestamp() - $now->getTimestamp()) / 60
            ));

            respond(false, "Demasiados intentos. Inténtalo de nuevo en {$minutes} minuto(s).");
        }

        // Lock expired: reset counter
        $stmt = $pdo->prepare(
            "UPDATE usuarios
             SET failed_login_attempts = 0, locked_until = NULL
             WHERE id = ?"
        );
        $stmt->execute([$user['id']]);

        $user['failed_login_attempts'] = 0;
        $user['locked_until'] = null;
    }

    // Verify password
    if (!password_verify($password, $user['password_hash'])) {

        $attempts = (int)$user['failed_login_attempts'] + 1;

        if ($attempts >= 5) {

            $stmt = $pdo->prepare(
                "UPDATE usuarios
                 SET failed_login_attempts = 5,
                     locked_until = DATE_ADD(NOW(), INTERVAL 5 MINUTE)
                 WHERE id = ?"
            );

            $stmt->execute([$user['id']]);

            respond(false, 'Demasiados intentos. Tu cuenta está bloqueada durante 5 minutos.');
        }

        $stmt = $pdo->prepare(
            "UPDATE usuarios
             SET failed_login_attempts = ?
             WHERE id = ?"
        );

        $stmt->execute([$attempts, $user['id']]);

        respond(false, 'Nickname o contraseña incorrectos.');
    }

    // Successful login: reset failed attempts
    $stmt = $pdo->prepare(
        "UPDATE usuarios
         SET failed_login_attempts = 0, locked_until = NULL
         WHERE id = ?"
    );

    $stmt->execute([$user['id']]);

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id' => $user['id'],
        'nickname' => $user['nickname'],
        'avatar_id' => $user['avatar_id']
    ];

    respond(true, 'Inicio de sesión correcto.', [
        'user' => $_SESSION['user']
    ]);
}

// ========================================
// CHECK CURRENT USER
// ========================================

if ($action === 'me' && $_SERVER['REQUEST_METHOD'] === 'GET') {

    if (!isset($_SESSION['user'])) {
        respond(false, 'No has iniciado sesión.');
    }

    respond(true, 'Usuario conectado.', [
        'user' => $_SESSION['user']
    ]);
}

// ========================================
// LOGOUT
// ========================================

if ($action === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $params['path'],
            'domain' => $params['domain'],
            'secure' => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => $params['samesite'] ?? 'Lax'
        ]);
    }

    session_destroy();

    respond(true, 'Sesión cerrada correctamente.');
}

// ========================================
// UPDATE AVATAR
// ========================================

if ($action === 'update_avatar' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    if (!isset($_SESSION['user'])) {
        respond(false, 'Debes iniciar sesión.');
    }

    $avatar = filter_var($_POST['avatar'] ?? null, FILTER_VALIDATE_INT);

    if ($avatar === false || $avatar < 1 || $avatar > 10) {
        respond(false, 'Avatar no válido.');
    }

    $stmt = $pdo->prepare(
        "UPDATE usuarios SET avatar_id = ? WHERE id = ?"
    );

    $stmt->execute([$avatar, $_SESSION['user']['id']]);

    $_SESSION['user']['avatar_id'] = $avatar;

    respond(true, 'Avatar actualizado correctamente.', [
        'user' => $_SESSION['user']
    ]);
}


// ========================================
// INVALID ACTION
// ========================================

respond(false, 'Acción no válida.');
