<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/db.php';
session_start();

function respondError(string $message, int $status = 400): void {
    http_response_code($status);
    echo json_encode(['success' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['user'])) {
    respondError('Debes iniciar sesión para publicar un evento.', 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respondError('Método no permitido.', 405);
}

// Multipart form fields are delivered through $_POST; JSON is supported for compatibility.
$data = $_POST;
if (!$data) {
    $json = json_decode(file_get_contents('php://input'), true);
    if (is_array($json)) $data = $json;
}

$required = ['titulo', 'categoria', 'descripcion', 'fecha', 'hora', 'lugar'];
foreach ($required as $field) {
    if (!isset($data[$field]) || trim((string)$data[$field]) === '') {
        respondError("Falta el campo: $field");
    }
}

$etiquetasGenerales = $data['etiquetasGenerales'] ?? [];
if (is_string($etiquetasGenerales)) {
    $etiquetasGenerales = json_decode($etiquetasGenerales, true);
}
if (!is_array($etiquetasGenerales) || count($etiquetasGenerales) > 3) {
    respondError('Máximo 3 etiquetas generales.');
}
$etiquetaCategoria = trim((string)($data['etiquetaCategoria'] ?? ''));
if ($etiquetaCategoria === '') $etiquetaCategoria = null;

// Validate coordinates; map location is required for newly submitted proposals.
$latitud = filter_var($data['latitud'] ?? null, FILTER_VALIDATE_FLOAT);
$longitud = filter_var($data['longitud'] ?? null, FILTER_VALIDATE_FLOAT);
if ($latitud === false || $longitud === false ||
    $latitud < -90 || $latitud > 90 || $longitud < -180 || $longitud > 180) {
    respondError('Selecciona una ubicación válida en el mapa.');
}

$imagenUrl = null;
$uploadDirectory = __DIR__ . '/../uploads/propuestas/';
$relativeDirectory = 'uploads/propuestas/';

if (isset($_FILES['imagen_evento']) && $_FILES['imagen_evento']['error'] !== UPLOAD_ERR_NO_FILE) {
    $file = $_FILES['imagen_evento'];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        respondError('Hubo un problema al subir la imagen.');
    }
    if ($file['size'] > 5 * 1024 * 1024) {
        respondError('La imagen no puede superar los 5 MB.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp'
    ];
    if (!isset($allowed[$mime])) {
        respondError('Formato no permitido. Sube una imagen JPG, PNG o WebP.');
    }

    if (!is_dir($uploadDirectory) &&
        !mkdir($uploadDirectory, 0755, true) &&
        !is_dir($uploadDirectory)) {
        respondError('No se pudo preparar la carpeta de imágenes.', 500);
    }

    $filename = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
    $destination = $uploadDirectory . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        respondError('No se pudo guardar la imagen en el servidor.', 500);
    }

    $imagenUrl = $relativeDirectory . $filename;
} else {
    // Keep compatibility with old clients that still send a direct image URL.
    $legacyImage = trim((string)($data['imagen_url'] ?? ''));
    if ($legacyImage !== '' && filter_var($legacyImage, FILTER_VALIDATE_URL)) {
        $imagenUrl = $legacyImage;
    }
}

try {
    $sql = "INSERT INTO propuestas_eventos (
        titulo, categoria, descripcion, fecha, hora, lugar, imagen_url,
        entrada, etiquetas_generales, etiqueta_categoria, latitud, longitud
    ) VALUES (
        :titulo, :categoria, :descripcion, :fecha, :hora, :lugar, :imagen_url,
        :entrada, :etiquetas_generales, :etiqueta_categoria, :latitud, :longitud
    )";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':titulo' => trim($data['titulo']),
        ':categoria' => trim($data['categoria']),
        ':descripcion' => trim($data['descripcion']),
        ':fecha' => $data['fecha'],
        ':hora' => $data['hora'],
        ':lugar' => trim($data['lugar']),
        ':imagen_url' => $imagenUrl,
        ':entrada' => $data['entrada'] ?? 'Gratuita',
        ':etiquetas_generales' => json_encode($etiquetasGenerales, JSON_UNESCAPED_UNICODE),
        ':etiqueta_categoria' => $etiquetaCategoria,
        ':latitud' => $latitud,
        ':longitud' => $longitud
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Propuesta enviada correctamente.',
        'id' => $pdo->lastInsertId(),
        'imagen_url' => $imagenUrl,
        'latitud' => $latitud,
        'longitud' => $longitud
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    // Log details server-side, avoid exposing database internals to the client.
    error_log('api_propuestas.php DB error: ' . $e->getMessage());
    respondError('No se pudo guardar la propuesta.', 500);
}
?>
