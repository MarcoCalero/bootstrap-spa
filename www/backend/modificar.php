<?php
// Modificación de un registro.
// Parámetros (POST, multipart/form-data):
//   t         tabla
//   registro  datos del registro en JSON, con su id
//   imagen    archivo de imagen (opcional: si no llega se conserva la actual)
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$d = def($tabla);

$entrada = json_decode($_POST['registro'] ?? '', true);
if (!is_array($entrada)) {
    responder(null, false, 'No han llegado los datos del registro.');
}

$actual = buscar_por_id($tabla, $entrada['id'] ?? '');
if (!$actual) {
    responder(null, false, 'El registro que intentas modificar ya no existe.');
}

[$datos, , $errores] = leer_formulario($tabla, $entrada);
$errores += comprobar_unicos($tabla, $datos, (int) $actual['id']);

$imagen = validar_imagen();
if (is_string($imagen)) {
    $errores['imagen'] = $imagen;
}

if ($errores) {
    responder(['errores' => $errores], false, 'Revisa los campos marcados en rojo (' . count($errores) . ').');
}

$nueva = null;
try {
    if (is_array($imagen)) {
        $nueva = guardar_imagen($tabla, $imagen);
        $datos[$d['imagen']] = $nueva;
    }
    actualizar($tabla, (int) $actual['id'], $datos);
    if ($nueva) {
        borrar_imagen($actual[$d['imagen']]);
    }
} catch (PDOException $ex) {
    borrar_imagen($nueva);
    responder(null, false, mensaje_error_bd($ex, $tabla));
} catch (RuntimeException $ex) {
    responder(null, false, $ex->getMessage());
}

responder(['id' => (int) $actual['id']], true, 'Cambios guardados correctamente.');
