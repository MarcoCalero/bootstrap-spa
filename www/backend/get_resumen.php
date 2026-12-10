<?php
// Datos de la página de inicio: número de registros de cada tabla
// y las 5 próximas citas sin atender.
require_once __DIR__ . '/config.php';

$totales = [];
foreach (TABLAS as $tabla => $d) {
    $totales[$tabla] = contar($tabla);
}

$st = conectar()->query(sql_select('citas') . ' WHERE t.atendida = 0 ORDER BY t.fecha_hora');
$proximas = array_slice($st->fetchAll(), 0, 5);

responder(['totales' => $totales, 'proximas' => $proximas], true, 'Datos recuperados');
