<?php
session_start();

header("Access-Control-Allow-Origin: http://localhost:8080");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

// ========================================
// LOGIN
// ========================================

if ($method === 'POST') {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Datos inválidos']);
        exit;
    }

    if (isset($data['usuario'])) {

        $stmt = $pdo->prepare("
            SELECT id_admin, usuario, password_hash
            FROM administradores
            WHERE usuario = :usuario
        ");

        $stmt->execute([':usuario' => $data['usuario']]);

        $admin = $stmt->fetch();

        if ($admin && password_verify(
            $data['contrasena'] ?? '',
            $admin['password_hash']
        )) {

            session_regenerate_id(true);

            $_SESSION['admin_id'] = $admin['id_admin'];
            $_SESSION['admin_usuario'] = $admin['usuario'];

            echo json_encode([
                'success' => true,
                'message' => 'Inicio de sesión correcto'
            ]);

        } else {

            http_response_code(401);

            echo json_encode([
                'success' => false,
                'message' => 'Usuario o contraseña incorrectos'
            ]);
        }

        exit;
    }

    // ========================================
    // ADMIN ACTIONS
    // ========================================

    if (!isset($_SESSION['admin_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'No autorizado']);
        exit;
    }

    $action = $data['action'] ?? '';
    
    // ========================================
    // COMMENT MODERATION
    // ========================================

    if (in_array($action, ['review_report', 'dismiss_report', 'delete_comment'], true)) {

        try {

            // REVIEW OR DISMISS REPORT
            if ($action === 'review_report' || $action === 'dismiss_report') {

                $reportId = filter_var(
                    $data['reporte_id'] ?? null,
                    FILTER_VALIDATE_INT
                );

                if (!$reportId || $reportId < 1) {
                    http_response_code(400);
                    echo json_encode(['error' => 'ID de reporte inválido']);
                    exit;
                }

                $newStatus = $action === 'review_report'
                    ? 'revisado'
                    : 'descartado';

                $stmt = $pdo->prepare("
                    UPDATE reportes_comentarios
                    SET estado = ?
                    WHERE id = ?
                    AND estado = 'pendiente'
                ");

                $stmt->execute([$newStatus, $reportId]);

                if ($stmt->rowCount() === 0) {
                    http_response_code(404);
                    echo json_encode([
                        'success' => false,
                        'error' => 'Reporte no encontrado o ya revisado'
                    ]);
                    exit;
                }

                echo json_encode([
                    'success' => true,
                    'message' => 'Reporte actualizado correctamente'
                ]);

                exit;
            }

            // DELETE REPORTED COMMENT
            if ($action === 'delete_comment') {

                $commentId = filter_var(
                    $data['comentario_id'] ?? null,
                    FILTER_VALIDATE_INT
                );

                if (!$commentId || $commentId < 1) {
                    http_response_code(400);
                    echo json_encode([
                        'error' => 'ID de comentario inválido'
                    ]);
                    exit;
                }

                $stmt = $pdo->prepare("
                    DELETE FROM comentarios
                    WHERE id = ?
                ");

                $stmt->execute([$commentId]);

                if ($stmt->rowCount() === 0) {
                    http_response_code(404);
                    echo json_encode([
                        'success' => false,
                        'error' => 'Comentario no encontrado'
                    ]);
                    exit;
                }

                echo json_encode([
                    'success' => true,
                    'message' => 'Comentario eliminado correctamente'
                ]);

                exit;
            }

        } catch (PDOException $e) {

            http_response_code(500);

            echo json_encode([
                'success' => false,
                'error' => 'Error al moderar el comentario'
            ]);

            exit;
        }
    }

    $idPropuesta = filter_var(
        $data['id_propuesta'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$idPropuesta || $idPropuesta < 1) {
        http_response_code(400);
        echo json_encode(['error' => 'ID de propuesta inválido']);
        exit;
    }

    try {

        // ========================================
        // REJECT PROPOSAL
        // ========================================

        if ($action === 'reject') {

            $motivo = trim($data['motivo'] ?? '');

            $stmt = $pdo->prepare("
                UPDATE propuestas_eventos
                SET estado = 'rechazado',
                    revisado_en = CURRENT_TIMESTAMP,
                    revisado_por = :admin,
                    motivo_rechazo = :motivo
                WHERE id_propuesta = :id
                  AND estado = 'pendiente'
            ");

            $stmt->execute([
                ':admin' => $_SESSION['admin_id'],
                ':motivo' => $motivo ?: null,
                ':id' => $idPropuesta
            ]);

            if ($stmt->rowCount() === 0) {
                http_response_code(409);
                echo json_encode([
                    'error' => 'La propuesta no existe o ya fue revisada'
                ]);
                exit;
            }

            echo json_encode([
                'success' => true,
                'message' => 'Propuesta rechazada'
            ]);

            exit;
        }

        // ========================================
        // APPROVE PROPOSAL
        // ========================================

        if ($action === 'approve') {

            $pdo->beginTransaction();

            // Get proposal and lock it
            $stmt = $pdo->prepare("
                SELECT *
                FROM propuestas_eventos
                WHERE id_propuesta = :id
                FOR UPDATE
            ");

            $stmt->execute([':id' => $idPropuesta]);

            $propuesta = $stmt->fetch();

            if (!$propuesta || $propuesta['estado'] !== 'pendiente') {
                throw new Exception(
                    'La propuesta no existe o ya fue revisada'
                );
            }

            // Find category
            $stmt = $pdo->prepare("
                SELECT id_categoria
                FROM categorias
                WHERE nombre = :nombre
            ");

            $stmt->execute([
                ':nombre' => $propuesta['categoria']
            ]);

            $categoria = $stmt->fetch();

            if (!$categoria) {
                throw new Exception(
                    'La categoría no existe en la base de datos'
                );
            }

            $idCategoria = $categoria['id_categoria'];

            // Create public event
                     $imagenUrl = $propuesta['imagen_url'] ?? '';

            $stmt = $pdo->prepare("
                INSERT INTO eventos (
                    titulo,
                    fecha,
                    hora,
                    lugar,
                    descripcion,
                    imagen_url,
                    entrada,
                    id_categoria
                ) VALUES (
                    :titulo,
                    :fecha,
                    :hora,
                    :lugar,
                    :descripcion,
                    :imagen_url,
                    :entrada,
                    :categoria
                )
            ");

            $stmt->execute([
                ':titulo' => $propuesta['titulo'],
                ':fecha' => $propuesta['fecha'],
                ':hora' => $propuesta['hora'],
                ':lugar' => $propuesta['lugar'],
                ':descripcion' => $propuesta['descripcion'],
                ':imagen_url' => $imagenUrl,
                ':entrada' => $propuesta['entrada'],
                ':categoria' => $idCategoria
            ]);

            $idEvento = $pdo->lastInsertId();

            // Normalize tag names
            $normalize = function ($name) {
                $name = trim($name);

                return function_exists('mb_strtolower')
                    ? mb_strtolower($name, 'UTF-8')
                    : strtolower($name);
            };

            // ========================================
            // GENERAL TAGS
            // ========================================

            $tagsGenerales = json_decode(
                $propuesta['etiquetas_generales'] ?? '[]',
                true
            );

            if (!is_array($tagsGenerales) || count($tagsGenerales) > 3) {
                throw new Exception('Etiquetas generales inválidas');
            }

            foreach ($tagsGenerales as $tag) {

                $nombre = trim($tag);

                if ($nombre === '') {
                    continue;
                }

                $normalizado = $normalize($nombre);

                $stmt = $pdo->prepare("
                    SELECT id_etiqueta
                    FROM etiquetas_generales
                    WHERE nombre_normalizado = :nombre
                ");

                $stmt->execute([':nombre' => $normalizado]);

                $etiqueta = $stmt->fetch();

                if ($etiqueta) {
                    $idEtiqueta = $etiqueta['id_etiqueta'];
                } else {

                    $stmt = $pdo->prepare("
                        INSERT INTO etiquetas_generales (
                            nombre,
                            nombre_normalizado
                        ) VALUES (:nombre, :normalizado)
                    ");

                    $stmt->execute([
                        ':nombre' => $nombre,
                        ':normalizado' => $normalizado
                    ]);

                    $idEtiqueta = $pdo->lastInsertId();
                }

                $stmt = $pdo->prepare("
                    INSERT INTO evento_etiqueta_general (
                        id_evento,
                        id_etiqueta
                    ) VALUES (:evento, :etiqueta)
                ");

                $stmt->execute([
                    ':evento' => $idEvento,
                    ':etiqueta' => $idEtiqueta
                ]);
            }

            // ========================================
            // CATEGORY TAG
            // ========================================

            $nombreCategoria = trim(
                $propuesta['etiqueta_categoria'] ?? ''
            );

            if ($nombreCategoria !== '') {

                $normalizado = $normalize($nombreCategoria);

                $stmt = $pdo->prepare("
                    SELECT id_etiqueta
                    FROM etiquetas_categoria
                    WHERE id_categoria = :categoria
                    AND nombre_normalizado = :nombre
                ");

                $stmt->execute([
                    ':categoria' => $idCategoria,
                    ':nombre' => $normalizado
                ]);

                $etiqueta = $stmt->fetch();

                if ($etiqueta) {
                    $idEtiqueta = $etiqueta['id_etiqueta'];
                } else {

                    $stmt = $pdo->prepare("
                        INSERT INTO etiquetas_categoria (
                            id_categoria,
                            nombre,
                            nombre_normalizado
                        ) VALUES (
                            :categoria,
                            :nombre,
                            :normalizado
                        )
                    ");

                    $stmt->execute([
                        ':categoria' => $idCategoria,
                        ':nombre' => $nombreCategoria,
                        ':normalizado' => $normalizado
                    ]);

                    $idEtiqueta = $pdo->lastInsertId();
                }

                $stmt = $pdo->prepare("
                    INSERT INTO evento_etiqueta_categoria (
                        id_evento,
                        id_etiqueta
                    ) VALUES (:evento, :etiqueta)
                ");

                $stmt->execute([
                    ':evento' => $idEvento,
                    ':etiqueta' => $idEtiqueta
                ]);
            }

            // Mark proposal as approved
            $stmt = $pdo->prepare("
                UPDATE propuestas_eventos
                SET estado = 'aprobado',
                    revisado_en = CURRENT_TIMESTAMP,
                    revisado_por = :admin
                WHERE id_propuesta = :id
            ");

            $stmt->execute([
                ':admin' => $_SESSION['admin_id'],
                ':id' => $idPropuesta
            ]);

            $pdo->commit();

            echo json_encode([
                'success' => true,
                'message' => 'Evento aprobado y publicado',
                'id_evento' => $idEvento
            ]);

            exit;
        }

        http_response_code(400);

        echo json_encode([
            'error' => 'Acción no válida'
        ]);

    } catch (Throwable $e) {

        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => $e->getMessage()
        ]);
    }

    exit;
}


// ========================================
// GET ADMIN DATA
// ========================================

if ($method === 'GET') {

    if (!isset($_SESSION['admin_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'No autorizado']);
        exit;
    }

    try {

        $action = $_GET['action'] ?? 'proposals';

        // ========================================
        // GET PENDING PROPOSALS
        // ========================================

        if ($action === 'proposals') {

            $stmt = $pdo->prepare("
                SELECT *
                FROM propuestas_eventos
                WHERE estado = 'pendiente'
                ORDER BY enviado_en DESC
            ");

            $stmt->execute();

            $propuestas = $stmt->fetchAll();

            foreach ($propuestas as &$propuesta) {
                $propuesta['etiquetas_generales'] = json_decode(
                    $propuesta['etiquetas_generales'] ?? '[]',
                    true
                );
            }

            unset($propuesta);

            echo json_encode([
                'success' => true,
                'propuestas' => $propuestas
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        // ========================================
        // GET COMMENT REPORTS
        // ========================================

        if ($action === 'reports') {

            $stmt = $pdo->prepare("
                SELECT
                    r.id AS reporte_id,
                    r.comentario_id,
                    r.motivo,
                    r.descripcion,
                    r.estado,
                    r.created_at AS fecha_reporte,
                    c.comentario,
                    c.evento_id,
                    u.nickname AS reportado_por,
                    autor.nickname AS autor_comentario
                FROM reportes_comentarios r
                INNER JOIN comentarios c
                    ON r.comentario_id = c.id
                INNER JOIN usuarios u
                    ON r.usuario_id = u.id
                INNER JOIN usuarios autor
                    ON c.usuario_id = autor.id
                WHERE r.estado = 'pendiente'
                ORDER BY r.created_at DESC
            ");

            $stmt->execute();

            $reportes = $stmt->fetchAll();

            echo json_encode([
                'success' => true,
                'reportes' => $reportes
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Acción no válida'
        ]);

    } catch (PDOException $e) {

        http_response_code(500);

        echo json_encode([
            'success' => false,
            'error' => 'Error al consultar los datos'
        ]);
    }

    exit;
}
