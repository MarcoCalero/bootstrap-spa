"use strict";

// ======================================================================
// CLASES DE LAS ENTIDADES
// Cada clase guarda un registro de una tabla con propiedades privadas,
// getters/setters y toJSON() (lo usa JSON.stringify para enviarlo al backend).
// Se construyen a partir de un objeto con los mismos nombres que las columnas:
//   new Mascota({ nombre: "Toby", especie_id: 1, ... })
// ======================================================================

/** Registro de la tabla propietarios */
class Propietario {
  #id; #nombre; #apellidos; #dni; #telefono; #email; #direccion; #tipo_socio_id; #saldo_pendiente; #fecha_alta; #acepta_publicidad; #foto;

  constructor({ id = null, nombre = null, apellidos = null, dni = null, telefono = null, email = null, direccion = null, tipo_socio_id = null, saldo_pendiente = null, fecha_alta = null, acepta_publicidad = null, foto = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#apellidos = apellidos;
    this.#dni = dni;
    this.#telefono = telefono;
    this.#email = email;
    this.#direccion = direccion;
    this.#tipo_socio_id = tipo_socio_id;
    this.#saldo_pendiente = saldo_pendiente;
    this.#fecha_alta = fecha_alta;
    this.#acepta_publicidad = acepta_publicidad;
    this.#foto = foto;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get apellidos() { return this.#apellidos; }
  get dni() { return this.#dni; }
  get telefono() { return this.#telefono; }
  get email() { return this.#email; }
  get direccion() { return this.#direccion; }
  get tipo_socio_id() { return this.#tipo_socio_id; }
  get saldo_pendiente() { return this.#saldo_pendiente; }
  get fecha_alta() { return this.#fecha_alta; }
  get acepta_publicidad() { return this.#acepta_publicidad; }
  get foto() { return this.#foto; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set apellidos(apellidos) { this.#apellidos = apellidos; }
  set dni(dni) { this.#dni = dni; }
  set telefono(telefono) { this.#telefono = telefono; }
  set email(email) { this.#email = email; }
  set direccion(direccion) { this.#direccion = direccion; }
  set tipo_socio_id(tipo_socio_id) { this.#tipo_socio_id = tipo_socio_id; }
  set saldo_pendiente(saldo_pendiente) { this.#saldo_pendiente = saldo_pendiente; }
  set fecha_alta(fecha_alta) { this.#fecha_alta = fecha_alta; }
  set acepta_publicidad(acepta_publicidad) { this.#acepta_publicidad = acepta_publicidad; }
  set foto(foto) { this.#foto = foto; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellidos: this.#apellidos,
      dni: this.#dni,
      telefono: this.#telefono,
      email: this.#email,
      direccion: this.#direccion,
      tipo_socio_id: this.#tipo_socio_id,
      saldo_pendiente: this.#saldo_pendiente,
      fecha_alta: this.#fecha_alta,
      acepta_publicidad: this.#acepta_publicidad,
      foto: this.#foto,
    };
  }
}

/** Registro de la tabla mascotas */
class Mascota {
  #id; #nombre; #especie_id; #raza; #propietario_id; #num_chip; #peso_kg; #fecha_nacimiento; #vacunada; #esterilizada; #foto;

  constructor({ id = null, nombre = null, especie_id = null, raza = null, propietario_id = null, num_chip = null, peso_kg = null, fecha_nacimiento = null, vacunada = null, esterilizada = null, foto = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#especie_id = especie_id;
    this.#raza = raza;
    this.#propietario_id = propietario_id;
    this.#num_chip = num_chip;
    this.#peso_kg = peso_kg;
    this.#fecha_nacimiento = fecha_nacimiento;
    this.#vacunada = vacunada;
    this.#esterilizada = esterilizada;
    this.#foto = foto;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get especie_id() { return this.#especie_id; }
  get raza() { return this.#raza; }
  get propietario_id() { return this.#propietario_id; }
  get num_chip() { return this.#num_chip; }
  get peso_kg() { return this.#peso_kg; }
  get fecha_nacimiento() { return this.#fecha_nacimiento; }
  get vacunada() { return this.#vacunada; }
  get esterilizada() { return this.#esterilizada; }
  get foto() { return this.#foto; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set especie_id(especie_id) { this.#especie_id = especie_id; }
  set raza(raza) { this.#raza = raza; }
  set propietario_id(propietario_id) { this.#propietario_id = propietario_id; }
  set num_chip(num_chip) { this.#num_chip = num_chip; }
  set peso_kg(peso_kg) { this.#peso_kg = peso_kg; }
  set fecha_nacimiento(fecha_nacimiento) { this.#fecha_nacimiento = fecha_nacimiento; }
  set vacunada(vacunada) { this.#vacunada = vacunada; }
  set esterilizada(esterilizada) { this.#esterilizada = esterilizada; }
  set foto(foto) { this.#foto = foto; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      especie_id: this.#especie_id,
      raza: this.#raza,
      propietario_id: this.#propietario_id,
      num_chip: this.#num_chip,
      peso_kg: this.#peso_kg,
      fecha_nacimiento: this.#fecha_nacimiento,
      vacunada: this.#vacunada,
      esterilizada: this.#esterilizada,
      foto: this.#foto,
    };
  }
}

/** Registro de la tabla veterinarios */
class Veterinario {
  #id; #nombre; #apellidos; #num_colegiado; #especialidad_id; #telefono; #email; #anios_experiencia; #fecha_contratacion; #hace_urgencias; #foto;

  constructor({ id = null, nombre = null, apellidos = null, num_colegiado = null, especialidad_id = null, telefono = null, email = null, anios_experiencia = null, fecha_contratacion = null, hace_urgencias = null, foto = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#apellidos = apellidos;
    this.#num_colegiado = num_colegiado;
    this.#especialidad_id = especialidad_id;
    this.#telefono = telefono;
    this.#email = email;
    this.#anios_experiencia = anios_experiencia;
    this.#fecha_contratacion = fecha_contratacion;
    this.#hace_urgencias = hace_urgencias;
    this.#foto = foto;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get apellidos() { return this.#apellidos; }
  get num_colegiado() { return this.#num_colegiado; }
  get especialidad_id() { return this.#especialidad_id; }
  get telefono() { return this.#telefono; }
  get email() { return this.#email; }
  get anios_experiencia() { return this.#anios_experiencia; }
  get fecha_contratacion() { return this.#fecha_contratacion; }
  get hace_urgencias() { return this.#hace_urgencias; }
  get foto() { return this.#foto; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set apellidos(apellidos) { this.#apellidos = apellidos; }
  set num_colegiado(num_colegiado) { this.#num_colegiado = num_colegiado; }
  set especialidad_id(especialidad_id) { this.#especialidad_id = especialidad_id; }
  set telefono(telefono) { this.#telefono = telefono; }
  set email(email) { this.#email = email; }
  set anios_experiencia(anios_experiencia) { this.#anios_experiencia = anios_experiencia; }
  set fecha_contratacion(fecha_contratacion) { this.#fecha_contratacion = fecha_contratacion; }
  set hace_urgencias(hace_urgencias) { this.#hace_urgencias = hace_urgencias; }
  set foto(foto) { this.#foto = foto; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellidos: this.#apellidos,
      num_colegiado: this.#num_colegiado,
      especialidad_id: this.#especialidad_id,
      telefono: this.#telefono,
      email: this.#email,
      anios_experiencia: this.#anios_experiencia,
      fecha_contratacion: this.#fecha_contratacion,
      hace_urgencias: this.#hace_urgencias,
      foto: this.#foto,
    };
  }
}

/** Registro de la tabla citas */
class Cita {
  #id; #fecha_hora; #mascota_id; #veterinario_id; #servicio_id; #motivo; #precio_final; #observaciones; #atendida; #imagen;

  constructor({ id = null, fecha_hora = null, mascota_id = null, veterinario_id = null, servicio_id = null, motivo = null, precio_final = null, observaciones = null, atendida = null, imagen = null } = {}) {
    this.#id = id;
    this.#fecha_hora = fecha_hora;
    this.#mascota_id = mascota_id;
    this.#veterinario_id = veterinario_id;
    this.#servicio_id = servicio_id;
    this.#motivo = motivo;
    this.#precio_final = precio_final;
    this.#observaciones = observaciones;
    this.#atendida = atendida;
    this.#imagen = imagen;
  }

  get id() { return this.#id; }
  get fecha_hora() { return this.#fecha_hora; }
  get mascota_id() { return this.#mascota_id; }
  get veterinario_id() { return this.#veterinario_id; }
  get servicio_id() { return this.#servicio_id; }
  get motivo() { return this.#motivo; }
  get precio_final() { return this.#precio_final; }
  get observaciones() { return this.#observaciones; }
  get atendida() { return this.#atendida; }
  get imagen() { return this.#imagen; }

  set id(id) { this.#id = id; }
  set fecha_hora(fecha_hora) { this.#fecha_hora = fecha_hora; }
  set mascota_id(mascota_id) { this.#mascota_id = mascota_id; }
  set veterinario_id(veterinario_id) { this.#veterinario_id = veterinario_id; }
  set servicio_id(servicio_id) { this.#servicio_id = servicio_id; }
  set motivo(motivo) { this.#motivo = motivo; }
  set precio_final(precio_final) { this.#precio_final = precio_final; }
  set observaciones(observaciones) { this.#observaciones = observaciones; }
  set atendida(atendida) { this.#atendida = atendida; }
  set imagen(imagen) { this.#imagen = imagen; }

  toJSON() {
    return {
      id: this.#id,
      fecha_hora: this.#fecha_hora,
      mascota_id: this.#mascota_id,
      veterinario_id: this.#veterinario_id,
      servicio_id: this.#servicio_id,
      motivo: this.#motivo,
      precio_final: this.#precio_final,
      observaciones: this.#observaciones,
      atendida: this.#atendida,
      imagen: this.#imagen,
    };
  }
}

/** Registro de la tabla tipos_socio */
class TipoSocio {
  #id; #nombre; #fecha_creacion; #descripcion; #cuota_mensual; #descuento_pct; #activo; #imagen;

  constructor({ id = null, nombre = null, fecha_creacion = null, descripcion = null, cuota_mensual = null, descuento_pct = null, activo = null, imagen = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#fecha_creacion = fecha_creacion;
    this.#descripcion = descripcion;
    this.#cuota_mensual = cuota_mensual;
    this.#descuento_pct = descuento_pct;
    this.#activo = activo;
    this.#imagen = imagen;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get fecha_creacion() { return this.#fecha_creacion; }
  get descripcion() { return this.#descripcion; }
  get cuota_mensual() { return this.#cuota_mensual; }
  get descuento_pct() { return this.#descuento_pct; }
  get activo() { return this.#activo; }
  get imagen() { return this.#imagen; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set fecha_creacion(fecha_creacion) { this.#fecha_creacion = fecha_creacion; }
  set descripcion(descripcion) { this.#descripcion = descripcion; }
  set cuota_mensual(cuota_mensual) { this.#cuota_mensual = cuota_mensual; }
  set descuento_pct(descuento_pct) { this.#descuento_pct = descuento_pct; }
  set activo(activo) { this.#activo = activo; }
  set imagen(imagen) { this.#imagen = imagen; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      fecha_creacion: this.#fecha_creacion,
      descripcion: this.#descripcion,
      cuota_mensual: this.#cuota_mensual,
      descuento_pct: this.#descuento_pct,
      activo: this.#activo,
      imagen: this.#imagen,
    };
  }
}

/** Registro de la tabla especies */
class Especie {
  #id; #nombre; #esperanza_vida_anios; #fecha_alta; #es_exotica; #imagen;

  constructor({ id = null, nombre = null, esperanza_vida_anios = null, fecha_alta = null, es_exotica = null, imagen = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#esperanza_vida_anios = esperanza_vida_anios;
    this.#fecha_alta = fecha_alta;
    this.#es_exotica = es_exotica;
    this.#imagen = imagen;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get esperanza_vida_anios() { return this.#esperanza_vida_anios; }
  get fecha_alta() { return this.#fecha_alta; }
  get es_exotica() { return this.#es_exotica; }
  get imagen() { return this.#imagen; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set esperanza_vida_anios(esperanza_vida_anios) { this.#esperanza_vida_anios = esperanza_vida_anios; }
  set fecha_alta(fecha_alta) { this.#fecha_alta = fecha_alta; }
  set es_exotica(es_exotica) { this.#es_exotica = es_exotica; }
  set imagen(imagen) { this.#imagen = imagen; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      esperanza_vida_anios: this.#esperanza_vida_anios,
      fecha_alta: this.#fecha_alta,
      es_exotica: this.#es_exotica,
      imagen: this.#imagen,
    };
  }
}

/** Registro de la tabla especialidades */
class Especialidad {
  #id; #nombre; #fecha_alta; #descripcion; #recargo_consulta; #requiere_quirofano; #imagen;

  constructor({ id = null, nombre = null, fecha_alta = null, descripcion = null, recargo_consulta = null, requiere_quirofano = null, imagen = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#fecha_alta = fecha_alta;
    this.#descripcion = descripcion;
    this.#recargo_consulta = recargo_consulta;
    this.#requiere_quirofano = requiere_quirofano;
    this.#imagen = imagen;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get fecha_alta() { return this.#fecha_alta; }
  get descripcion() { return this.#descripcion; }
  get recargo_consulta() { return this.#recargo_consulta; }
  get requiere_quirofano() { return this.#requiere_quirofano; }
  get imagen() { return this.#imagen; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set fecha_alta(fecha_alta) { this.#fecha_alta = fecha_alta; }
  set descripcion(descripcion) { this.#descripcion = descripcion; }
  set recargo_consulta(recargo_consulta) { this.#recargo_consulta = recargo_consulta; }
  set requiere_quirofano(requiere_quirofano) { this.#requiere_quirofano = requiere_quirofano; }
  set imagen(imagen) { this.#imagen = imagen; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      fecha_alta: this.#fecha_alta,
      descripcion: this.#descripcion,
      recargo_consulta: this.#recargo_consulta,
      requiere_quirofano: this.#requiere_quirofano,
      imagen: this.#imagen,
    };
  }
}

/** Registro de la tabla servicios */
class Servicio {
  #id; #nombre; #fecha_alta; #descripcion; #precio_base; #duracion_min; #requiere_ayuno; #imagen;

  constructor({ id = null, nombre = null, fecha_alta = null, descripcion = null, precio_base = null, duracion_min = null, requiere_ayuno = null, imagen = null } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#fecha_alta = fecha_alta;
    this.#descripcion = descripcion;
    this.#precio_base = precio_base;
    this.#duracion_min = duracion_min;
    this.#requiere_ayuno = requiere_ayuno;
    this.#imagen = imagen;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get fecha_alta() { return this.#fecha_alta; }
  get descripcion() { return this.#descripcion; }
  get precio_base() { return this.#precio_base; }
  get duracion_min() { return this.#duracion_min; }
  get requiere_ayuno() { return this.#requiere_ayuno; }
  get imagen() { return this.#imagen; }

  set id(id) { this.#id = id; }
  set nombre(nombre) { this.#nombre = nombre; }
  set fecha_alta(fecha_alta) { this.#fecha_alta = fecha_alta; }
  set descripcion(descripcion) { this.#descripcion = descripcion; }
  set precio_base(precio_base) { this.#precio_base = precio_base; }
  set duracion_min(duracion_min) { this.#duracion_min = duracion_min; }
  set requiere_ayuno(requiere_ayuno) { this.#requiere_ayuno = requiere_ayuno; }
  set imagen(imagen) { this.#imagen = imagen; }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      fecha_alta: this.#fecha_alta,
      descripcion: this.#descripcion,
      precio_base: this.#precio_base,
      duracion_min: this.#duracion_min,
      requiere_ayuno: this.#requiere_ayuno,
      imagen: this.#imagen,
    };
  }
}
// ======================================================================
// CLASE GESTORA: todas las peticiones al backend pasan por aquí
// ======================================================================

class Clinica {
  #tablas = {};       // definición de las tablas (backend/get_tablas.php)
  #operaciones = {};  // operaciones de cada tabla: { listado: [texto, icono], ... }
  #opciones = {};     // caché de los desplegables: { especies: [{id, texto}], ... }

  get tablas() { return this.#tablas; }
  get operaciones() { return this.#operaciones; }

  /** Carga la definición de las tablas. Es lo primero que hace la aplicación. */
  async cargarDefiniciones() {
    let respuesta = await peticionGET("get_tablas.php");

    if (respuesta.ok) {
      this.#tablas = respuesta.datos.tablas;
      this.#operaciones = respuesta.datos.operaciones;
    }

    return respuesta;
  }

  /** Crea el objeto de la clase que corresponde a la tabla. */
  crearRegistro(tabla, datos) {
    const clases = {
      propietarios: Propietario,
      mascotas: Mascota,
      veterinarios: Veterinario,
      citas: Cita,
      tipos_socio: TipoSocio,
      especies: Especie,
      especialidades: Especialidad,
      servicios: Servicio,
    };
    return new clases[tabla](datos);
  }

  /** Tablas que tienen una clave foránea hacia esta: [{tabla, columna}] */
  tablasHijas(tabla) {
    let hijas = [];
    for (let [nombre, d] of Object.entries(this.#tablas)) {
      for (let [columna, campo] of Object.entries(d.campos)) {
        if (campo.tipo == "fk" && campo.tabla == tabla) {
          hijas.push({ tabla: nombre, columna: columna });
        }
      }
    }
    return hijas;
  }

  async resumen() {
    let respuesta = await peticionGET("get_resumen.php");

    return respuesta;
  }

  async listado(tabla) {
    let datos = new FormData();
    datos.append("t", tabla);

    let respuesta = await peticionGET("get_listado.php", datos);

    return respuesta;
  }

  /**
   * Listado parametrizado
   * @param {string} tabla
   * @param {Object} filtros - { campo: valor, campo_desde: valor, campo_hasta: valor, ... }
   */
  async filtrar(tabla, filtros) {
    let datos = new FormData();
    datos.append("t", tabla);
    for (let [clave, valor] of Object.entries(filtros)) {
      if (valor !== "") {
        datos.append(clave, valor);
      }
    }

    let respuesta = await peticionGET("get_filtrado.php", datos);

    return respuesta;
  }

  /** Búsqueda por un campo relevante (DNI, apellidos, fecha...). */
  async buscar(tabla, por, texto) {
    let datos = new FormData();
    datos.append("t", tabla);
    datos.append("por", por);
    datos.append("q", texto);

    let respuesta = await peticionGET("buscar.php", datos);

    return respuesta;
  }

  /** Un registro por su clave primaria. */
  async buscarRegistro(tabla, id) {
    let datos = new FormData();
    datos.append("t", tabla);
    datos.append("id", id);

    let respuesta = await peticionGET("get_registro.php", datos);

    return respuesta;
  }

  /** Un registro por su clave alternativa (DNI, nº de colegiado, nº de chip, nombre). */
  async buscarRegistroPorClave(tabla, valor) {
    let datos = new FormData();
    datos.append("t", tabla);
    datos.append("valor", valor);

    let respuesta = await peticionGET("get_registro.php", datos);

    return respuesta;
  }

  /**
   * Opciones de un desplegable. Se guardan en caché hasta que cambian los datos.
   * @returns {Promise<Array<{id: number, texto: string}>>}
   */
  async getOpciones(tabla) {
    if (!this.#opciones[tabla]) {
      let datos = new FormData();
      datos.append("t", tabla);

      let respuesta = await peticionGET("get_opciones.php", datos);

      if (!respuesta.ok) {
        return [];
      }
      this.#opciones[tabla] = respuesta.datos;
    }
    return this.#opciones[tabla];
  }

  /** Opciones ya cargadas (para pintar un desplegable sin esperar). */
  opcionesEnCache(tabla) {
    return this.#opciones[tabla] ?? [];
  }

  /**
   * Alta de un registro
   * @param {string} tabla
   * @param {Object} oRegistro - Objeto de una de las clases de arriba
   * @param {File} imagen
   */
  async alta(tabla, oRegistro, imagen) {
    let datos = new FormData();

    // Todos los datos van en un solo parámetro en formato JSON (como en el
    // ejemplo de componentes) y la imagen como archivo aparte.
    datos.append("t", tabla);
    datos.append("registro", JSON.stringify(oRegistro));
    datos.append("imagen", imagen);

    let respuesta = await peticionPOST("alta.php", datos);

    if (respuesta.ok) {
      this.#opciones = {}; // los desplegables han cambiado
    }
    return respuesta;
  }

  /**
   * Modificación de un registro. La imagen es opcional.
   */
  async modificar(tabla, oRegistro, imagen = null) {
    let datos = new FormData();

    datos.append("t", tabla);
    datos.append("registro", JSON.stringify(oRegistro));
    if (imagen) {
      datos.append("imagen", imagen);
    }

    let respuesta = await peticionPOST("modificar.php", datos);

    if (respuesta.ok) {
      this.#opciones = {};
    }
    return respuesta;
  }

  async borrar(tabla, id) {
    let datos = new FormData();
    datos.append("t", tabla);
    datos.append("id", id);

    let respuesta = await peticionPOST("borrar.php", datos);

    if (respuesta.ok) {
      this.#opciones = {};
    }
    return respuesta;
  }

  /**
   * Tabla HTML sencilla con todos los registros, para la ventana de impresión
   * (listado.html la pide a través de window.opener).
   */
  async listadoImprimible(tabla) {
    let listado = "";
    let d = this.#tablas[tabla];

    let respuesta = await this.listado(tabla);

    if (!respuesta.ok) {
      listado = "<p>" + esc(respuesta.mensaje) + "</p>";
    } else {
      let columnas = Object.entries(d.campos).filter(([, campo]) => campo.lista);

      listado = "<table class='table table-sm table-striped'>";
      listado += "<thead><tr><th>ID</th>";
      for (let [, campo] of columnas) {
        listado += "<th>" + esc(campo.label) + "</th>";
      }
      listado += "</tr></thead><tbody>";

      for (let fila of respuesta.datos) {
        listado += "<tr><td>" + fila.id + "</td>";
        for (let [nombre, campo] of columnas) {
          listado += "<td>" + esc(textoValor(campo, fila, nombre)) + "</td>";
        }
        listado += "</tr>";
      }
      listado += "</tbody></table>";
      listado += "<p>Total: " + respuesta.datos.length + " registros</p>";
    }

    return listado;
  }
}

// ======================================================================
// UTILIDADES DE FORMATO (las usan codigo.js y listado.html)
// ======================================================================

/** Escapa un texto para meterlo en HTML. */
function esc(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** MySQL devuelve 1/0 y PostgreSQL true/false: los dos valen. */
function esVerdadero(valor) {
  return valor === true || valor == 1 || valor === "t";
}

/** "2025-03-14" -> "14/03/2025" */
function formatearFecha(valor) {
  if (!valor) return "";
  return String(valor).slice(0, 10).split("-").reverse().join("/");
}

/** "2025-03-14 10:30:00" -> "14/03/2025 10:30" */
function formatearFechaHora(valor) {
  if (!valor) return "";
  return formatearFecha(valor) + " " + String(valor).slice(11, 16);
}

function formatearNumero(valor, decimales = 2) {
  return Number(valor).toLocaleString("es-ES", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

/** Fecha de hoy en formato AAAA-MM-DD (la de los input type="date"). */
function fechaHoy() {
  let hoy = new Date();
  hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  return hoy.toISOString().slice(0, 10);
}

/** Ruta de la imagen de un registro (o la imagen por defecto). */
function urlImagen(ruta) {
  return ruta ? ruta : "img/sin-imagen.png";
}

/** Valor de un campo como texto plano (listado imprimible, etiquetas...). */
function textoValor(campo, fila, nombre) {
  let valor = fila[nombre];

  switch (campo.tipo) {
    case "bool":
      return esVerdadero(valor) ? "Sí" : "No";
    case "fk":
      return fila[nombre + "__txt"] ?? "-";
    case "fecha":
      return formatearFecha(valor);
    case "fechahora":
      return formatearFechaHora(valor);
    case "decimal":
      return valor == null ? "" : formatearNumero(valor) + (campo.moneda ? " €" : "");
    case "entero":
      return valor == null ? "" : formatearNumero(valor, 0);
    default:
      return valor == null || valor === "" ? "-" : String(valor);
  }
}
