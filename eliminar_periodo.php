<?php
require_once "solo_editor.php";
require_once "conexion.php";

$mensaje = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $ano = $_POST["ano"] ?? "";
    $mes = $_POST["mes"] ?? "";

    if ($ano === "") {
        $mensaje = "Debes ingresar al menos el año.";
    } else {
        if ($mes !== "") {
            $sql = "DELETE FROM t_radicados2
                    WHERE ano_rad = :ano AND mes_rad = :mes";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ":ano" => $ano,
                ":mes" => $mes
            ]);
        } else {
            $sql = "DELETE FROM t_radicados2
                    WHERE ano_rad = :ano";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([":ano" => $ano]);
        }

        $mensaje = "Registros eliminados: " . $stmt->rowCount();
    }
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Eliminar por periodo</title>
    <link rel="stylesheet" href="style.css">
</head>
<body class="form-body">

<div class="form-box">
    <h2>Eliminar radicados por periodo</h2>

    <form method="POST">
        <input type="number" name="ano" placeholder="Año, ejemplo 2024" required>
        <input type="number" name="mes" placeholder="Mes opcional, ejemplo 5">

        <button type="submit" onclick="return confirm('¿Seguro que deseas eliminar estos registros?')">
            Eliminar
        </button>
    </form>

    <p><?php echo htmlspecialchars($mensaje); ?></p>

    <a href="mapa.php">Volver al mapa</a>
</div>

</body>
</html>