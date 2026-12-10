"use strict";

// Carpeta del backend, relativa a la página (sirve igual en local que en Vercel)
const rutaBackend = new URL("backend/", location.href).href;

/**
 * Realiza peticiones AJAX de tipo GET
 * @param {string} url - Script del backend (p. ej. "get_listado.php")
 * @param {FormData} parametros - Objeto FormData con los parámetros de la llamada
 * @returns {Promise<{ok: boolean, datos: any, mensaje: string}>} response
 */
async function peticionGET(url, parametros = new FormData()) {
  let response;

  try {
    // Construimos la URL completa
    let oURL = new URL(rutaBackend);
    oURL.pathname += url;

    // Añadimos los parámetros del FormData
    for (let [clave, valor] of parametros) {
      oURL.searchParams.append(clave, valor);
    }

    // Hacemos la petición
    const respuestaServidor = await fetch(oURL, { method: "GET" });
    response = await leerRespuesta(respuestaServidor);
  } catch (error) {
    // Error de conexión o fetch (no hay respuesta del servidor)
    console.error("No se pudo conectar con el servidor:", error);
    response = {
      ok: false,
      mensaje: "No se pudo conectar con el servidor. Verifique su conexión o que el servidor esté disponible.",
      datos: null,
    };
  }

  return response;
}

/**
 * Realiza peticiones AJAX de tipo POST
 * @param {string} url - Script del backend (p. ej. "alta.php")
 * @param {FormData} parametros - Objeto FormData con los parámetros (y archivos) de la llamada
 * @returns {Promise<{ok: boolean, datos: any, mensaje: string}>} response
 */
async function peticionPOST(url, parametros) {
  let response;

  try {
    // Construimos la URL completa
    let oURL = new URL(rutaBackend);
    oURL.pathname += url;

    // Hacemos la petición (request)
    const respuestaServidor = await fetch(oURL, {
      body: parametros,
      method: "POST",
    });
    response = await leerRespuesta(respuestaServidor);
  } catch (error) {
    // Error de conexión o fetch (no hay respuesta del servidor)
    console.error("No se pudo conectar con el servidor:", error);
    response = {
      ok: false,
      mensaje: "No se pudo conectar con el servidor. Verifique su conexión o que el servidor esté disponible.",
      datos: null,
    };
  }

  return response;
}

/**
 * Convierte la respuesta del servidor en el objeto {ok, datos, mensaje}
 * @param {Response} respuestaServidor
 */
async function leerRespuesta(respuestaServidor) {
  if (!respuestaServidor.ok) {
    console.error("Error al acceder al servidor. Status:", respuestaServidor.status);
    return { ok: false, mensaje: `Error HTTP: ${respuestaServidor.status}`, datos: null };
  }

  try {
    return await respuestaServidor.json();
  } catch (error) {
    // El servidor ha devuelto algo que no es JSON (p. ej. un error de PHP)
    console.error("La respuesta del servidor no es JSON:", error);
    return { ok: false, mensaje: "El servidor ha devuelto una respuesta no válida.", datos: null };
  }
}
