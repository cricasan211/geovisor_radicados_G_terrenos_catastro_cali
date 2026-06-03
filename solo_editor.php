<?php
require_once "auth.php";

if ($_SESSION["rol"] !== "editor") {
    die("Acceso denegado. Solo el editor puede realizar esta acción.");
}
?>