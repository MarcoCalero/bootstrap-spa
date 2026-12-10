<?php
// Borrado de un registro por su id.
// Parámetros (POST): t, id.
// No se borra si hay registros de otras tablas que dependen de él de forma obligatoria.
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$d = def($tabla);

$registro = buscar_por_id($tabla, $_POST['id'] ?? '');
if (!$registro) {
    responder(null, false, 'El registro que intentas borrar no existe.');
}

foreach (dependencias($tabla, (int) $registro['id']) as $x) {
    if (!$x['nulable']) {
        responder(null, false, 'No se puede borrar ' . articulo($tabla) . ': hay ' . $x['total'] . ' '
            . mb_strtolower(TABLAS[$x['tabla']]['titulo']) . ' que dependen de este registro.');
    }
}

try {
    $st = conectar()->prepare("DELETE FROM $tabla WHERE id = ?");
    $st->execute([(int) $registro['id']]);
} catch (PDOException $ex) {
    responder(null, false, mensaje_error_bd($ex, $tabla));
}
borrar_imagen($registro[$d['imagen']]);

responder(null, true, ucfirst(articulo($tabla)) . ' se ha borrado correctamente.');
