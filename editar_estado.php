<?php
require_once "solo_editor.php";
require_once "conexion.php";

$radicacion = $_POST["radicacion"] ?? "";
$estado = $_POST["estado"] ?? "";

$estados_validos = ["POR ASIGNAR", "ASIGNADO", "RESUELTO"];

if ($radicacion === "" || !in_array($estado, $estados_validos)) {
    die("Datos inválidos.");
}

$sql = "UPDATE t_radicados2
        SET estado = :estado
        WHERE radicacion::text = :radicacion";

$stmt = $pdo->prepare($sql);
$stmt->execute([
    ":estado" => $estado,
    ":radicacion" => $radicacion
]);

echo "Estado actualizado correctamente.";
?>