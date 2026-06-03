let map = L.map('map').setView([3.4516, -76.5320], 12);

map.createPane("paneCalor");
map.getPane("paneCalor").style.zIndex = 650;
map.getPane("paneCalor").style.pointerEvents = "none";

/* ===============================
   CAPAS BASE
================================ */

let osm = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 22,
        attribution: "© OpenStreetMap"
    }
);

let satelite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        maxZoom: 22,
        attribution: "© Esri"
    }
);

osm.addTo(map);

/* ===============================
   CONTROL DE CAPAS
================================ */

let capasBase = {
    "OpenStreetMap": osm,
    "Imagen satelital": satelite
};

let controlCapas = L.control.layers(capasBase, null, {
    collapsed: false,
    position: "topright"
}).addTo(map);

/* ===============================
   VARIABLES DEL GEOVISOR
================================ */

let clusterRadicados = L.markerClusterGroup();
let capaPoligonos = null;
let capaCalor = null;
let datosActuales = null;
let chartEstado = null;
let chartTramite = null;

let capaDibujo = new L.FeatureGroup();
let datosSeleccionados = [];

map.addLayer(clusterRadicados);
map.addLayer(capaDibujo);

/* ===============================
   HERRAMIENTA DE DIBUJO
================================ */

let controlDibujo = new L.Control.Draw({
    draw: {
        polygon: true,
        rectangle: true,
        polyline: false,
        circle: false,
        marker: false,
        circlemarker: false
    },
    edit: {
        featureGroup: capaDibujo
    }
});

map.addControl(controlDibujo);

map.on(L.Draw.Event.CREATED, function(event) {
    capaDibujo.clearLayers();

    let layer = event.layer;
    capaDibujo.addLayer(layer);

    seleccionarRadicadosDentro(layer);
});

/* ===============================
   CAPAS GEOJSON EXTERNAS
================================ */

let limiteUrbano = null;
let limiteRural = null;

fetch("capas/limite4326.geojson")
    .then(response => {
        if (!response.ok) {
            throw new Error("No se pudo cargar limite4326.geojson");
        }
        return response.json();
    })
    .then(data => {
        limiteUrbano = L.geoJSON(data, {
            style: {
                color: "#ffff00",
                weight: 3,
                fillOpacity: 0
            }
        });

        limiteUrbano.addTo(map);
        controlCapas.addOverlay(limiteUrbano, "Límite urbano");
    })
    .catch(error => {
        console.error("Error cargando límite urbano:", error);
    });

fetch("capas/limiteR4326.geojson")
    .then(response => {
        if (!response.ok) {
            throw new Error("No se pudo cargar limiteR4326.geojson");
        }
        return response.json();
    })
    .then(data => {
        limiteRural = L.geoJSON(data, {
            style: {
                color: "#00ffff",
                weight: 3,
                fillOpacity: 0
            }
        });

        limiteRural.addTo(map);
        controlCapas.addOverlay(limiteRural, "Límite rural");
    })
    .catch(error => {
        console.error("Error cargando límite rural:", error);
    });

/* ===============================
   FUNCIONES GENERALES
================================ */

function colorPorEstado(estado) {
    if (estado === "POR ASIGNAR") return "red";
    if (estado === "ASIGNADO") return "orange";
    if (estado === "FINALIZADO") return "green";
    if (estado === "RESUELTO") return "green";
    return "blue";
}

function cargarDatos() {
    let estado = document.getElementById("estado").value;
    let ano = document.getElementById("ano").value;
    let mes = document.getElementById("mes").value;
    let tramite = document.getElementById("tramite").value;
    let radicacion = document.getElementById("radicacion").value;
    let predial = document.getElementById("predial").value;

    let url = `datos_radicados.php?estado=${encodeURIComponent(estado)}&ano=${encodeURIComponent(ano)}&mes=${encodeURIComponent(mes)}&tramite=${encodeURIComponent(tramite)}&radicacion=${encodeURIComponent(radicacion)}&predial=${encodeURIComponent(predial)}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            datosActuales = data;
            datosSeleccionados = [];

            clusterRadicados.clearLayers();

            if (capaPoligonos) {
                map.removeLayer(capaPoligonos);
                capaPoligonos = null;
            }

            if (capaCalor) {
                map.removeLayer(capaCalor);
                capaCalor = null;
            }

            if (document.getElementById("contadorSeleccionados")) {
                document.getElementById("contadorSeleccionados").innerText = 0;
            }

            if (document.querySelector("#tablaSeleccionados tbody")) {
                document.querySelector("#tablaSeleccionados tbody").innerHTML = "";
            }

            document.getElementById("contador").innerText = data.features.length;
            llenarTabla(data);

            capaPoligonos = L.geoJSON(data, {
                style: function(feature) {
                    return {
                        color: colorPorEstado(feature.properties.estado),
                        weight: 2,
                        fillOpacity: 0.25
                    };
                },

                onEachFeature: function(feature, layer) {
                    let p = feature.properties;
                    let botonesAdmin = "";

                    if (ROL_USUARIO === "editor") {
                        botonesAdmin = `
                            <hr>
                            <button onclick="editarEstado('${p.radicacion}')">Editar estado</button>
                            <button onclick="eliminarRadicado('${p.radicacion}')">Eliminar radicado</button>
                        `;
                    }

                    layer.bindPopup(`
                        <h3>Radicado</h3>
                        <b>Radicación:</b> ${p.radicacion ?? ""}<br>
                        <b>Fecha:</b> ${p.fecha_de_radicacion ?? ""}<br>
                        <b>Estado:</b> ${p.estado ?? ""}<br>
                        <b>Año:</b> ${p.ano_rad ?? ""}<br>
                        <b>Mes:</b> ${p.mes_rad ?? ""}<br>
                        <b>Trámite:</b> ${p.tramite_final_a_realizar ?? ""}<br>
                        <b>Solicitante:</b> ${p.solicitante ?? ""}<br>
                        <b>Predial:</b> ${p.numero_predial_nacional ?? ""}<br>
                        <b>Tipo:</b> ${p.tipo_predio ?? ""}
                        ${botonesAdmin}
                    `);

                    if (layer.getBounds) {
                        let centro = layer.getBounds().getCenter();

                        let marker = L.marker(centro, {
                            interactive: false
                        });

                        clusterRadicados.addLayer(marker);
                    }
                }
            }).addTo(map);

            if (data.features.length > 0) {
                map.fitBounds(capaPoligonos.getBounds());
            } else {
                alert("No se encontró geometría para este radicado.");
            }

            cargarGraficos();
        })
        .catch(error => {
            console.error("Error cargando datos:", error);
            alert("Error cargando datos.");
        });
}

function llenarTabla(data) {
    let tbody = document.querySelector("#tablaResultados tbody");
    tbody.innerHTML = "";

    data.features.forEach(feature => {
        let p = feature.properties;
        let fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${p.radicacion ?? ""}</td>
            <td>${p.estado ?? ""}</td>
            <td>${p.ano_rad ?? ""}</td>
            <td>${p.mes_rad ?? ""}</td>
            <td>${p.tramite_final_a_realizar ?? ""}</td>
        `;

        fila.onclick = function() {
            let capa = L.geoJSON(feature);
            map.fitBounds(capa.getBounds());
        };

        tbody.appendChild(fila);
    });
}

function obtenerCentroFeature(feature) {
    try {
        let capaTemporal = L.geoJSON(feature);
        let bounds = capaTemporal.getBounds();

        if (bounds && bounds.isValid()) {
            return bounds.getCenter();
        }
    } catch (e) {
        console.error("Error obteniendo centro:", e);
    }

    return null;
}

/* ===============================
   SELECCIÓN POR POLÍGONO
================================ */

function seleccionarRadicadosDentro(layerDibujado) {
    datosSeleccionados = [];

    if (!datosActuales || !datosActuales.features || datosActuales.features.length === 0) {
        alert("Primero debes cargar los radicados.");
        return;
    }

    if (typeof turf === "undefined") {
        alert("Turf.js no está cargado.");
        return;
    }

    let poligonoDibujado = layerDibujado.toGeoJSON();

    datosActuales.features.forEach(feature => {
        let centro = obtenerCentroFeature(feature);

        if (!centro) return;

        let punto = turf.point([centro.lng, centro.lat]);

        let estaDentro = turf.booleanPointInPolygon(
            punto,
            poligonoDibujado
        );

        if (estaDentro) {
            datosSeleccionados.push(feature);
        }
    });

    llenarTablaSeleccionados();
}

function llenarTablaSeleccionados() {
    let contador = document.getElementById("contadorSeleccionados");
    let tbody = document.querySelector("#tablaSeleccionados tbody");

    if (!contador || !tbody) {
        console.warn("No existe la tabla de seleccionados en map.php.");
        return;
    }

    contador.innerText = datosSeleccionados.length;
    tbody.innerHTML = "";

    datosSeleccionados.forEach(feature => {
        let p = feature.properties;
        let fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${p.radicacion ?? ""}</td>
            <td>${p.estado ?? ""}</td>
            <td>${p.tramite_final_a_realizar ?? ""}</td>
        `;

        fila.onclick = function() {
            let capa = L.geoJSON(feature);
            map.fitBounds(capa.getBounds());
        };

        tbody.appendChild(fila);
    });
}

function descargarArchivo(nombre, contenido, tipo) {
    let blob = new Blob([contenido], { type: tipo });
    let url = URL.createObjectURL(blob);

    let enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();

    URL.revokeObjectURL(url);
}

function exportarSeleccionJSON() {
    if (datosSeleccionados.length === 0) {
        alert("No hay datos seleccionados.");
        return;
    }

    let geojson = {
        type: "FeatureCollection",
        features: datosSeleccionados
    };

    descargarArchivo(
        "radicados_seleccionados.geojson",
        JSON.stringify(geojson, null, 2),
        "application/json"
    );
}

function exportarSeleccionTXT() {
    if (datosSeleccionados.length === 0) {
        alert("No hay datos seleccionados.");
        return;
    }

    let texto = "Radicación\tEstado\tTrámite\tPredial\tSolicitante\n";

    datosSeleccionados.forEach(feature => {
        let p = feature.properties;

        texto += `${p.radicacion ?? ""}\t${p.estado ?? ""}\t${p.tramite_final_a_realizar ?? ""}\t${p.numero_predial_nacional ?? ""}\t${p.solicitante ?? ""}\n`;
    });

    descargarArchivo(
        "radicados_seleccionados.txt",
        texto,
        "text/plain"
    );
}

function exportarSeleccionKML() {
    if (datosSeleccionados.length === 0) {
        alert("No hay datos seleccionados.");
        return;
    }

    let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
<name>Radicados seleccionados</name>
`;

    datosSeleccionados.forEach(feature => {
        let p = feature.properties;
        let centro = obtenerCentroFeature(feature);

        if (!centro) return;

        kml += `
<Placemark>
    <name>${p.radicacion ?? ""}</name>
    <description>
        Estado: ${p.estado ?? ""}
        Trámite: ${p.tramite_final_a_realizar ?? ""}
        Predial: ${p.numero_predial_nacional ?? ""}
        Solicitante: ${p.solicitante ?? ""}
    </description>
    <Point>
        <coordinates>${centro.lng},${centro.lat},0</coordinates>
    </Point>
</Placemark>
`;
    });

    kml += `
</Document>
</kml>`;

    descargarArchivo(
        "radicados_seleccionados.kml",
        kml,
        "application/vnd.google-earth.kml+xml"
    );
}

function activarSeleccionPoligono() {
    let drawer = new L.Draw.Polygon(map, {
        allowIntersection: false,
        showArea: true,
        shapeOptions: {
            color: "#2563eb",
            weight: 3,
            fillOpacity: 0.15
        }
    });

    drawer.enable();
}

function limpiarSeleccionPoligono() {
    capaDibujo.clearLayers();
    datosSeleccionados = [];

    let contador = document.getElementById("contadorSeleccionados");
    let tbody = document.querySelector("#tablaSeleccionados tbody");

    if (contador) contador.innerText = 0;
    if (tbody) tbody.innerHTML = "";
}


/* ===============================
   MAPA DE CALOR
================================ */

function activarMapaCalor() {
    if (typeof L.heatLayer !== "function") {
        alert("leaflet-heat no cargó correctamente.");
        return;
    }

    if (!datosActuales || !datosActuales.features || datosActuales.features.length === 0) {
        alert("Primero debes consultar datos con geometría.");
        return;
    }

    if (capaCalor) {
        map.removeLayer(capaCalor);
        capaCalor = null;
    }

    let puntosCalor = [];

    datosActuales.features.forEach(feature => {
        let centro = obtenerCentroFeature(feature);

        if (centro) {
            puntosCalor.push([
                centro.lat,
                centro.lng,
                0.8
            ]);
        }
    });

    if (puntosCalor.length === 0) {
        alert("No se pudieron generar puntos para el mapa de calor.");
        return;
    }

    capaCalor = L.heatLayer(puntosCalor, {
        pane: "paneCalor",
        radius: 35,
        blur: 25,
        maxZoom: 22,
        max: 1,
        minOpacity: 0.6,
        gradient: {
            0.2: "blue",
            0.4: "cyan",
            0.6: "lime",
            0.8: "yellow",
            1.0: "red"
        }
    }).addTo(map);

    map.fitBounds(L.latLngBounds(puntosCalor.map(p => [p[0], p[1]])));
}

function desactivarMapaCalor() {
    if (capaCalor) {
        map.removeLayer(capaCalor);
        capaCalor = null;
    }
}

/* ===============================
   FILTROS
================================ */

function limpiarFiltros() {
    document.getElementById("estado").value = "";
    document.getElementById("ano").value = "";
    document.getElementById("mes").value = "";
    document.getElementById("tramite").value = "";
    document.getElementById("radicacion").value = "";
    document.getElementById("predial").value = "";

    cargarDatos();
}

/* ===============================
   EDITAR Y ELIMINAR
================================ */

function editarEstado(radicacion) {
    let nuevoEstado = prompt("Nuevo estado: POR ASIGNAR, ASIGNADO, FINALIZADO o RESUELTO");

    if (!nuevoEstado) return;

    fetch("editar_estado.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `radicacion=${encodeURIComponent(radicacion)}&estado=${encodeURIComponent(nuevoEstado)}`
    })
    .then(r => r.text())
    .then(resp => {
        alert(resp);
        cargarDatos();
    });
}

function eliminarRadicado(radicacion) {
    if (!confirm("¿Seguro que deseas eliminar este radicado?")) return;

    fetch("eliminar_radicado.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `radicacion=${encodeURIComponent(radicacion)}`
    })
    .then(r => r.text())
    .then(resp => {
        alert(resp);
        cargarDatos();
    });
}



/* ===============================
   GRÁFICOS
================================ */

function cargarGraficos() {
    if (typeof Chart === "undefined") {
        console.warn("Chart.js no está cargado. Se omiten los gráficos.");
        return;
    }

    fetch("estadisticas.php")
        .then(r => r.json())
        .then(data => {
            let estados = data.por_estado.map(x => x.estado);
            let valoresEstado = data.por_estado.map(x => x.cantidad);

            let tramites = data.por_tramite.map(x => x.tramite);
            let valoresTramite = data.por_tramite.map(x => x.cantidad);

            if (chartEstado) chartEstado.destroy();
            if (chartTramite) chartTramite.destroy();

            chartEstado = new Chart(document.getElementById("graficoEstado"), {
                type: "bar",
                data: {
                    labels: estados,
                    datasets: [{
                        label: "Radicados por estado",
                        data: valoresEstado
                    }]
                }
            });

            chartTramite = new Chart(document.getElementById("graficoTramite"), {
                type: "pie",
                data: {
                    labels: tramites,
                    datasets: [{
                        label: "Radicados por trámite",
                        data: valoresTramite
                    }]
                }
            });
        })
        .catch(error => {
            console.error("Error cargando gráficos:", error);
        });
}

/* ===============================
   FUNCIONES GLOBALES
================================ */

window.cargarDatos = cargarDatos;
window.limpiarFiltros = limpiarFiltros;
window.editarEstado = editarEstado;
window.eliminarRadicado = eliminarRadicado;
window.activarMapaCalor = activarMapaCalor;
window.desactivarMapaCalor = desactivarMapaCalor;

window.exportarSeleccionJSON = exportarSeleccionJSON;
window.exportarSeleccionTXT = exportarSeleccionTXT;
window.exportarSeleccionKML = exportarSeleccionKML;

window.activarSeleccionPoligono = activarSeleccionPoligono;
window.limpiarSeleccionPoligono = limpiarSeleccionPoligono;

/* ===============================
   CARGA INICIAL
================================ */

const params = new URLSearchParams(window.location.search);
const radicacionUrl = params.get("radicacion");

if (radicacionUrl) {
    document.getElementById("radicacion").value = radicacionUrl;
}

cargarDatos();