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
// CHECK LOGIN
// ========================================

if (!isset($_SESSION['user']['id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Inicia sesión para desbloquear tus recomendaciones.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$userId = (int) $_SESSION['user']['id'];

// ========================================
// CHECK IF USER HAS LIKES
// ========================================

$stmt = $pdo->prepare("
    SELECT COUNT(*)
    FROM likes
    WHERE usuario_id = ?
");

$stmt->execute([$userId]);

$totalLikes = (int) $stmt->fetchColumn();

// ========================================
// NO LIKES: SHOW NEWEST UPCOMING EVENTS
// ========================================

if ($totalLikes === 0) {

    $stmt = $pdo->prepare("
        SELECT
            e.id,
            e.titulo,
            e.id_categoria,
            c.nombre AS categoria,
            c.color AS categoria_color,
            e.fecha,
            e.hora,
            e.lugar,
            e.latitud,
            e.longitud,
            e.descripcion,
            e.imagen_url,
            e.entrada,
            e.creado_en,

            (
                SELECT JSON_ARRAYAGG(eg.nombre)
                FROM evento_etiqueta_general eeg
                INNER JOIN etiquetas_generales eg
                    ON eeg.id_etiqueta = eg.id_etiqueta
                WHERE eeg.id_evento = e.id
            ) AS etiquetas_generales,

            (
                SELECT ec.nombre
                FROM evento_etiqueta_categoria eec
                INNER JOIN etiquetas_categoria ec
                    ON eec.id_etiqueta = ec.id_etiqueta
                WHERE eec.id_evento = e.id
                LIMIT 1
            ) AS etiqueta_categoria

        FROM eventos e

        INNER JOIN categorias c
            ON e.id_categoria = c.id_categoria

        WHERE e.fecha >= CURDATE()

        ORDER BY e.creado_en DESC, e.fecha ASC

        LIMIT 12
    ");

    $stmt->execute();

    $eventos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($eventos as &$evento) {
        $evento['etiquetas_generales'] =
            $evento['etiquetas_generales']
                ? json_decode($evento['etiquetas_generales'], true)
                : [];

        if (!is_array($evento['etiquetas_generales'])) {
            $evento['etiquetas_generales'] = [];
        }
    }

    unset($evento);

    echo json_encode([
        'success' => true,
        'message' => 'Eventos recientes para descubrir.',
        'tipo' => 'nuevos',
        'eventos' => $eventos
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// ========================================
// PERSONALIZED RECOMMENDATIONS
// ========================================


$stmt = $pdo->prepare("
    SELECT
        e.id,
        e.titulo,
        e.id_categoria,
        c.nombre AS categoria,
        c.color AS categoria_color,
        e.fecha,
        e.hora,
        e.lugar,
        e.latitud,
        e.longitud,
        e.descripcion,
        e.imagen_url,
        e.entrada,
        e.creado_en,

        (
            SELECT JSON_ARRAYAGG(eg.nombre)
            FROM evento_etiqueta_general eeg
            INNER JOIN etiquetas_generales eg
                ON eeg.id_etiqueta = eg.id_etiqueta
            WHERE eeg.id_evento = e.id
        ) AS etiquetas_generales,

        (
            SELECT ec.nombre
            FROM evento_etiqueta_categoria eec
            INNER JOIN etiquetas_categoria ec
                ON eec.id_etiqueta = ec.id_etiqueta
            WHERE eec.id_evento = e.id
            LIMIT 1
        ) AS etiqueta_categoria,

        -- MAIN CATEGORY SCORE
        (
            SELECT COALESCE(SUM(preferencias.puntuacion), 0)
            FROM (
                SELECT
                    e2.id_categoria,
                    COUNT(*) AS puntuacion
                FROM likes l
                INNER JOIN eventos e2
                    ON e2.id = l.evento_id
                WHERE l.usuario_id = ?
                GROUP BY e2.id_categoria
            ) AS preferencias
            WHERE preferencias.id_categoria = e.id_categoria
        ) AS puntuacion_categoria,

        -- GENERAL TAG SCORE
        (
            SELECT COALESCE(SUM(preferencias.puntuacion), 0)
            FROM evento_etiqueta_general eeg
            INNER JOIN (
                SELECT
                    eeg2.id_etiqueta,
                    COUNT(*) AS puntuacion
                FROM likes l
                INNER JOIN evento_etiqueta_general eeg2
                    ON eeg2.id_evento = l.evento_id
                WHERE l.usuario_id = ?
                GROUP BY eeg2.id_etiqueta
            ) AS preferencias
                ON eeg.id_etiqueta = preferencias.id_etiqueta
            WHERE eeg.id_evento = e.id
        ) AS puntuacion_etiquetas_generales,

        -- CATEGORY TAG SCORE
        (
            SELECT COALESCE(SUM(preferencias.puntuacion), 0)
            FROM evento_etiqueta_categoria eec
            INNER JOIN (
                SELECT
                    eec2.id_etiqueta,
                    COUNT(*) AS puntuacion
                FROM likes l
                INNER JOIN evento_etiqueta_categoria eec2
                    ON eec2.id_evento = l.evento_id
                WHERE l.usuario_id = ?
                GROUP BY eec2.id_etiqueta
            ) AS preferencias
                ON eec.id_etiqueta = preferencias.id_etiqueta
            WHERE eec.id_evento = e.id
        ) AS puntuacion_etiquetas_categoria

    FROM eventos e

    INNER JOIN categorias c
        ON e.id_categoria = c.id_categoria

    WHERE e.fecha >= CURDATE()

    AND e.id NOT IN (
        SELECT evento_id
        FROM likes
        WHERE usuario_id = ?
    )

    HAVING
        puntuacion_categoria
        + puntuacion_etiquetas_generales
        + puntuacion_etiquetas_categoria > 0

    ORDER BY
        puntuacion_categoria
        + puntuacion_etiquetas_generales
        + puntuacion_etiquetas_categoria DESC,
        e.fecha ASC

    LIMIT 12
");

$stmt->execute([$userId, $userId, $userId, $userId]);


$eventos = $stmt->fetchAll(PDO::FETCH_ASSOC);

// ========================================
// DECODE GENERAL TAGS
// ========================================

foreach ($eventos as &$evento) {
    $evento['etiquetas_generales'] =
        $evento['etiquetas_generales']
            ? json_decode($evento['etiquetas_generales'], true)
            : [];

    if (!is_array($evento['etiquetas_generales'])) {
        $evento['etiquetas_generales'] = [];
    }
}

unset($evento);

// ========================================
// RESPONSE
// ========================================

echo json_encode([
    'success' => true,
    'message' => 'Recomendaciones personalizadas.',
    'tipo' => 'personalizadas',
    'eventos' => $eventos
], JSON_UNESCAPED_UNICODE);

?>
