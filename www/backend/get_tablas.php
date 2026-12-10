<?php
// Definición de las tablas para el frontend: títulos, campos, búsquedas y filtros.
// Sale de inc/tablas.php (la misma que usa el backend para validar), quitando
// las expresiones SQL, que el navegador no necesita ver.
// No consulta la base de datos.
require_once __DIR__ . '/config.php';

$tablas = [];
foreach (TABLAS as $nombre => $d) {
    $busqueda = [];
    foreach ($d['busqueda'] as $clave => $b) {
        $busqueda[$clave] = ['label' => $b['label'], 'modo' => $b['modo']];
    }
    $tablas[$nombre] = [
        'titulo'    => $d['titulo'],
        'singular'  => $d['singular'],
        'genero'    => $d['genero'],
        'icono'     => $d['icono'],
        'grupo'     => $d['grupo'],
        'imagen'    => $d['imagen'],
        'campos'    => $d['campos'],
        'busqueda'  => $busqueda,
        'clave_alt' => $d['clave_alt'],
        'filtros'   => $d['filtros'],
    ];
}

responder(['tablas' => $tablas, 'operaciones' => OPERACIONES], true, 'Definición de las tablas');
