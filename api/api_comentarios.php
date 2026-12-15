<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';

// ========================================
// SESSION CONFIGURATION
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
// API CONFIGURATION
// ========================================

$action = $_GET['action'] ?? '';

function respond($success, $message, $data = []) {
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data), JSON_UNESCAPED_UNICODE);

    exit;
}

function requireLogin() {
    if (!isset($_SESSION['user'])) {
        http_response_code(401);
        respond(false, 'Debes iniciar sesión.');
    }
}

// ========================================
// filter function
// ========================================
function normalizarTexto($texto) {
    $texto = mb_strtolower($texto, 'UTF-8');

    // Remove accents
    $texto = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $texto);

    // Replace punctuation and symbols with spaces
    $texto = preg_replace('/[^a-z0-9]+/', ' ', $texto);

    // Normalize whitespace
    $texto = trim(preg_replace('/\s+/', ' ', $texto));

    return $texto;
}

function contieneMalasPalabras($comentario) {
    $rutaArchivo = __DIR__ . '/badwords_es.json';

    if (!file_exists($rutaArchivo)) {
        error_log('Badwords JSON file not found.');
        return false;
    }

    $contenido = file_get_contents($rutaArchivo);
    $lista = json_decode($contenido, true);

    if (!isset($lista['palabras']) || !is_array($lista['palabras'])) {
        error_log('Badwords JSON file is invalid.');
        return false;
    }

    $comentarioNormalizado = ' ' . normalizarTexto($comentario) . ' ';

    foreach ($lista['palabras'] as $palabra) {
        $palabraNormalizada = normalizarTexto($palabra);

        if ($palabraNormalizada === '') {
            continue;
        }

        $palabraBuscada = ' ' . $palabraNormalizada . ' ';

        if (strpos($comentarioNormalizado, $palabraBuscada) !== false) {
            return true;
        }
    }

    return false;
}


// ========================================
// GET COMMENTS
// ========================================

if ($action === 'get' && $_SERVER['REQUEST_METHOD'] === 'GET') {

    $eventoId = filter_var(
        $_GET['evento_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$eventoId || $eventoId < 1) {
        http_response_code(400);
        respond(false, 'ID de evento no válido.');
    }

    $stmt = $pdo->prepare(
        "SELECT
            c.id,
            c.usuario_id,
            c.evento_id,
            c.comentario,
            c.comentario_padre_id,
            c.created_at,
            u.nickname,
            u.avatar_id
         FROM comentarios c
         INNER JOIN usuarios u ON c.usuario_id = u.id
         WHERE c.evento_id = ?
         ORDER BY c.created_at ASC, c.id ASC"
    );

    $stmt->execute([$eventoId]);

    respond(true, 'Comentarios obtenidos correctamente.', [
        'comentarios' => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);
}

// ========================================
// ADD COMMENT OR REPLY
// ========================================

if ($action === 'add' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    requireLogin();

    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        http_response_code(400);
        respond(false, 'Datos inválidos.');
    }
    
        // Honeypot spam protection
    $honeypot = trim((string)($data['website'] ?? ''));

    if ($honeypot !== '') {
        http_response_code(400);
        respond(false, 'Solicitud no válida.');
    }

    $eventoId = filter_var(
        $data['evento_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $comentario = trim($data['comentario'] ?? '');

    // 2-minute cooldown per user for comments and replies
$stmt = $pdo->prepare(
    "SELECT TIMESTAMPDIFF(SECOND, created_at, NOW()) AS segundos
     FROM comentarios
     WHERE usuario_id = ?
     ORDER BY created_at DESC, id DESC
     LIMIT 1"
);

$stmt->execute([$_SESSION['user']['id']]);

$ultimoComentario = $stmt->fetch(PDO::FETCH_ASSOC);

if ($ultimoComentario) {
    $segundosTranscurridos = (int)$ultimoComentario['segundos'];

    if ($segundosTranscurridos < 120) {
        $tiempoRestante = 120 - $segundosTranscurridos;

        http_response_code(429);

        respond(false,
            "Debes esperar {$tiempoRestante} segundos antes de publicar otro comentario."
        );
    }
}

    $parentId = isset($data['comentario_padre_id'])
        ? filter_var($data['comentario_padre_id'], FILTER_VALIDATE_INT)
        : null;

    if (!$eventoId || $eventoId < 1) {
        http_response_code(400);
        respond(false, 'ID de evento no válido.');
    }

    if ($comentario === '' || strlen($comentario) > 5000) {
        http_response_code(400);
        respond(false, 'El comentario no puede estar vacío y debe tener máximo 5000 caracteres.');
    }

    // Family-friendly content filter
if (contieneMalasPalabras($comentario)) {
    http_response_code(400);

    respond(false,
        'Tu comentario contiene palabras no permitidas. Por favor, mantén un lenguaje respetuoso.'
    );
}

    // If replying, verify that the parent belongs to the same event
    if ($parentId !== null) {

        if (!$parentId || $parentId < 1) {
            http_response_code(400);
            respond(false, 'Comentario original no válido.');
        }

        $stmt = $pdo->prepare(
            "SELECT id FROM comentarios
             WHERE id = ? AND evento_id = ?"
        );

        $stmt->execute([$parentId, $eventoId]);

        if (!$stmt->fetch()) {
            http_response_code(404);
            respond(false, 'El comentario al que intentas responder no existe.');
        }
    }

    $stmt = $pdo->prepare(
        "INSERT INTO comentarios (
            usuario_id,
            evento_id,
            comentario,
            comentario_padre_id
        ) VALUES (?, ?, ?, ?)"
    );

    $stmt->execute([
        $_SESSION['user']['id'],
        $eventoId,
        $comentario,
        $parentId
    ]);

    respond(true, 'Comentario publicado correctamente.', [
        'id' => $pdo->lastInsertId()
    ]);
}


/* ========================================
   REPORT COMMENT
======================================== */

if ($action === 'report' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    requireLogin();

    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        http_response_code(400);
        respond(false, 'Datos inválidos.');
    }

    $commentId = filter_var(
        $data['comentario_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $motivo = trim($data['motivo'] ?? '');
    $descripcion = trim($data['descripcion'] ?? '');

    $motivosPermitidos = [
        'Spam',
        'Acoso',
        'Contenido ofensivo',
        'Información falsa',
        'Otro'
    ];

    if (!$commentId || $commentId < 1) {
        http_response_code(400);
        respond(false, 'ID de comentario no válido.');
    }

    if (!in_array($motivo, $motivosPermitidos, true)) {
        http_response_code(400);
        respond(false, 'Motivo de reporte no válido.');
    }

    if (mb_strlen($descripcion) > 1000) {
        http_response_code(400);
        respond(false, 'La descripción es demasiado larga.');
    }

    // Verify that the comment exists
    $stmt = $pdo->prepare(
        "SELECT id FROM comentarios WHERE id = ?"
    );

    $stmt->execute([$commentId]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        respond(false, 'El comentario no existe.');
    }

    // Save the report
    try {
        $stmt = $pdo->prepare(
            "INSERT INTO reportes_comentarios
                (comentario_id, usuario_id, motivo, descripcion)
             VALUES (?, ?, ?, ?)"
        );

        $stmt->execute([
            $commentId,
            $_SESSION['user']['id'],
            $motivo,
            $descripcion !== '' ? $descripcion : null
        ]);

    } catch (PDOException $error) {
        if ($error->getCode() === '23000') {
            http_response_code(409);
            respond(false, 'Ya has reportado este comentario.');
        }

        throw $error;
    }

    respond(true, 'Reporte enviado correctamente.');
}



// ========================================
// DELETE OWN COMMENT
// ========================================

if ($action === 'delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {

    requireLogin();

    $data = json_decode(file_get_contents('php://input'), true);

    $commentId = filter_var(
        $data['comentario_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$commentId || $commentId < 1) {
        http_response_code(400);
        respond(false, 'ID de comentario no válido.');
    }

    $stmt = $pdo->prepare(
        "DELETE FROM comentarios
         WHERE id = ? AND usuario_id = ?"
    );

    $stmt->execute([
        $commentId,
        $_SESSION['user']['id']
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        respond(false, 'Comentario no encontrado o no tienes permiso para eliminarlo.');
    }

    respond(true, 'Comentario eliminado correctamente.');
}

// ========================================
// INVALID ACTION
// ========================================

http_response_code(400);
respond(false, 'Acción no válida.');
