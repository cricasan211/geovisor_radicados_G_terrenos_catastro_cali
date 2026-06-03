<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

$host = "localhost";
$port = "5432";
$dbname = "radicados";
$user = "user";
$password = "user";

try {
    $pdo = new PDO(
        "pgsql:host=$host;port=$port;dbname=$dbname",
        $user,
        $password
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

} catch (PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}
?>