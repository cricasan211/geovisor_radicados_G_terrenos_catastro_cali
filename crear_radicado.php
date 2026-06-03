<?php
require_once "solo_editor.php";
require_once "conexion.php";

$mensaje = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $sql = "INSERT INTO t_radicados2 (
        radicacion,
        fecha_de_radicacion,
        ano_rad,
        mes_rad,
        predio_ref,
        id_predio_1,
        id_predio_2,
        numero_predial_nacional,
        tramite_final_a_realizar,
        solicitante,
        estado
    ) VALUES (
        :radicacion,
        :fecha_de_radicacion,
        :ano_rad,
        :mes_rad,
        :predio_ref,
        :id_predio_1,
        :id_predio_2,
        :numero_predial_nacional,
        :tramite_final_a_realizar,
        :solicitante,
        :estado
    )";

    $stmt = $pdo->prepare($sql);

    try {
        $stmt->execute([
            ":radicacion" => $_POST["radicacion"],
            ":fecha_de_radicacion" => $_POST["fecha_de_radicacion"],
            ":ano_rad" => $_POST["ano_rad"],
            ":mes_rad" => $_POST["mes_rad"],
            ":predio_ref" => $_POST["predio_ref"],
            ":id_predio_1" => $_POST["id_predio_1"],
            ":id_predio_2" => $_POST["id_predio_2"],
            ":numero_predial_nacional" => $_POST["numero_predial_nacional"],
            ":tramite_final_a_realizar" => $_POST["tramite_final_a_realizar"],
            ":solicitante" => $_POST["solicitante"],
            ":estado" => $_POST["estado"]
        ]);

        $mensaje = "Radicado guardado correctamente.";
    } catch (PDOException $e) {
        $mensaje = "Error: " . $e->getMessage();
    }
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Crear Radicado</title>
    <link rel="stylesheet" href="style.css">
</head>
<body class="form-body">

<div class="form-box">
    <h2>Crear nuevo radicado</h2>

    <form method="POST">

        <input type="text" name="radicacion" placeholder="Radicación" required>

        <input type="date" name="fecha_de_radicacion">

        <input type="number" name="ano_rad" placeholder="Año">

        <input type="number" name="mes_rad" placeholder="Mes">

        <input type="text" name="predio_ref" placeholder="Predio ref">

        <input type="text" name="id_predio_1" placeholder="ID predio 1">

        <input type="text" name="id_predio_2" placeholder="ID predio 2">

        <input type="text" name="numero_predial_nacional" placeholder="Número predial nacional" required>

        <input type="text" name="tramite_final_a_realizar" placeholder="Trámite final a realizar">

        <input type="text" name="solicitante" placeholder="Solicitante">

        <select name="estado" required>
            <option value="">Seleccione estado</option>
            <option value="POR ASIGNAR">POR ASIGNAR</option>
            <option value="ASIGNADO">ASIGNADO</option>
            <option value="RESUELTO">RESUELTO</option>
        </select>

        <button type="submit">Guardar</button>
    </form>

    <p><?php echo $mensaje; ?></p>

    <a href="mapa.php">Volver al mapa</a>
</div>

</body>
</html>