<?php
// Listado parametrizado. Parámetros (GET) según los filtros de cada tabla:
//   contiene -> <campo>=texto
//   igual    -> <campo>=id   (o "nulo" para los que no tienen valor)
//   bool     -> <campo>=1|0
//   rango    -> <campo>_desde=valor  y/o  <campo>_hasta=valor
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$d = def($tabla);

$where = [];
$params = [];

foreach ($d['filtros'] as $nombre => $tipo) {
    $campo = $d['campos'][$nombre];
    $col = "t.$nombre";

    switch ($tipo) {
        case 'contiene':
            $v = trim((string) ($_GET[$nombre] ?? ''));
            if ($v !== '') {
                $where[] = "LOWER($col) LIKE LOWER(?)";
                $params[] = "%$v%";
            }
            break;

        case 'igual':
            $v = (string) ($_GET[$nombre] ?? '');
            if (ctype_digit($v)) {
                $where[] = "$col = ?";
                $params[] = (int) $v;
            } elseif ($v === 'nulo') {
                $where[] = "$col IS NULL";
            }
            break;

        case 'bool':
            $v = (string) ($_GET[$nombre] ?? '');
            if ($v === '0' || $v === '1') {
                $where[] = "$col = ?";
                $params[] = (int) $v;
            }
            break;

        case 'rango':
            $esFecha = in_array($campo['tipo'], ['fecha', 'fechahora'], true);
            $expr = $campo['tipo'] === 'fechahora' ? "CAST($col AS DATE)" : $col;
            foreach (['desde' => '>=', 'hasta' => '<='] as $sufijo => $operador) {
                $v = str_replace(',', '.', trim((string) ($_GET[$nombre . '_' . $sufijo] ?? '')));
                if ($v === '') {
                    continue;
                }
                $valido = $esFecha ? (bool) DateTime::createFromFormat('!Y-m-d', $v) : is_numeric($v);
                if ($valido) {
                    $where[] = "$expr $operador ?";
                    $params[] = $v;
                }
            }
            break;
    }
}

$sql = sql_select($tabla) . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . orden($tabla);
$st = conectar()->prepare($sql);
$st->execute($params);

responder($st->fetchAll(), true, count($where) . ' condiciones aplicadas');
