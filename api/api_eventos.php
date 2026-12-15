<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido.']);
    exit;
}

// =====================================
// 1. RECEIVE FILTERS
// =====================================

$categoria = $_GET['categoria'] ?? '';
$busqueda = trim($_GET['q'] ?? '');

$categorias = array_values(array_filter(
    array_map('intval', explode(',', $_GET['categorias'] ?? '')),
    fn($id) => $id > 0
));

$etiquetasGenerales = array_values(array_filter(
    array_map('intval', explode(',', $_GET['etiquetas_generales'] ?? '')),
    fn($id) => $id > 0
));

$etiquetasCategoria = array_values(array_filter(
    array_map('intval', explode(',', $_GET['etiquetas_categoria'] ?? '')),
    fn($id) => $id > 0
));

$fechaDesde = $_GET['fecha_desde'] ?? '';
$fechaHasta = $_GET['fecha_hasta'] ?? '';

$precio = $_GET['precio'] ?? 'cualquiera';
$soloFuturos = ($_GET['solo_futuros'] ?? '0') === '1';

$orden = $_GET['orden'] ?? 'fecha_asc';

// Validate date format
$fechaDesde = preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaDesde)
    ? $fechaDesde : '';

$fechaHasta = preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaHasta)
    ? $fechaHasta : '';

// =====================================
// 2. BASE QUERY
// =====================================

$sql = "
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
    WHERE 1=1
";

$params = [];

// =====================================
// 3. TEXT SEARCH
// =====================================

if ($busqueda !== '') {
    $sql .= "
        AND (
            e.titulo LIKE :titulo
            OR e.lugar LIKE :lugar
            OR e.descripcion LIKE :descripcion
        )
    ";

    $termino = "%$busqueda%";

    $params[':titulo'] = $termino;
    $params[':lugar'] = $termino;
    $params[':descripcion'] = $termino;
}

// =====================================
// 4. CATEGORY FILTERS
// =====================================

// New multiple-category filter
if (!empty($categorias)) {
    $placeholders = [];

    foreach ($categorias as $i => $id) {
        $key = ":categoria$i";
        $placeholders[] = $key;
        $params[$key] = $id;
    }

    $sql .= " AND e.id_categoria IN (" .
        implode(',', $placeholders) . ")";
}
// Original single-category filter (kept for compatibility)
elseif (!empty($categoria) && $categoria !== 'Todas') {
    $sql .= " AND c.nombre = :categoria";
    $params[':categoria'] = $categoria;
}

// =====================================
// 5. GENERAL TAGS
// Every selected tag must match
// =====================================

foreach ($etiquetasGenerales as $i => $id) {
    $key = ":general$i";

    $sql .= "
        AND EXISTS (
            SELECT 1
            FROM evento_etiqueta_general eeg
            WHERE eeg.id_evento = e.id
            AND eeg.id_etiqueta = $key
        )
    ";

    $params[$key] = $id;
}

// =====================================
// 6. CATEGORY-SPECIFIC TAGS
// Match any selected category tag
// =====================================

if (!empty($etiquetasCategoria)) {
    $placeholders = [];

    foreach ($etiquetasCategoria as $i => $id) {
        $key = ":tagCategoria$i";
        $placeholders[] = $key;
        $params[$key] = $id;
    }

    $sql .= "
        AND EXISTS (
            SELECT 1
            FROM evento_etiqueta_categoria eec
            WHERE eec.id_evento = e.id
            AND eec.id_etiqueta IN (" .
            implode(',', $placeholders) . ")
        )
    ";
}

// =====================================
// 7. DATE FILTERS
// =====================================

if ($fechaDesde !== '') {
    $sql .= " AND e.fecha >= :fechaDesde";
    $params[':fechaDesde'] = $fechaDesde;
}

if ($fechaHasta !== '') {
    $sql .= " AND e.fecha <= :fechaHasta";
    $params[':fechaHasta'] = $fechaHasta;
}

// Hide past events when requested
if ($soloFuturos) {
    $sql .= " AND e.fecha >= CURDATE()";
}

// =====================================
// 8. PRICE FILTERS
// =====================================

$entradaGratis = "
    (
        LOWER(TRIM(COALESCE(e.entrada, ''))) IN ('gratis', 'gratuita')
        OR TRIM(COALESCE(e.entrada, ''))
            REGEXP '^[^0-9]*0([.]0+)?$'
    )
";

if ($precio === 'gratis') {
    $sql .= " AND $entradaGratis";
} elseif ($precio === 'pagado') {
    $sql .= " AND NOT $entradaGratis";
}

// =====================================
// 9. PRICE SORTING
// =====================================

$precioNumerico = "
    CASE
        WHEN $entradaGratis THEN 0
        WHEN LOWER(COALESCE(e.entrada, '')) LIKE '%consumo%'
            THEN 999999
        ELSE CAST(
            REGEXP_SUBSTR(e.entrada, '[0-9]+([.][0-9]+)?')
            AS DECIMAL(10,2)
        )
    END
";

// =====================================
// 10. SORTING
// =====================================

switch ($orden) {
    case 'fecha_desc':
        $sql .= " ORDER BY e.fecha DESC, e.hora ASC";
        break;

    case 'precio_asc':
        $sql .= " ORDER BY $precioNumerico ASC, e.fecha ASC";
        break;

    case 'precio_desc':
        $sql .= " ORDER BY $precioNumerico DESC, e.fecha ASC";
        break;

    case 'fecha_asc':
    default:
        $sql .= " ORDER BY e.fecha ASC, e.hora ASC";
        break;
}

// =====================================
// 11. EXECUTE QUERY
// =====================================

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

$eventos = $stmt->fetchAll(PDO::FETCH_ASSOC);

// =====================================
// 12. PRESERVE ORIGINAL RESPONSE FORMAT
// =====================================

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

echo json_encode($eventos, JSON_UNESCAPED_UNICODE);
