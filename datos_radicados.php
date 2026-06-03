<?php
require_once "auth.php";
require_once "conexion.php";

$estado = $_GET["estado"] ?? "";
$ano = $_GET["ano"] ?? "";
$mes = $_GET["mes"] ?? "";
$tramite = $_GET["tramite"] ?? "";
$radicacion = $_GET["radicacion"] ?? "";
$predial = $_GET["predial"] ?? "";

$sql = "
SELECT json_build_object(
    'type', 'FeatureCollection',
    'features', COALESCE(json_agg(
        json_build_object(
            'type', 'Feature',
            'geometry', ST_AsGeoJSON(ST_Transform(geom, 4326))::json,
            'properties', json_build_object(
                'radicacion', radicacion,
                'fecha_de_radicacion', fecha_de_radicacion,
                'ano_rad', ano_rad,
                'mes_rad', mes_rad,
                'predio_ref', predio_ref,
                'id_predio_1', id_predio_1,
                'id_predio_2', id_predio_2,
                'numero_predial_nacional', numero_predial_nacional,
                'tramite_final_a_realizar', tramite_final_a_realizar,
                'solicitante', solicitante,
                'estado', estado,
                'tipo_predio', tipo_predio
            )
        )
    ), '[]'::json)
) AS geojson
FROM vw_radicados_mapa
WHERE geom IS NOT NULL
";

$params = [];

if ($estado !== "") {
    $sql .= " AND estado = :estado";
    $params[":estado"] = $estado;
}

if ($ano !== "") {
    $sql .= " AND ano_rad = :ano";
    $params[":ano"] = $ano;
}

if ($mes !== "") {
    $sql .= " AND mes_rad = :mes";
    $params[":mes"] = $mes;
}

if ($tramite !== "") {
    $sql .= " AND tramite_final_a_realizar ILIKE :tramite";
    $params[":tramite"] = "%" . $tramite . "%";
}

if ($radicacion !== "") {
    $sql .= " AND radicacion::text ILIKE :radicacion";
    $params[":radicacion"] = "%" . $radicacion . "%";
}

if ($predial !== "") {
    $sql .= " AND numero_predial_nacional::text ILIKE :predial";
    $params[":predial"] = "%" . $predial . "%";
}

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

$resultado = $stmt->fetch(PDO::FETCH_ASSOC);

header("Content-Type: application/json");

echo $resultado["geojson"];
?>