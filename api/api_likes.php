<?php

header('Content-Type: application/json; charset=utf-8');

require_once 'db.php';

// ========================================
// SESSION
// ========================================

$sessionLifetime = 60 * 60 * 24 * 30;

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
// RESPONSE
// ========================================

function respond($success, $message, $data = []) {
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data));

    exit;
}

$action = $_GET['action'] ?? '';

// ========================================
// CHECK LOGIN
// ========================================

if (!isset($_SESSION['user'])) {
    respond(false, 'Debes iniciar sesión para realizar esta acción.');
}

$userId = $_SESSION['user']['id'];

// ========================================
// LIKE EVENT
// ========================================

if ($action === 'like' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    $eventId = filter_var($_POST['evento_id'] ?? null, FILTER_VALIDATE_INT);

    if (!$eventId || $eventId < 1) {
        respond(false, 'Evento no válido.');
    }

    // Check if event exists
    $stmt = $pdo->prepare(
        "SELECT id FROM eventos WHERE id = ?"
    );

    $stmt->execute([$eventId]);

    if (!$stmt->fetch()) {
        respond(false, 'El evento no existe.');
    }

    // Add like (duplicate likes are ignored)
    $stmt = $pdo->prepare(
        "INSERT IGNORE INTO likes (usuario_id, evento_id)
         VALUES (?, ?)"
    );

    $stmt->execute([$userId, $eventId]);

    respond(true, 'Evento añadido a favoritos.');
}

// ========================================
// UNLIKE EVENT
// ========================================

if ($action === 'unlike' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    $eventId = filter_var($_POST['evento_id'] ?? null, FILTER_VALIDATE_INT);

    if (!$eventId || $eventId < 1) {
        respond(false, 'Evento no válido.');
    }

    $stmt = $pdo->prepare(
        "DELETE FROM likes
         WHERE usuario_id = ? AND evento_id = ?"
    );

    $stmt->execute([$userId, $eventId]);

    respond(true, 'Evento eliminado de favoritos.');
}

// ========================================
// GET LIKED EVENTS
// ========================================

// ========================================
// GET LIKED EVENTS
// ========================================

if ($action === 'my_likes' && $_SERVER['REQUEST_METHOD'] === 'GET') {

    $stmt = $pdo->prepare(
        "SELECT
            e.*,
            c.nombre AS categoria,
            c.color AS categoria_color,
            l.created_at AS liked_at
         FROM likes l
         INNER JOIN eventos e
            ON e.id = l.evento_id
         INNER JOIN categorias c
            ON e.id_categoria = c.id_categoria
         WHERE l.usuario_id = ?
         ORDER BY l.created_at DESC"
    );

    $stmt->execute([$userId]);

    $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

    respond(true, 'Favoritos obtenidos correctamente.', [
        'events' => $events
    ]);
}
// ========================================
// GET LIKE COUNTS
// ========================================

if ($action === 'counts' && $_SERVER['REQUEST_METHOD'] === 'GET') {

    $stmt = $pdo->query(
        "SELECT evento_id, COUNT(*) AS total
         FROM likes
         GROUP BY evento_id"
    );

    respond(true, 'Contadores obtenidos correctamente.', [
        'counts' => $stmt->fetchAll()
    ]);
}

// ========================================
// CHECK USER LIKES
// ========================================

if ($action === 'status' && $_SERVER['REQUEST_METHOD'] === 'GET') {

    $eventId = filter_var($_GET['evento_id'] ?? null, FILTER_VALIDATE_INT);

    if (!$eventId || $eventId < 1) {
        respond(false, 'Evento no válido.');
    }

    $stmt = $pdo->prepare(
        "SELECT id FROM likes
         WHERE usuario_id = ? AND evento_id = ?"
    );

    $stmt->execute([$userId, $eventId]);

    respond(true, 'Estado obtenido.', [
        'liked' => (bool)$stmt->fetch()
    ]);
}

// ========================================
// INVALID ACTION
// ========================================

respond(false, 'Acción no válida.');
