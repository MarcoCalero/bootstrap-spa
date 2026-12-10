<?php
/*
  backend/config.php

  Fichero común que incluyen todos los scripts de backend/.
  - Carga la conexión (../config.php) y las funciones de datos (../inc/funciones.php).
  - Define responder(), que envía SIEMPRE un JSON con la estructura
        { ok: bool, datos: any, mensaje: string }
    que es la que espera el frontend (js/ajax.js).

  Uso típico:
      require_once __DIR__ . '/config.php';
      $tabla = tabla_pedida();
      responder($datos, true, 'Datos recuperados');
*/

// Solo errores graves: un aviso de PHP rompería el JSON de la respuesta
error_reporting(E_ERROR | E_PARSE);
ini_set('display_errors', '0');

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../inc/funciones.php';

/**
 * Envía la respuesta en JSON y termina el script.
 */
function responder($datos, bool $ok, string $mensaje): void
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'ok'      => $ok,
        'datos'   => $datos,
        'mensaje' => $mensaje,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Cualquier excepción que no se haya capturado (por ejemplo, que no se pueda
// conectar con la base de datos) se devuelve también como JSON.
set_exception_handler(function (Throwable $ex) {
    $mensaje = $ex instanceof PDOException
        ? 'No se ha podido acceder a la base de datos: ' . $ex->getMessage()
        : 'Error en el servidor: ' . $ex->getMessage();
    responder(null, false, $mensaje);
});

/**
 * Tabla recibida en el parámetro t (GET o POST). Si no existe, responde con error.
 */
function tabla_pedida(): string
{
    $t = $_GET['t'] ?? $_POST['t'] ?? '';
    if (!isset(TABLAS[$t])) {
        responder(null, false, 'La tabla indicada no existe.');
    }
    return $t;
}
