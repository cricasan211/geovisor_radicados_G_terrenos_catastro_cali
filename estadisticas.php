<?php
require_once "auth.php";
require_once "conexion.php";

$sql_total = "
SELECT COUNT(*) AS total
FROM vw_radicados_mapa
";

$sql_estado = "
SELECT
    COALESCE(NULLIF(TRIM(estado), ''), 'SIN ESTADO') AS estado,
    COUNT(*) AS cantidad
FROM vw_radicados_mapa
GROUP BY COALESCE(NULLIF(TRIM(estado), ''), 'SIN ESTADO')
ORDER BY cantidad DESC
";

$sql_tramite = "
SELECT
    COALESCE(NULLIF(TRIM(tramite_final_a_realizar), ''), 'SIN TRÁMITE') AS tramite,
    COUNT(*) AS cantidad
FROM vw_radicados_mapa
GROUP BY COALESCE(NULLIF(TRIM(tramite_final_a_realizar), ''), 'SIN TRÁMITE')
ORDER BY cantidad DESC
LIMIT 8
";

$total = $pdo->query($sql_total)->fetch(PDO::FETCH_ASSOC)["total"];

$stmt1 = $pdo->query($sql_estado);
$por_estado = $stmt1->fetchAll(PDO::FETCH_ASSOC);

$stmt2 = $pdo->query($sql_tramite);
$por_tramite = $stmt2->fetchAll(PDO::FETCH_ASSOC);

header("Content-Type: application/json");

echo json_encode([
    "total" => (int)$total,
    "por_estado" => $por_estado,
    "por_tramite" => $por_tramite
]);
?>