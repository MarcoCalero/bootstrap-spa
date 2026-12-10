"use strict";

// MAIN PROGRAM
// Declaradas con var para poder acceder desde otra ventana (listado.html usa opener)
var oClinica = new Clinica();
var tablaActual = null; // tabla con la que se está trabajando: "mascotas", "citas"...
var opActual = null; // operación: listado, filtrar, consulta, alta, modificar, borrar

iniciar();

async function iniciar() {
  registrarEventos();

  // Antes de nada hay que conocer las tablas (campos, búsquedas, filtros...)
  let respuesta = await oClinica.cargarDefiniciones();

  if (!respuesta.ok) {
    mostrarAviso("danger", respuesta.mensaje);
    return;
  }

  mostrarInicio();
}

// =====================================================================
// REGISTRO DE EVENTOS
// =====================================================================

function registrarEventos() {
  // Opciones de menú, tarjetas de inicio, migas y submenú: cualquier elemento
  // con data-tabla + data-op abre esa operación, y data-inicio vuelve al inicio.
  // Se usa un único manejador para toda la página (delegación de eventos).
  document.addEventListener("click", procesarNavegacion);

  // Botones de las tablas de resultados y de las fichas (data-accion)
  document.querySelector("#listados").addEventListener("click", procesarAccionRegistro);
  document.querySelector("#resultadoBusqueda").addEventListener("click", procesarAccionRegistro);
  document.querySelector("#inicio").addEventListener("click", procesarAccionRegistro);

  // Formularios (se usa "submit" para que también funcione al pulsar Intro)
  frmBuscar.addEventListener("submit", procesarBuscar);
  frmBuscar.lstBuscarPor.addEventListener("change", cambiarTipoBusqueda);

  frmRegistro.addEventListener("submit", procesarGuardarRegistro);
  frmRegistro.fileImagen.addEventListener("change", mostrarVistaPrevia);
  frmRegistro.btnCancelarRegistro.addEventListener("click", cancelarRegistro);

  frmFiltrar.addEventListener("submit", procesarFiltrar);
  frmFiltrar.btnQuitarFiltros.addEventListener("click", quitarFiltros);

  frmBorrarId.addEventListener("submit", procesarBorrarPorId);
  frmBorrarClave.addEventListener("submit", procesarBorrarPorClave);
  frmBorrarLista.addEventListener("submit", procesarBorrarDeLista);
}

function procesarNavegacion(oEvento) {
  let elemento = oEvento.target.closest("[data-op], [data-inicio]");

  if (!elemento || elemento.dataset.accion) {
    return; // no es una opción de navegación
  }
  oEvento.preventDefault();
  cerrarMenuMovil();

  if (elemento.dataset.inicio !== undefined) {
    mostrarInicio();
  } else {
    mostrarFormulario(elemento.dataset.tabla ?? tablaActual, elemento.dataset.op);
  }
}

/** Botones con data-accion (ver, modificar, borrar...) y data-id. */
function procesarAccionRegistro(oEvento) {
  let boton = oEvento.target.closest("[data-accion]");

  if (!boton) {
    return;
  }
  oEvento.preventDefault();

  // Algunos enlaces llevan a otra tabla (p. ej. el propietario de una mascota)
  if (boton.dataset.tabla) {
    tablaActual = boton.dataset.tabla;
  }
  let id = boton.dataset.id;

  switch (boton.dataset.accion) {
    case "ver":
      mostrarFicha(id);
      break;
    case "modificar":
      mostrarFormModificar(id);
      break;
    case "borrar":
      mostrarConfirmarBorrado({ id: id });
      break;
    case "confirmarBorrado":
      procesarBorrar(id);
      break;
    case "verHijos": // "Ver mascotas" de un propietario, "Ver citas" de una mascota...
      mostrarFormulario(boton.dataset.hija, "filtrar", { [boton.dataset.columna]: id });
      break;
    case "imprimir":
      mostrarListadoImprimible();
      break;
  }
}

// =====================================================================
// MOSTRAR Y OCULTAR FORMULARIOS
// =====================================================================

/**
 * Muestra la operación elegida de una tabla.
 * @param {string} tabla
 * @param {string} op - listado, filtrar, consulta, alta, modificar o borrar
 * @param {Object} filtrosIniciales - solo para "filtrar" (p. ej. { propietario_id: 3 })
 */
async function mostrarFormulario(tabla, op, filtrosIniciales = {}) {
  if (!oClinica.tablas[tabla]) {
    return; // todavía no se han cargado las definiciones
  }

  ocultarFormularios();
  tablaActual = tabla;
  opActual = op;
  pintarCabeceraTabla();

  switch (op) {
    case "listado":
      await procesarListado();
      break;
    case "filtrar":
      await prepararFiltros(filtrosIniciales);
      frmFiltrar.classList.remove("d-none");
      await procesarFiltrar();
      break;
    case "consulta":
    case "modificar":
      prepararBuscador();
      frmBuscar.classList.remove("d-none");
      frmBuscar.txtBuscar.focus();
      break;
    case "alta":
      await prepararFormRegistro(null);
      frmRegistro.classList.remove("d-none");
      break;
    case "borrar":
      await prepararBorrar();
      document.querySelector("#opcionesBorrar").classList.remove("d-none");
      break;
  }
}

function ocultarFormularios() {
  document.querySelector("#inicio").classList.add("d-none");
  document.querySelector("#cabeceraTabla").classList.add("d-none");
  document.querySelector("#opcionesBorrar").classList.add("d-none");
  frmBuscar.classList.add("d-none");
  frmRegistro.classList.add("d-none");
  frmFiltrar.classList.add("d-none");
  // Borrado del contenido de capas con resultados
  document.querySelector("#avisos").innerHTML = "";
  document.querySelector("#resultadoBusqueda").innerHTML = "";
  document.querySelector("#listados").innerHTML = "";
  window.scrollTo(0, 0);
}

/** Migas de pan, título y submenú con las operaciones de la tabla actual. */
function pintarCabeceraTabla() {
  let d = oClinica.tablas[tablaActual];
  let operaciones = oClinica.operaciones;

  let titulos = {
    listado: d.titulo,
    filtrar: d.titulo + ": listado con filtros",
    consulta: "Consultar " + d.titulo.toLowerCase(),
    alta: "Alta de " + articulo(tablaActual, true),
    modificar: "Modificar " + d.titulo.toLowerCase(),
    borrar: "Borrar " + d.titulo.toLowerCase(),
  };

  let migas = "<li class='breadcrumb-item'><a href='#' data-inicio>Inicio</a></li>";
  if (d.grupo == "catalogo") {
    migas += "<li class='breadcrumb-item'>Catálogos</li>";
  }
  migas += `<li class='breadcrumb-item'><a href='#' data-tabla='${tablaActual}' data-op='listado'>${esc(d.titulo)}</a></li>`;
  migas += `<li class='breadcrumb-item active' aria-current='page'>${operaciones[opActual][0]}</li>`;
  document.querySelector("#migas").innerHTML = migas;

  document.querySelector("#tituloPagina").innerHTML =
    `<i class="bi ${d.icono} text-success me-2"></i>${esc(titulos[opActual])}`;

  let submenu = "";
  for (let [op, [texto, icono]] of Object.entries(operaciones)) {
    let activa = op == opActual ? " active" : "";
    submenu += `<li class="nav-item"><a class="nav-link text-nowrap${activa}" href="#" data-op="${op}">` +
      `<i class="bi ${icono} me-1"></i>${texto}</a></li>`;
  }
  document.querySelector("#submenu").innerHTML = submenu;

  // Marcar en el menú superior la tabla activa
  document.querySelectorAll("[data-menu-tabla]").forEach((enlace) => {
    let grupo = d.grupo == "catalogo" ? "catalogos" : tablaActual;
    enlace.classList.toggle("active", enlace.dataset.menuTabla == grupo);
  });

  document.querySelector("#cabeceraTabla").classList.remove("d-none");
}

function cerrarMenuMovil() {
  let menu = document.querySelector("#menu");
  if (menu.classList.contains("show")) {
    bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }
}

// =====================================================================
// INICIO
// =====================================================================

async function mostrarInicio() {
  ocultarFormularios();
  tablaActual = null;
  opActual = null;
  document.querySelectorAll("[data-menu-tabla]").forEach((enlace) => enlace.classList.remove("active"));
  document.querySelector("#inicio").classList.remove("d-none");

  let respuesta = await oClinica.resumen();

  if (!respuesta.ok) {
    mostrarAviso("danger", respuesta.mensaje);
    return;
  }
  let { totales, proximas } = respuesta.datos;

  // Tarjetas de las tablas principales
  let tarjetas = "";
  let catalogos = "";
  for (let [tabla, d] of Object.entries(oClinica.tablas)) {
    if (d.grupo == "principal") {
      tarjetas += `<div class="col-sm-6 col-xl-3"><div class="card h-100 shadow-sm tarjeta-tabla">
        <div class="card-body"><div class="d-flex justify-content-between align-items-start"><div>
        <p class="text-body-secondary mb-0">${esc(d.titulo)}</p>
        <p class="display-6 fw-semibold mb-0">${totales[tabla]}</p></div>
        <i class="bi ${d.icono} fs-1 text-success opacity-75" aria-hidden="true"></i></div></div>
        <div class="list-group list-group-flush">`;
      for (let [op, [texto, icono]] of Object.entries(oClinica.operaciones)) {
        tarjetas += `<a class="list-group-item list-group-item-action small" href="#" data-tabla="${tabla}" data-op="${op}">` +
          `<i class="bi ${icono} me-2 text-success"></i>${texto}</a>`;
      }
      tarjetas += "</div></div></div>";
    } else {
      catalogos += `<a class="list-group-item list-group-item-action d-flex justify-content-between align-items-center" href="#" data-tabla="${tabla}" data-op="listado">
        <span><i class="bi ${d.icono} me-2 text-success"></i>${esc(d.titulo)}</span>
        <span class="badge text-bg-light border">${totales[tabla]}</span></a>`;
    }
  }
  document.querySelector("#tarjetasInicio").innerHTML = tarjetas;
  document.querySelector("#catalogosInicio").innerHTML = catalogos;

  // Próximas citas
  let citas = "";
  if (proximas.length == 0) {
    citas = "<div class='alert alert-info'>No hay citas pendientes.</div>";
  } else {
    citas = "<div class='list-group shadow-sm'>";
    for (let cita of proximas) {
      citas += `<a class="list-group-item list-group-item-action d-flex gap-3 align-items-center" href="#" data-accion="ver" data-tabla="citas" data-id="${cita.id}">
        <span class="fecha-cita text-center rounded bg-success-subtle text-success-emphasis px-2 py-1">
          <span class="d-block fw-bold">${formatearFecha(cita.fecha_hora).slice(0, 5)}</span>
          <span class="small">${String(cita.fecha_hora).slice(11, 16)}</span></span>
        <span class="flex-grow-1"><span class="fw-semibold">${esc(cita.motivo)}</span><br>
          <span class="small text-body-secondary">${esc(cita.mascota_id__txt)} · ${esc(cita.veterinario_id__txt)}</span></span>
        <i class="bi bi-chevron-right text-body-secondary"></i></a>`;
    }
    citas += "</div>";
  }
  document.querySelector("#proximasCitas").innerHTML = citas;
}

// =====================================================================
// LISTADOS
// =====================================================================

async function procesarListado() {
  let respuesta = await oClinica.listado(tablaActual);

  if (!respuesta.ok) {
    mostrarAviso("danger", respuesta.mensaje);
    return;
  }

  let n = respuesta.datos.length;
  let cabecera = `<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
    <p class="text-body-secondary mb-0">${n} registro${n == 1 ? "" : "s"}</p>
    <button type="button" class="btn btn-sm btn-outline-secondary" data-accion="imprimir">
    <i class="bi bi-printer me-1"></i>Abrir listado para imprimir</button></div>`;

  // Agregamos el contenido a la capa de listados
  document.querySelector("#listados").innerHTML = cabecera + tablaRegistros(tablaActual, respuesta.datos);
}

/** Tabla HTML con los registros y los botones Ver / Modificar / Borrar. */
function tablaRegistros(tabla, filas) {
  let d = oClinica.tablas[tabla];
  let columnas = Object.entries(d.campos).filter(([, campo]) => campo.lista);

  if (filas.length == 0) {
    return "<div class='alert alert-info'><i class='bi bi-info-circle me-2'></i>No hay ningún registro que mostrar.</div>";
  }

  let html = "<div class='table-responsive border rounded bg-body'>";
  html += "<table class='table table-hover table-striped align-middle mb-0'><thead class='table-light'><tr>";
  html += "<th class='text-end'>ID</th><th>Imagen</th>";
  for (let [, campo] of columnas) {
    let derecha = ["decimal", "entero"].includes(campo.tipo) ? "text-end " : "";
    html += `<th class="${derecha}text-nowrap">${esc(campo.label)}</th>`;
  }
  html += "<th class='text-end'>Acciones</th></tr></thead><tbody>";

  for (let fila of filas) {
    html += `<tr><td class="text-end text-body-secondary">${fila.id}</td>`;
    html += `<td><img src="${esc(urlImagen(fila[d.imagen]))}" alt="" class="miniatura rounded" loading="lazy"></td>`;
    for (let [nombre, campo] of columnas) {
      let derecha = ["decimal", "entero"].includes(campo.tipo) ? " class='text-end text-nowrap'" : "";
      html += `<td${derecha}>${mostrarValor(campo, fila, nombre)}</td>`;
    }
    html += `<td class="text-end text-nowrap"><div class="btn-group btn-group-sm" role="group" aria-label="Acciones">
      <button type="button" class="btn btn-outline-secondary" data-accion="ver" data-id="${fila.id}" title="Ver ficha"><i class="bi bi-eye"></i></button>
      <button type="button" class="btn btn-outline-primary" data-accion="modificar" data-id="${fila.id}" title="Modificar"><i class="bi bi-pencil"></i></button>
      <button type="button" class="btn btn-outline-danger" data-accion="borrar" data-id="${fila.id}" title="Borrar"><i class="bi bi-trash"></i></button>
      </div></td></tr>`;
  }
  html += "</tbody></table></div>";

  return html;
}

/** Valor de un campo listo para mostrar en HTML (con badges, enlaces...). */
function mostrarValor(campo, fila, nombre) {
  let valor = fila[nombre];
  let vacio = "<span class='text-body-secondary'>-</span>";

  switch (campo.tipo) {
    case "bool":
      return esVerdadero(valor)
        ? "<span class='badge text-bg-success'>Sí</span>"
        : "<span class='badge text-bg-secondary'>No</span>";
    case "fk":
      if (valor == null || fila[nombre + "__txt"] == null) return vacio;
      return `<a class="link-body-emphasis" href="#" data-accion="ver" data-tabla="${campo.tabla}" data-id="${valor}">${esc(fila[nombre + "__txt"])}</a>`;
    case "email":
      return valor ? `<a href="mailto:${esc(valor)}">${esc(valor)}</a>` : vacio;
    case "textarea":
      return valor ? esc(valor).replaceAll("\n", "<br>") : vacio;
    case "decimal":
      return esc(textoValor(campo, fila, nombre)).replace(" €", "&nbsp;€");
    default:
      let texto = textoValor(campo, fila, nombre);
      return texto == "-" ? vacio : esc(texto);
  }
}

/** Abre una ventana con el listado para imprimir (usa oClinica a través de opener). */
function mostrarListadoImprimible() {
  open("listado.html");
}

// =====================================================================
// LISTADO CON FILTROS
// =====================================================================

/** Genera los controles de filtro de la tabla actual. */
async function prepararFiltros(valores = {}) {
  let d = oClinica.tablas[tablaActual];
  let html = "";

  for (let [nombre, tipo] of Object.entries(d.filtros)) {
    let campo = d.campos[nombre];
    let id = "fl_" + nombre;
    html += "<div class='col-sm-6 col-lg-4 col-xl-3'>";

    switch (tipo) {
      case "contiene":
        html += `<label class="form-label small fw-semibold" for="${id}">${esc(campo.label)} contiene</label>
          <input class="form-control form-control-sm" type="search" id="${id}" name="${nombre}" value="${esc(valores[nombre] ?? "")}">`;
        break;

      case "igual":
        let opciones = await oClinica.getOpciones(campo.tabla);
        html += `<label class="form-label small fw-semibold" for="${id}">${esc(campo.label)}</label>
          <select class="form-select form-select-sm" id="${id}" name="${nombre}"><option value="">Cualquiera</option>`;
        if (!campo.req) {
          html += `<option value="nulo">${esc(campo.vacio ?? "Sin valor")}</option>`;
        }
        for (let op of opciones) {
          let sel = String(op.id) == String(valores[nombre] ?? "") ? " selected" : "";
          html += `<option value="${op.id}"${sel}>${esc(op.texto)}</option>`;
        }
        html += "</select>";
        break;

      case "bool":
        html += `<span class="form-label small fw-semibold d-block">${esc(campo.label)}</span>
          <div class="btn-group btn-group-sm w-100" role="group" aria-label="${esc(campo.label)}">`;
        for (let [valor, texto] of [["", "Todos"], ["1", "Sí"], ["0", "No"]]) {
          let rid = id + "_" + (valor === "" ? "t" : valor);
          let marcado = String(valores[nombre] ?? "") === valor ? " checked" : "";
          html += `<input type="radio" class="btn-check" name="${nombre}" id="${rid}" value="${valor}"${marcado}>
            <label class="btn btn-outline-success" for="${rid}">${texto}</label>`;
        }
        html += "</div>";
        break;

      case "rango":
        let tipoInput = ["fecha", "fechahora"].includes(campo.tipo) ? "date" : "number";
        let paso = campo.tipo == "entero" ? "1" : "0.01";
        html += `<span class="form-label small fw-semibold d-block">${esc(campo.label)}</span>
          <div class="input-group input-group-sm">
          <input class="form-control" type="${tipoInput}" step="${paso}" name="${nombre}_desde" placeholder="Desde" aria-label="${esc(campo.label)} desde">
          <input class="form-control" type="${tipoInput}" step="${paso}" name="${nombre}_hasta" placeholder="Hasta" aria-label="${esc(campo.label)} hasta">
          </div>`;
        break;
    }
    html += "</div>";
  }

  document.querySelector("#camposFiltro").innerHTML = html;
}

async function procesarFiltrar(oEvento) {
  if (oEvento) {
    oEvento.preventDefault();
  }

  // Recoger los valores de todos los controles del formulario de filtros
  let filtros = {};
  for (let [clave, valor] of new FormData(frmFiltrar)) {
    filtros[clave] = String(valor).trim();
  }
  let activos = Object.values(filtros).filter((v) => v !== "").length;

  let respuesta = await oClinica.filtrar(tablaActual, filtros);

  if (!respuesta.ok) {
    mostrarAviso("danger", respuesta.mensaje);
    return;
  }

  let n = respuesta.datos.length;
  let resumen = `<p class="text-body-secondary">${n} registro${n == 1 ? "" : "s"} `;
  resumen += activos ? `cumple${n == 1 ? "" : "n"} ${activos == 1 ? "la condición" : "las " + activos + " condiciones"}.` : "en total (sin filtros).";
  resumen += "</p>";

  document.querySelector("#listados").innerHTML = resumen + tablaRegistros(tablaActual, respuesta.datos);
}

async function quitarFiltros() {
  await prepararFiltros({});
  await procesarFiltrar();
}

// =====================================================================
// CONSULTA (BUSCAR UN REGISTRO Y VER SU FICHA)
// =====================================================================

function prepararBuscador() {
  let d = oClinica.tablas[tablaActual];
  let opciones = "";

  for (let [clave, busqueda] of Object.entries(d.busqueda)) {
    opciones += `<option value="${clave}" data-modo="${busqueda.modo}">${esc(busqueda.label)}</option>`;
  }
  frmBuscar.reset();
  frmBuscar.lstBuscarPor.innerHTML = opciones;
  cambiarTipoBusqueda();
}

/** Si se busca por fecha, el cuadro de texto pasa a ser un selector de fecha. */
function cambiarTipoBusqueda() {
  let modo = frmBuscar.lstBuscarPor.selectedOptions[0].dataset.modo;
  frmBuscar.txtBuscar.value = "";
  frmBuscar.txtBuscar.type = modo == "fecha" ? "date" : "search";
  frmBuscar.txtBuscar.classList.remove("is-invalid");
}

async function procesarBuscar(oEvento) {
  oEvento.preventDefault();

  if (validarBuscar()) {
    let por = frmBuscar.lstBuscarPor.value;
    let texto = frmBuscar.txtBuscar.value.trim();

    let respuesta = await oClinica.buscar(tablaActual, por, texto);

    document.querySelector("#avisos").innerHTML = "";
    if (!respuesta.ok) {
      mostrarAviso("danger", respuesta.mensaje);
      return;
    }
    document.querySelector("#listados").innerHTML = listaResultados(respuesta.datos);
  }
}

function validarBuscar() {
  let texto = frmBuscar.txtBuscar.value.trim();
  let valido = true;

  if (texto.length == 0) {
    valido = false;
    frmBuscar.txtBuscar.classList.add("is-invalid");
    mostrarAviso("warning", "Escribe lo que quieres buscar.");
    frmBuscar.txtBuscar.focus();
  } else {
    frmBuscar.txtBuscar.classList.remove("is-invalid");
  }

  return valido;
}

/** Lista compacta de resultados: al pulsar uno se ve su ficha o se modifica. */
function listaResultados(filas) {
  let d = oClinica.tablas[tablaActual];

  if (filas.length == 0) {
    return "<div class='alert alert-warning'><i class='bi bi-emoji-frown me-2'></i>No se ha encontrado ningún registro. Prueba con otro texto o con otro campo.</div>";
  }

  let accion = opActual == "modificar" ? "modificar" : "ver";
  let boton = opActual == "modificar"
    ? "<span class='btn btn-sm btn-primary'><i class='bi bi-pencil me-1'></i>Modificar</span>"
    : "<span class='btn btn-sm btn-outline-secondary'><i class='bi bi-eye me-1'></i>Ver ficha</span>";

  let html = `<p class="text-body-secondary">${filas.length} resultado${filas.length == 1 ? "" : "s"}. Elige el registro:</p>`;
  html += "<div class='list-group shadow-sm'>";
  for (let fila of filas) {
    html += `<a class="list-group-item list-group-item-action d-flex align-items-center gap-3" href="#" data-accion="${accion}" data-id="${fila.id}">
      <img src="${esc(urlImagen(fila[d.imagen]))}" alt="" class="miniatura rounded">
      <span class="flex-grow-1">${esc(fila.etiqueta)}</span>${boton}</a>`;
  }
  html += "</div>";

  return html;
}

/**
 * Muestra la ficha completa de un registro de la tabla actual
 * @param {number} id
 * @param {string} mensajeOk - aviso verde opcional (tras un alta o una modificación)
 */
async function mostrarFicha(id, mensajeOk = null) {
  let respuesta = await oClinica.buscarRegistro(tablaActual, id);

  ocultarFormularios();
  opActual = "consulta";
  pintarCabeceraTabla();

  if (!respuesta.ok) {
    mostrarAviso("warning", respuesta.mensaje);
    return;
  }
  if (mensajeOk) {
    mostrarAviso("success", mensajeOk);
  }

  let volver = "<p><a class='link-secondary' href='#' data-op='consulta'><i class='bi bi-arrow-left me-1'></i>Buscar otro registro</a></p>";
  document.querySelector("#resultadoBusqueda").innerHTML = volver + htmlFicha(tablaActual, respuesta.datos.registro, true);
}

/** Tarjeta con todos los datos de un registro. */
function htmlFicha(tabla, registro, conBotones) {
  let d = oClinica.tablas[tabla];

  let html = `<div class="card shadow-sm"><div class="row g-0">
    <div class="col-md-4 col-lg-3 bg-body-tertiary d-flex align-items-center justify-content-center p-3">
      <img src="${esc(urlImagen(registro[d.imagen]))}" alt="Imagen de ${esc(articulo(tabla))}" class="img-fluid rounded ficha-imagen"></div>
    <div class="col-md-8 col-lg-9"><div class="card-body">
      <p class="text-body-secondary small mb-1">${esc(primeraMayuscula(d.singular))} · ID ${registro.id}</p>
      <dl class="row mb-0">`;

  for (let [nombre, campo] of Object.entries(d.campos)) {
    html += `<dt class="col-sm-4 col-xl-3 fw-semibold">${esc(campo.label)}</dt>`;
    html += `<dd class="col-sm-8 col-xl-9">${mostrarValor(campo, registro, nombre)}</dd>`;
  }
  html += "</dl></div>";

  if (conBotones) {
    html += `<div class="card-footer bg-transparent d-flex flex-wrap gap-2">
      <button type="button" class="btn btn-primary" data-accion="modificar" data-id="${registro.id}"><i class="bi bi-pencil me-1"></i>Modificar</button>
      <button type="button" class="btn btn-outline-danger" data-accion="borrar" data-id="${registro.id}"><i class="bi bi-trash me-1"></i>Borrar</button>`;
    // Enlaces a los registros que dependen de este (las mascotas de un propietario...)
    for (let hija of oClinica.tablasHijas(tabla)) {
      let dh = oClinica.tablas[hija.tabla];
      html += `<button type="button" class="btn btn-outline-secondary" data-accion="verHijos" data-hija="${hija.tabla}" data-columna="${hija.columna}" data-id="${registro.id}">
        <i class="bi ${dh.icono} me-1"></i>Ver ${esc(dh.titulo.toLowerCase())}</button>`;
    }
    html += "</div>";
  }
  html += "</div></div></div>";

  return html;
}

// =====================================================================
// ALTA Y MODIFICACIÓN
// =====================================================================

/**
 * Genera los campos del formulario para la tabla actual.
 * @param {Object|null} registro - null para un alta, o el registro a modificar
 */
async function prepararFormRegistro(registro) {
  let d = oClinica.tablas[tablaActual];
  let esAlta = registro == null;

  // Cargar antes las opciones de todos los desplegables
  for (let campo of Object.values(d.campos)) {
    if (campo.tipo == "fk") {
      await oClinica.getOpciones(campo.tabla);
    }
  }

  let valores = esAlta ? valoresPorDefecto(tablaActual) : registro;
  let html = "";
  for (let [nombre, campo] of Object.entries(d.campos)) {
    html += generarCampo(nombre, campo, valores[nombre]);
  }

  frmRegistro.reset();
  limpiarErrores();
  document.querySelector("#camposRegistro").innerHTML = html;
  frmRegistro.txtIdRegistro.value = esAlta ? "" : registro.id;
  document.querySelector("#vistaPrevia").src = urlImagen(esAlta ? null : registro[d.imagen]);
  document.querySelector("#marcaImagen").classList.toggle("d-none", !esAlta);
  document.querySelector("#ayudaImagen").textContent = "JPG, PNG, WEBP o GIF de hasta 2 MB." +
    (esAlta ? "" : " Si no eliges ninguna se conserva la imagen actual.");
  document.querySelector("#btnGuardar span").textContent = esAlta ? "Dar de alta" : "Guardar cambios";
}

function valoresPorDefecto(tabla) {
  let valores = {};
  for (let [nombre, campo] of Object.entries(oClinica.tablas[tabla].campos)) {
    valores[nombre] = campo.defecto == "hoy" ? fechaHoy() : campo.defecto ?? "";
  }
  return valores;
}

/** HTML del control de un campo según su tipo. */
function generarCampo(nombre, campo, valor) {
  let id = "f_" + nombre;
  let req = campo.req ? " required" : "";
  let col = "col-md-" + (campo.col ?? 6);
  valor = valor ?? "";

  if (campo.tipo == "bool") {
    let marcado = esVerdadero(valor) ? " checked" : "";
    return `<div class="${col}"><div class="form-check form-switch mt-md-2">
      <input class="form-check-input" type="checkbox" role="switch" id="${id}" name="${nombre}" value="1"${marcado}>
      <label class="form-check-label" for="${id}">${esc(campo.label)}</label></div></div>`;
  }

  let etiqueta = `<label class="form-label" for="${id}">${esc(campo.label)}` +
    (campo.req ? ' <span class="text-danger" title="Obligatorio">*</span>' : "") + "</label>";
  let ayuda = campo.ayuda ? `<div class="form-text">${esc(campo.ayuda)}</div>` : "";
  let error = `<div class="invalid-feedback" id="err_${nombre}"></div>`;
  let maximo = campo.max ? ` maxlength="${campo.max}"` : "";
  let control = "";

  switch (campo.tipo) {
    case "fk":
      control = `<select class="form-select" id="${id}" name="${nombre}"${req}>`;
      control += `<option value="">${esc(campo.vacio ?? "Elige una opción")}</option>`;
      for (let op of oClinica.opcionesEnCache(campo.tabla)) {
        let sel = String(op.id) == String(valor) ? " selected" : "";
        control += `<option value="${op.id}"${sel}>${esc(op.texto)}</option>`;
      }
      control += "</select>";
      break;

    case "textarea":
      control = `<textarea class="form-control" rows="3" id="${id}" name="${nombre}"${req}${maximo}>${esc(valor)}</textarea>`;
      break;

    case "entero":
    case "decimal":
      let paso = campo.tipo == "entero" ? "1" : "0.01";
      let limites = (campo.min != null ? ` min="${campo.min}"` : "") + (campo.max != null ? ` max="${campo.max}"` : "");
      control = `<input type="number" inputmode="decimal" class="form-control" step="${paso}" id="${id}" name="${nombre}"${req}${limites} value="${esc(valor)}">`;
      break;

    case "fecha":
      let max = campo.no_futura ? ` max="${fechaHoy()}"` : "";
      control = `<input type="date" class="form-control" id="${id}" name="${nombre}"${req}${max} value="${esc(String(valor).slice(0, 10))}">`;
      break;

    case "fechahora": // "2025-03-14 10:30:00" -> "2025-03-14T10:30"
      let fh = valor ? String(valor).replace(" ", "T").slice(0, 16) : "";
      control = `<input type="datetime-local" class="form-control" id="${id}" name="${nombre}"${req} value="${esc(fh)}">`;
      break;

    case "dni":
      control = `<input type="text" class="form-control" id="${id}" name="${nombre}"${req} maxlength="9" style="text-transform:uppercase" value="${esc(valor)}">`;
      break;

    default: // texto, email, tel
      let tipo = { email: "email", tel: "tel" }[campo.tipo] ?? "text";
      control = `<input type="${tipo}" class="form-control" id="${id}" name="${nombre}"${req}${maximo} value="${esc(valor)}">`;
  }

  return `<div class="${col}">${etiqueta}${control}${ayuda}${error}</div>`;
}

/** Lee los valores del formulario de alta / modificación. */
function leerFormRegistro() {
  let valores = {};
  for (let [nombre, campo] of Object.entries(oClinica.tablas[tablaActual].campos)) {
    let control = frmRegistro.elements[nombre];
    valores[nombre] = campo.tipo == "bool" ? (control.checked ? 1 : 0) : control.value.trim();
  }
  return valores;
}

async function procesarGuardarRegistro(oEvento) {
  oEvento.preventDefault();

  let id = frmRegistro.txtIdRegistro.value;
  let esAlta = id === "";
  let valores = leerFormRegistro();
  let imagen = frmRegistro.fileImagen.files[0] ?? null;

  // Validar datos del formulario
  if (validarRegistro(valores, imagen, esAlta)) {
    // Creamos el objeto de la clase que corresponde (Mascota, Cita...)
    let oRegistro = oClinica.crearRegistro(tablaActual, { id: esAlta ? null : Number(id), ...valores });

    frmRegistro.btnGuardar.disabled = true;
    let respuesta = esAlta
      ? await oClinica.alta(tablaActual, oRegistro, imagen)
      : await oClinica.modificar(tablaActual, oRegistro, imagen);
    frmRegistro.btnGuardar.disabled = false;

    if (respuesta.ok) {
      // Si NO hay error: se muestra la ficha del registro guardado
      await mostrarFicha(respuesta.datos.id, respuesta.mensaje);
    } else {
      // Errores de validación del servidor (campo => mensaje) o de la base de datos
      if (respuesta.datos && respuesta.datos.errores) {
        marcarErrores(respuesta.datos.errores);
      }
      mostrarAviso("danger", respuesta.mensaje);
    }
  }
}

/**
 * Validación en el navegador (la misma que hace el servidor en leer_formulario()).
 * Marca en rojo los campos con error y devuelve si todo es correcto.
 */
function validarRegistro(valores, imagen, esAlta) {
  let errores = {};
  let hoy = fechaHoy();

  for (let [nombre, campo] of Object.entries(oClinica.tablas[tablaActual].campos)) {
    let v = valores[nombre];
    let label = "«" + campo.label + "»";

    if (campo.tipo == "bool") {
      continue;
    }
    if (v === "") {
      if (campo.req) {
        errores[nombre] = `${label} es obligatorio.`;
      }
      continue;
    }
    if (campo.max && ["texto", "textarea", "email", "tel"].includes(campo.tipo) && v.length > campo.max) {
      errores[nombre] = `${label} admite como máximo ${campo.max} caracteres.`;
      continue;
    }

    switch (campo.tipo) {
      case "email":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          errores[nombre] = `${label} no es un correo válido.`;
        }
        break;

      case "tel":
        if (!/^\+?[0-9 ]{9,15}$/.test(v)) {
          errores[nombre] = `${label} debe tener al menos 9 cifras.`;
        }
        break;

      case "dni":
        let dni = v.toUpperCase().replace(/[\s-]/g, "");
        let partes = dni.match(/^([0-9]{8})([A-Z])$/);
        if (!partes) {
          errores[nombre] = `${label} debe tener 8 números y una letra.`;
        } else if ("TRWAGMYFPDXBNJZSQVHLCKE"[parseInt(partes[1], 10) % 23] != partes[2]) {
          errores[nombre] = "La letra del DNI no es correcta.";
        }
        valores[nombre] = dni;
        break;

      case "entero":
      case "decimal":
        let numero = Number(v.replace(",", "."));
        let correcto = campo.tipo == "entero" ? /^-?[0-9]+$/.test(v) : !isNaN(numero);
        if (!correcto) {
          errores[nombre] = `${label} debe ser un número${campo.tipo == "entero" ? " entero" : ""}.`;
        } else if (campo.min != null && numero < campo.min) {
          errores[nombre] = `${label} no puede ser menor que ${String(campo.min).replace(".", ",")}.`;
        } else if (campo.max != null && numero > campo.max) {
          errores[nombre] = `${label} no puede ser mayor que ${String(campo.max).replace(".", ",")}.`;
        }
        break;

      case "fecha":
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(new Date(v))) {
          errores[nombre] = `${label} no es una fecha válida.`;
        } else if (campo.no_futura && v > hoy) {
          errores[nombre] = `${label} no puede ser una fecha futura.`;
        }
        break;

      case "fechahora":
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) {
          errores[nombre] = `${label} no es una fecha y hora válida.`;
        }
        break;

      case "fk":
        if (!oClinica.opcionesEnCache(campo.tabla).some((op) => String(op.id) == v)) {
          errores[nombre] = `Elige una opción válida en ${label}.`;
        }
        break;

      default:
        if (campo.patron && !new RegExp("^(?:" + campo.patron + ")$", "u").test(v)) {
          errores[nombre] = `${label} no tiene el formato correcto.` + (campo.ayuda ? " " + campo.ayuda : "");
        }
    }
  }

  // Imagen: obligatoria en el alta; tipo y tamaño siempre
  if (esAlta && !imagen) {
    errores.imagen = "Elige una imagen para " + articulo(tablaActual) + ".";
  } else if (imagen && !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(imagen.type)) {
    errores.imagen = "El archivo no es una imagen válida (JPG, PNG, WEBP o GIF).";
  } else if (imagen && imagen.size > 2 * 1024 * 1024) {
    errores.imagen = "La imagen pesa más de 2 MB.";
  }

  limpiarErrores();
  let numErrores = Object.keys(errores).length;
  if (numErrores > 0) {
    // Hay errores
    marcarErrores(errores);
    mostrarAviso("danger", `Revisa los campos marcados en rojo (${numErrores}).`);
  }

  return numErrores == 0;
}

/** Pone en rojo los campos con error y escribe el mensaje debajo. */
function marcarErrores(errores) {
  let primero = null;

  for (let [nombre, mensaje] of Object.entries(errores)) {
    let control = nombre == "imagen" ? frmRegistro.fileImagen : frmRegistro.elements[nombre];
    let hueco = document.querySelector("#err_" + nombre);
    if (control && hueco) {
      control.classList.add("is-invalid");
      hueco.textContent = mensaje;
      primero = primero ?? control;
    }
  }
  if (primero) {
    primero.focus();
  }
}

function limpiarErrores() {
  frmRegistro.querySelectorAll(".is-invalid").forEach((control) => control.classList.remove("is-invalid"));
  document.querySelector("#avisos").innerHTML = "";
}

function mostrarVistaPrevia() {
  let archivo = frmRegistro.fileImagen.files[0];
  if (archivo) {
    document.querySelector("#vistaPrevia").src = URL.createObjectURL(archivo);
  }
}

function cancelarRegistro() {
  let id = frmRegistro.txtIdRegistro.value;
  if (id) {
    mostrarFicha(id); // modificación: volver a la ficha
  } else {
    mostrarFormulario(tablaActual, "listado"); // alta: volver al listado
  }
}

/** Formulario de modificación relleno con los datos actuales del registro. */
async function mostrarFormModificar(id) {
  let respuesta = await oClinica.buscarRegistro(tablaActual, id);

  ocultarFormularios();
  opActual = "modificar";
  pintarCabeceraTabla();

  if (!respuesta.ok) {
    mostrarAviso("warning", respuesta.mensaje);
    return;
  }

  await prepararFormRegistro(respuesta.datos.registro);
  document.querySelector("#resultadoBusqueda").innerHTML = "";
  frmRegistro.classList.remove("d-none");
}

// =====================================================================
// BORRADO
// =====================================================================

async function prepararBorrar() {
  let d = oClinica.tablas[tablaActual];

  frmBorrarId.reset();
  frmBorrarClave.reset();

  // Por clave alternativa (no todas las tablas la tienen; p. ej. citas no)
  let bloqueClave = document.querySelector("#bloqueBorrarClave");
  if (d.clave_alt) {
    let label = d.campos[d.clave_alt].label;
    document.querySelector("#tituloBorrarClave").textContent = label.toLowerCase();
    document.querySelector("#lblBorrarClave").textContent = label + " exacto";
    bloqueClave.classList.remove("d-none");
  } else {
    bloqueClave.classList.add("d-none");
  }

  // Lista con todos los registros
  let opciones = await oClinica.getOpciones(tablaActual);
  let html = "<option value=''>Elige un registro</option>";
  for (let op of opciones) {
    html += `<option value="${op.id}">${esc(op.texto)}</option>`;
  }
  document.querySelector("#lblBorrarLista").textContent = primeraMayuscula(d.singular);
  frmBorrarLista.lstBorrar.innerHTML = html;
}

function procesarBorrarPorId(oEvento) {
  oEvento.preventDefault();
  let id = parseInt(frmBorrarId.txtBorrarId.value.trim());

  if (isNaN(id) || id < 1) {
    mostrarAviso("warning", "El ID debe ser un número entero positivo.");
  } else {
    mostrarConfirmarBorrado({ id: id });
  }
}

function procesarBorrarPorClave(oEvento) {
  oEvento.preventDefault();
  let valor = frmBorrarClave.txtBorrarClave.value.trim();

  if (valor.length == 0) {
    mostrarAviso("warning", "Escribe el valor exacto del registro que quieres borrar.");
  } else {
    mostrarConfirmarBorrado({ valor: valor });
  }
}

function procesarBorrarDeLista(oEvento) {
  oEvento.preventDefault();
  let id = frmBorrarLista.lstBorrar.value;

  if (id === "") {
    mostrarAviso("warning", "Elige un registro de la lista.");
  } else {
    mostrarConfirmarBorrado({ id: id });
  }
}

/**
 * Muestra el registro y pide confirmación antes de borrarlo.
 * Avisa si hay registros de otras tablas que dependen de él.
 * @param {{id?: number, valor?: string}} criterio
 */
async function mostrarConfirmarBorrado(criterio) {
  let respuesta = criterio.id != null
    ? await oClinica.buscarRegistro(tablaActual, criterio.id)
    : await oClinica.buscarRegistroPorClave(tablaActual, criterio.valor);

  if (!respuesta.ok) {
    mostrarAviso("warning", respuesta.mensaje);
    return;
  }

  let { registro, dependencias } = respuesta.datos;
  let bloqueado = dependencias.some((x) => !x.nulable);

  ocultarFormularios();
  opActual = "borrar";
  pintarCabeceraTabla();

  let html = "<p><a class='link-secondary' href='#' data-op='borrar'><i class='bi bi-arrow-left me-1'></i>Elegir otro registro</a></p>";

  if (bloqueado) {
    html += `<div class="alert alert-warning"><h2 class="h6"><i class="bi bi-lock me-1"></i>No se puede borrar ${esc(articulo(tablaActual))}</h2>
      <p class="mb-2">Hay registros que dependen de este. Bórralos o cámbialos antes:</p><ul class="mb-0">`;
    for (let x of dependencias) {
      html += `<li><a href="#" data-accion="verHijos" data-hija="${x.tabla}" data-columna="${x.columna}" data-id="${registro.id}">
        ${x.total} ${esc(oClinica.tablas[x.tabla].titulo.toLowerCase())}</a></li>`;
    }
    html += "</ul></div>";
  } else {
    html += `<div class="alert alert-danger"><h2 class="h6 mb-1"><i class="bi bi-exclamation-octagon me-1"></i>¿Seguro que quieres borrar ${esc(articulo(tablaActual))}?</h2>
      <p class="mb-0">Esta acción no se puede deshacer.`;
    for (let x of dependencias) {
      let dh = oClinica.tablas[x.tabla];
      html += ` Hay ${x.total} registro${x.total == 1 ? "" : "s"} en «${esc(dh.titulo)}» que se quedará${x.total == 1 ? "" : "n"} sin «${esc(dh.campos[x.columna].label.toLowerCase())}».`;
    }
    html += "</p></div>";
  }

  html += htmlFicha(tablaActual, registro, false);
  html += `<div class="d-flex flex-wrap gap-2 mt-3">
    <button type="button" class="btn btn-danger" data-accion="confirmarBorrado" data-id="${registro.id}"${bloqueado ? " disabled" : ""}>
      <i class="bi bi-trash me-1"></i>Sí, borrar definitivamente</button>
    <button type="button" class="btn btn-outline-secondary" data-accion="ver" data-id="${registro.id}">No, cancelar</button></div>`;

  document.querySelector("#resultadoBusqueda").innerHTML = html;
}

async function procesarBorrar(id) {
  let respuesta = await oClinica.borrar(tablaActual, id);

  if (respuesta.ok) {
    // Si NO hay error: volver al listado de la tabla
    await mostrarFormulario(tablaActual, "listado");
    mostrarAviso("success", respuesta.mensaje);
  } else {
    mostrarAviso("danger", respuesta.mensaje);
  }
}

// =====================================================================
// UTILIDADES DE LA INTERFAZ
// =====================================================================

/**
 * Muestra un mensaje en la capa de avisos
 * @param {string} tipo - success, danger, warning, info
 * @param {string} mensaje
 */
function mostrarAviso(tipo, mensaje) {
  let iconos = { success: "bi-check-circle", danger: "bi-exclamation-triangle", warning: "bi-question-circle", info: "bi-info-circle" };

  document.querySelector("#avisos").innerHTML =
    `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      <i class="bi ${iconos[tipo]} me-2"></i>${esc(mensaje)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>`;
  window.scrollTo(0, 0);
}

/** "el propietario" / "la mascota" / "un propietario" / "una mascota" */
function articulo(tabla, indeterminado = false) {
  let d = oClinica.tablas[tabla];
  let femenino = d.genero == "a";
  if (indeterminado) {
    return (femenino ? "una " : "un ") + d.singular;
  }
  return (femenino ? "la " : "el ") + d.singular;
}

function primeraMayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
