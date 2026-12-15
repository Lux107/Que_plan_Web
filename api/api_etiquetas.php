<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

require_once 'db.php';

$categoria = $_GET['categoria'] ?? '';
$busqueda = trim($_GET['q'] ?? '');

$categorias = array_values(array_filter(
    array_map('intval', explode(',', $_GET['categorias'] ?? '')),
    fn($id) => $id > 0
));

try {

    // =====================================
    // 1. FIND ORIGINAL SINGLE CATEGORY
    // =====================================

    $idCategoria = null;

    if ($categoria !== '') {
        $stmt = $pdo->prepare("
            SELECT id_categoria
            FROM categorias
            WHERE nombre = :categoria
        ");

        $stmt->execute([':categoria' => $categoria]);
        $idCategoria = $stmt->fetchColumn();
    }

    // =====================================
    // 2. ALL GENERAL TAGS
    // =====================================

    $stmt = $pdo->query("
        SELECT
            t.id_etiqueta,
            t.nombre,
            COUNT(r.id_evento) AS popularidad
        FROM etiquetas_generales t
        LEFT JOIN evento_etiqueta_general r
            ON t.id_etiqueta = r.id_etiqueta
        GROUP BY t.id_etiqueta, t.nombre
        ORDER BY popularidad DESC, t.nombre ASC
    ");

    $generales = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================
    // 3. ALL TAGS FROM SELECTED CATEGORIES
    // =====================================

    $categoriasEtiquetas = [];

    if (!empty($categorias)) {

        $placeholders = [];

        foreach ($categorias as $i => $id) {
            $placeholders[] = ":categoria$i";
        }

        $sql = "
            SELECT
                ec.id_etiqueta,
                ec.nombre,
                ec.id_categoria,
                c.nombre AS nombre_categoria,
                c.color AS color_categoria,
                COUNT(r.id_evento) AS popularidad
                FROM etiquetas_categoria ec
                INNER JOIN categorias c
                ON ec.id_categoria = c.id_categoria
            LEFT JOIN evento_etiqueta_categoria r
                ON ec.id_etiqueta = r.id_etiqueta
            WHERE ec.id_categoria IN (
                " . implode(',', $placeholders) . "
            )
            GROUP BY
                ec.id_etiqueta,
                ec.nombre,
                ec.id_categoria,
                c.nombre,
                c.color
            ORDER BY popularidad DESC, ec.nombre ASC
        ";  

        $stmt = $pdo->prepare($sql);

        $params = [];

        foreach ($categorias as $i => $id) {
            $params[":categoria$i"] = $id;
        }

        $stmt->execute($params);
        $categoriasEtiquetas = $stmt->fetchAll(PDO::FETCH_ASSOC);

    } elseif ($idCategoria) {

        // Compatibility with the original single-category request
        $stmt = $pdo->prepare("
            SELECT
                ec.id_etiqueta,
                ec.nombre,
                ec.id_categoria,
                c.nombre AS nombre_categoria
            FROM etiquetas_categoria ec
            INNER JOIN categorias c
                ON ec.id_categoria = c.id_categoria
            WHERE ec.id_categoria = :id_categoria
            ORDER BY ec.nombre ASC
        ");

        $stmt->execute([':id_categoria' => $idCategoria]);
        $categoriasEtiquetas = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =====================================
    // 4. ORIGINAL POPULAR GENERAL TAGS
    // =====================================

    $stmt = $pdo->query("
        SELECT
            t.id_etiqueta,
            t.nombre,
            COUNT(r.id_evento) AS popularidad
        FROM etiquetas_generales t
        INNER JOIN evento_etiqueta_general r
            ON t.id_etiqueta = r.id_etiqueta
        GROUP BY t.id_etiqueta, t.nombre
        ORDER BY popularidad DESC, t.nombre ASC
        LIMIT 8
    ");

    $generalesPopulares = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================
    // 5. ORIGINAL POPULAR CATEGORY TAGS
    // =====================================

    $categoriaPopulares = [];

    if ($idCategoria) {
        $stmt = $pdo->prepare("
            SELECT
                t.id_etiqueta,
                t.nombre,
                COUNT(r.id_evento) AS popularidad
            FROM etiquetas_categoria t
            INNER JOIN evento_etiqueta_categoria r
                ON t.id_etiqueta = r.id_etiqueta
            WHERE t.id_categoria = :id_categoria
            GROUP BY t.id_etiqueta, t.nombre
            ORDER BY popularidad DESC, t.nombre ASC
            LIMIT 8
        ");

        $stmt->execute([':id_categoria' => $idCategoria]);
        $categoriaPopulares = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =====================================
    // 6. ORIGINAL GENERAL TAG SEARCH
    // =====================================

    $generalesCoincidencias = [];

    if ($busqueda !== '') {
        $stmt = $pdo->prepare("
            SELECT id_etiqueta, nombre
            FROM etiquetas_generales
            WHERE nombre LIKE :busqueda
            ORDER BY nombre ASC
            LIMIT 10
        ");

        $stmt->execute([':busqueda' => "%$busqueda%"]);
        $generalesCoincidencias = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =====================================
    // 7. ORIGINAL CATEGORY TAG SEARCH
    // =====================================

    $categoriaCoincidencias = [];

    if ($busqueda !== '' && $idCategoria) {
        $stmt = $pdo->prepare("
            SELECT id_etiqueta, nombre
            FROM etiquetas_categoria
            WHERE id_categoria = :id_categoria
            AND nombre LIKE :busqueda
            ORDER BY nombre ASC
            LIMIT 10
        ");

        $stmt->execute([
            ':id_categoria' => $idCategoria,
            ':busqueda' => "%$busqueda%"
        ]);

        $categoriaCoincidencias = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =====================================
    // 8. RETURN ALL DATA
    // =====================================

    echo json_encode([
        // New fields
        'generales' => $generales,
        'categorias' => $categoriasEtiquetas,

        // Original fields kept for compatibility
        'generalesPopulares' => $generalesPopulares,
        'categoriaPopulares' => $categoriaPopulares,
        'generalesCoincidencias' => $generalesCoincidencias,
        'categoriaCoincidencias' => $categoriaCoincidencias
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'error' => 'Error al consultar las etiquetas'
    ], JSON_UNESCAPED_UNICODE);
}
