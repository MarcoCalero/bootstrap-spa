<?php
// Alta de un registro.
// Parámetros (POST, multipart/form-data):
//   t         tabla
//   registro  datos del registro en JSON (el objeto de js/objetos.js)
//   imagen    archivo de imagen (obligatorio en el alta)
// Si hay errores de validación se devuelven en datos.errores (campo => mensaje).
require_once __DIR__ . '/config.php';

$tabla = tabla_pedida();
$d = def($tabla);

$entrada = json_decode($_POST['registro'] ?? '', true);
if (!is_array($entrada)) {
    responder(null, false, 'No han llegado los datos del registro.');
}

// Se vuelve a validar todo en el servidor: no hay que fiarse del navegador
[$datos, , $errores] = leer_formulario($tabla, $entrada);
$errores += comprobar_unicos($tabla, $datos, null);

$imagen = validar_imagen();
if ($imagen === null) {
    $errores['imagen'] = 'Elige una imagen para ' . articulo($tabla) . '.';
} elseif (is_string($imagen)) {
    $errores['imagen'] = $imagen;
}

if ($errores) {
    responder(['errores' => $errores], false, 'Revisa los campos marcados en rojo (' . count($errores) . ').');
}

$ruta = null;
try {
    $ruta = guardar_imagen($tabla, $imagen);
    $datos[$d['imagen']] = $ruta;
    $id = insertar($tabla, $datos);
} catch (PDOException $ex) {
    borrar_imagen($ruta);
    responder(null, false, mensaje_error_bd($ex, $tabla));
} catch (RuntimeException $ex) {
    responder(null, false, $ex->getMessage());
}

responder(['id' => $id], true, ucfirst(articulo($tabla)) . ' se ha dado de alta correctamente.');
