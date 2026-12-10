<?php
// Búsqueda por un campo relevante (consulta y modificación).
// Parámetros (GET): t, por (clave de la búsqueda) y q (texto o fecha).
// Cada fila lleva además "etiqueta", el texto con el que se muestra en las listas.
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$campos = def($tabla)['busqueda'];

$por = $_GET['por'] ?? '';
$q = trim((string) ($_GET['q'] ?? ''));

if (!isset($campos[$por])) {
    responder(null, false, 'No se puede buscar por ese campo.');
}
if ($q === '') {
    responder(null, false, 'Escribe lo que quieres buscar.');
}

$c = $campos[$por];
if ($c['modo'] === 'fecha') {
    $where = $c['sql'] . ' = ?';
    $param = $q;
} else {
    $where = 'LOWER(' . $c['sql'] . ') LIKE LOWER(?)';
    $param = '%' . $q . '%';
}

$st = conectar()->prepare(sql_select($tabla) . ' WHERE ' . $where . orden($tabla));
$st->execute([$param]);
$filas = $st->fetchAll();

$etiquetas = opciones($tabla);
foreach ($filas as &$fila) {
    $fila['etiqueta'] = $etiquetas[$fila['id']] ?? ('#' . $fila['id']);
}
unset($fila);

responder($filas, true, count($filas) . ' resultados');
