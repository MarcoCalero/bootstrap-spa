<?php
// Listado sin parametrizar: todos los registros de una tabla.
// Las claves foráneas llevan su texto en la columna <campo>__txt.
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();

responder(todos($tabla), true, 'Datos recuperados');
