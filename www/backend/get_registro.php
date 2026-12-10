<?php
// Un registro, buscado por su id o por su clave alternativa (DNI, nº de chip...).
// Parámetros (GET): t e id, o bien t y valor.
// Devuelve el registro y los registros de otras tablas que dependen de él.
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$d = def($tabla);
$alt = $d['clave_alt'];
$registro = null;

if (isset($_GET['id'])) {
    $id = trim((string) $_GET['id']);
    $registro = buscar_por_id($tabla, $id);
    $error = 'No existe ' . articulo($tabla, true) . " con el ID $id.";
} elseif ($alt && trim((string) ($_GET['valor'] ?? '')) !== '') {
    $valor = trim((string) $_GET['valor']);
    $st = conectar()->prepare(sql_select($tabla) . " WHERE LOWER(t.$alt) = LOWER(?)");
    $st->execute([$valor]);
    $registro = $st->fetch() ?: null;
    $error = 'No existe ' . articulo($tabla, true) . ' con ' . mb_strtolower($d['campos'][$alt]['label']) . " «{$valor}».";
} else {
    responder(null, false, 'Indica el registro que quieres buscar.');
}

if (!$registro) {
    responder(null, false, $error);
}

responder([
    'registro'     => $registro,
    'dependencias' => dependencias($tabla, (int) $registro['id']),
], true, 'Datos recuperados');
