<?php
require_once "auth.php";

$nombre = $_SESSION["nombre"] ?? "usuario";
$cargo = $_SESSION["cargo"] ?? "invitado";
$rol = $_SESSION["rol"] ?? "usuario";
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Geovisor Radicados TERRENOS Catastro_CALI</title>

    <link rel="stylesheet" href="style.css">

    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css">
    <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster/dist/MarkerCluster.css">
    <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster/dist/MarkerCluster.Default.css">
    <link rel="stylesheet" href="https://unpkg.com/leaflet-draw/dist/leaflet.draw.css">


    
    <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
    <script src="https://unpkg.com/leaflet.markercluster/dist/leaflet.markercluster.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/leaflet.heat@0.2.0/dist/leaflet-heat.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://unpkg.com/leaflet-draw/dist/leaflet.draw.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@turf/turf@6/turf.min.js"></script>
   
</head>

<body>

<header>
    <h2>Geovisor RADICADOS Terrenos Catastro Cali</h2>

    <div class="usuario-info">
        <?php echo htmlspecialchars($nombre); ?> |
        <?php echo htmlspecialchars($cargo); ?> |
        Rol: <?php echo htmlspecialchars($rol); ?> |
        <a href="logout.php">Salir</a>
    </div>
</header>

<div class="layout">

    <aside class="panel">





        <h3>Filtros</h3>

        <label>Estado</label>
        <select id="estado">
            <option value="">Todos</option>
            <option value="POR ASIGNAR">POR ASIGNAR</option>
            <option value="ASIGNADO">ASIGNADO</option>
            <option value="RESUELTO">RESUELTO</option>
        </select>

        <label>Año</label>
        <input type="number" id="ano" placeholder="Ej: 2024">

        <label>Mes</label>
        <input type="number" id="mes" placeholder="Ej: 5">

        <label>Trámite</label>
        <input type="text" id="tramite" placeholder="Trámite">

        <label>Radicación</label>
        <input type="text" id="radicacion" placeholder="Radicación">

        <label>Número predial</label>
        <input type="text" id="predial" placeholder="Número predial">

        <button onclick="cargarDatos()">Consultar</button>
        <button onclick="limpiarFiltros()">Limpiar</button>

   
        <?php if ($rol === "editor"): ?>
            <a class="btn-editor" href="crear_radicado.php">Crear radicado</a>
            <a class="btn-editor danger" href="eliminar_periodo.php">Eliminar por periodo</a>
        <?php endif; ?>

        <hr>

        <p><strong>Resultados:</strong> <span id="contador">0</span></p>
   
        <h3>Visualización espacial</h3>

     <button type="button" onclick="activarMapaCalor()">Activar mapa de calor</button>
     <button type="button" onclick="desactivarMapaCalor()">Quitar mapa de calor</button>


        <hr>

        <h3>Selección por polígono</h3>

            
        <button onclick="activarSeleccionPoligono()">Dibujar polígono de selección</button>
        <button onclick="limpiarSeleccionPoligono()">Limpiar selección</button>


        <p><strong>Seleccionados:</strong> <span id="contadorSeleccionados">0</span></p>

            <button onclick="exportarSeleccionJSON()">Exportar JSON</button>
            <button onclick="exportarSeleccionTXT()">Exportar TXT</button>
            <button onclick="exportarSeleccionKML()">Exportar KML</button>

<div class="tabla-contenedor">
    <table id="tablaSeleccionados">
        <thead>
            <tr>
                <th>Radicación</th>
                <th>Estado</th>
                <th>Trámite</th>
            </tr>
        </thead>
        <tbody></tbody>
    </table>
</div>



        <h3>Tabla de resultados</h3>

        <div class="tabla-contenedor">
            <table id="tablaResultados">
                <thead>
                    <tr>
                        <th>Radicación</th>
                        <th>Estado</th>
                        <th>Año</th>
                        <th>Mes</th>
                        <th>Trámite</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
  
        <h3>Gráficos</h3>

        <canvas id="graficoEstado"></canvas>
        <canvas id="graficoTramite"></canvas>

    </aside>

    <main>
        <div id="map"></div>
    </main>

</div>

<script>
      const ROL_USUARIO = "<?php echo htmlspecialchars($rol); ?>";
</script>

<script src="app.js"></script>

</body>
</html>