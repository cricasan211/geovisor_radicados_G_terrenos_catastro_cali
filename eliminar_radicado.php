<?php
require_once "solo_editor.php";
require_once "conexion.php";

$radicacion = $_POST["radicacion"] ?? "";

if ($radicacion === "") {
    die("Radicación inválida.");
}

$sql = "DELETE FROM t_radicados2
        WHERE radicacion::text = :radicacion";

$stmt = $pdo->prepare($sql);
$stmt->execute([":radicacion" => $radicacion]);

echo "Radicado eliminado correctamente.";
?>