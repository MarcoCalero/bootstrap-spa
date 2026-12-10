<?php
// Opciones de un desplegable: [{id, texto}, ...] de la tabla indicada.
// Se devuelve una lista (y no un objeto id => texto) para que el navegador
// respete el orden alfabético.
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();

$datos = [];
foreach (opciones($tabla) as $id => $texto) {
    $datos[] = ['id' => $id, 'texto' => $texto];
}

responder($datos, true, 'Datos recuperados');
