
/* =========================================================
   REFERENCIAS DEL HTML
   ========================================================= */

const paginaCategorias = document.getElementById("paginaCategorias");
const URL_CATEGORIAS = paginaCategorias.dataset.urlCategorias;

const formCategoria = document.getElementById("formCategoria");
const idCategoria = document.getElementById("idCategoria");
const nombreCategoria = document.getElementById("nombreCategoria");
const descripcionCategoria = document.getElementById("descripcionCategoria");

const btnGuardarCategoria = document.getElementById("btnGuardarCategoria");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");
const btnActualizarCategorias = document.getElementById("btnActualizarCategorias");

const tituloFormularioCategoria =
    document.getElementById("tituloFormularioCategoria");

const textoFormularioCategoria =
    document.getElementById("textoFormularioCategoria");

const tablaCategorias = document.getElementById("tablaCategorias");
const contadorCategorias = document.getElementById("contadorCategorias");

const cargandoCategorias = document.getElementById("cargandoCategorias");
const contenedorTablaCategorias =
    document.getElementById("contenedorTablaCategorias");

const categoriasVacias = document.getElementById("categoriasVacias");
const tituloCategoriasVacias =
    document.getElementById("tituloCategoriasVacias");

const textoCategoriasVacias =
    document.getElementById("textoCategoriasVacias");

const filtroEstadoCategorias =
    document.getElementById("filtroEstadoCategorias");

const mensajeCategorias = document.getElementById("mensajeCategorias");
const iconoMensajeCategorias =
    document.getElementById("iconoMensajeCategorias");

const textoMensajeCategorias =
    document.getElementById("textoMensajeCategorias");

const btnCerrarMensajeCategorias =
    document.getElementById("btnCerrarMensajeCategorias");


/* =========================================================
   ESTADO DE LA APLICACIÓN
   ========================================================= */

// Conservamos las categorías recibidas del backend en memoria.
let todasLasCategorias = [];

let cargandoDatos = false;
let guardandoCategoria = false;
let procesandoAccion = false;


/* =========================================================
   MENSAJES
   ========================================================= */

function mostrarMensaje(mensaje, tipo = "success") {

    mensajeCategorias.classList.remove(
        "d-none",
        "alert-success",
        "alert-danger",
        "alert-warning"
    );

    mensajeCategorias.classList.add(`alert-${tipo}`);

    iconoMensajeCategorias.className =
        tipo === "success"
            ? "bi bi-check-circle me-2"
            : tipo === "warning"
                ? "bi bi-exclamation-triangle me-2"
                : "bi bi-exclamation-circle me-2";

    iconoMensajeCategorias.setAttribute("aria-hidden", "true");

    textoMensajeCategorias.textContent = mensaje;
}


function ocultarMensaje() {
    mensajeCategorias.classList.add("d-none");
}


/* =========================================================
   RESPUESTAS DE LA API
   ========================================================= */

async function procesarRespuesta(respuesta) {

    const contenido = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new Error(
            contenido?.mensaje ||
            contenido?.message ||
            "No se pudo completar la operación."
        );
    }

    return contenido;
}


/* =========================================================
   MODO REGISTRO Y MODO EDICIÓN
   ========================================================= */

function prepararFormularioEdicion(categoria) {

    idCategoria.value = categoria.idCategoria;
    nombreCategoria.value = categoria.nombre;
    descripcionCategoria.value = categoria.descripcion || "";

    tituloFormularioCategoria.textContent = "Editar categoría";

    textoFormularioCategoria.textContent =
        "Actualiza el nombre o la descripción de esta categoría.";

    btnGuardarCategoria.innerHTML =
        '<i class="bi bi-check-lg me-2" aria-hidden="true"></i>Guardar cambios';

    btnCancelarEdicion.classList.remove("d-none");

    // Llevamos al usuario al formulario en pantallas pequeñas.
    formCategoria.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    nombreCategoria.focus();
}


function limpiarFormulario() {

    formCategoria.reset();

    idCategoria.value = "";

    tituloFormularioCategoria.textContent = "Nueva categoría";

    textoFormularioCategoria.textContent =
        "Registra una categoría para tus platos.";

    btnGuardarCategoria.innerHTML =
        '<i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Registrar categoría';

    btnCancelarEdicion.classList.add("d-none");
}


/* =========================================================
   CREAR ELEMENTOS DE LA TABLA
   ========================================================= */

function crearCelda(texto, clase = "") {

    const celda = document.createElement("td");

    celda.textContent = texto;

    if (clase) {
        celda.className = clase;
    }

    return celda;
}


function crearBotonAccion(categoria, accion, texto, icono, clase) {

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = `categoria-btn-accion ${clase}`;

    boton.dataset.accion = accion;
    boton.dataset.idCategoria = categoria.idCategoria;

    boton.title = texto;
    boton.setAttribute(
        "aria-label",
        `${texto}: ${categoria.nombre}`
    );

    const elementoIcono = document.createElement("i");

    elementoIcono.className = icono;
    elementoIcono.setAttribute("aria-hidden", "true");

    boton.append(
        elementoIcono,
        document.createTextNode(texto)
    );

    return boton;
}


/* =========================================================
   RENDERIZAR CATEGORÍAS
   ========================================================= */

function renderizarCategorias() {

    const filtro = filtroEstadoCategorias.value;

    const categoriasFiltradas = todasLasCategorias.filter(categoria => {

        if (filtro === "activas") {
            return categoria.activo === true;
        }

        if (filtro === "inactivas") {
            return categoria.activo === false;
        }

        return true;
    });

    tablaCategorias.replaceChildren();

    contadorCategorias.textContent =
        `${categoriasFiltradas.length} ${categoriasFiltradas.length === 1
            ? "categoría"
            : "categorías"
        }`;

    if (categoriasFiltradas.length === 0) {

        contenedorTablaCategorias.classList.add("d-none");
        categoriasVacias.classList.remove("d-none");

        if (todasLasCategorias.length === 0) {

            tituloCategoriasVacias.textContent =
                "No hay categorías registradas";

            textoCategoriasVacias.textContent =
                "Registra una categoría para comenzar a organizar tus platos.";

        } else {

            tituloCategoriasVacias.textContent =
                "No hay categorías para mostrar";

            textoCategoriasVacias.textContent =
                "No existen categorías que coincidan con el filtro seleccionado.";
        }

        return;
    }

    categoriasVacias.classList.add("d-none");
    contenedorTablaCategorias.classList.remove("d-none");


    categoriasFiltradas.forEach(categoria => {

        const fila = document.createElement("tr");


        // Nombre.
        const celdaNombre = crearCelda(
            categoria.nombre,
            "ps-4"
        );


        // Descripción.
        const celdaDescripcion = crearCelda(
            categoria.descripcion || "Sin descripción"
        );


        // Estado.
        const celdaEstado = document.createElement("td");

        const insignia = document.createElement("span");

        insignia.classList.add(
            "badge",
            "rounded-pill",
            categoria.activo ? "bg-success" : "bg-secondary"
        );

        const iconoEstado = document.createElement("i");

        iconoEstado.className = categoria.activo
            ? "bi bi-check-circle-fill me-1"
            : "bi bi-pause-circle-fill me-1";

        iconoEstado.setAttribute("aria-hidden", "true");

        insignia.append(
            iconoEstado,
            document.createTextNode(
                categoria.activo ? "Activa" : "Inactiva"
            )
        );

        celdaEstado.appendChild(insignia);


        // Acciones.
        const celdaAcciones = document.createElement("td");

        celdaAcciones.className = "text-end pe-4";

        const contenedorAcciones = document.createElement("div");

        contenedorAcciones.className =
            "d-inline-flex flex-wrap justify-content-end gap-2";


        contenedorAcciones.appendChild(
            crearBotonAccion(
                categoria,
                "editar",
                "Editar",
                "bi bi-pencil",
                "categoria-btn-editar"
            )
        );


        if (categoria.activo) {

            contenedorAcciones.appendChild(
                crearBotonAccion(
                    categoria,
                    "desactivar",
                    "Desactivar",
                    "bi bi-pause-circle",
                    "categoria-btn-desactivar"
                )
            );

        } else {

            contenedorAcciones.appendChild(
                crearBotonAccion(
                    categoria,
                    "activar",
                    "Activar",
                    "bi bi-check-circle",
                    "categoria-btn-activar"
                )
            );
        }


        celdaAcciones.appendChild(contenedorAcciones);

        fila.append(
            celdaNombre,
            celdaDescripcion,
            celdaEstado,
            celdaAcciones
        );

        tablaCategorias.appendChild(fila);
    });
}


/* =========================================================
   CONSULTAR TODAS LAS CATEGORÍAS
   ========================================================= */

async function cargarCategorias() {

    if (cargandoDatos) {
        return;
    }

    cargandoDatos = true;

    btnActualizarCategorias.disabled = true;

    cargandoCategorias.classList.remove("d-none");
    contenedorTablaCategorias.classList.add("d-none");
    categoriasVacias.classList.add("d-none");

    ocultarMensaje();

    try {

        const respuesta = await fetch(URL_CATEGORIAS);

        const categorias = await procesarRespuesta(respuesta);

        if (!Array.isArray(categorias)) {
            throw new Error(
                "El servidor devolvió un formato de categorías inesperado."
            );
        }

        todasLasCategorias = categorias;

        renderizarCategorias();

    } catch (error) {

        console.error("Error al cargar las categorías:", error);

        contenedorTablaCategorias.classList.add("d-none");
        categoriasVacias.classList.add("d-none");

        mostrarMensaje(
            error.message || "No se pudieron cargar las categorías.",
            "danger"
        );

    } finally {

        cargandoCategorias.classList.add("d-none");

        btnActualizarCategorias.disabled = false;

        cargandoDatos = false;
    }
}


/* =========================================================
   REGISTRAR Y EDITAR CATEGORÍAS
   ========================================================= */

formCategoria.addEventListener("submit", async evento => {

    evento.preventDefault();

    if (guardandoCategoria || procesandoAccion) {
        return;
    }

    const nombre = nombreCategoria.value.trim();
    const descripcion = descripcionCategoria.value.trim();

    if (!nombre) {

        mostrarMensaje(
            "El nombre de la categoría es obligatorio.",
            "warning"
        );

        nombreCategoria.focus();

        return;
    }

    const editando = idCategoria.value !== "";

    const id = idCategoria.value;

    const url = editando
        ? `${URL_CATEGORIAS}/${encodeURIComponent(id)}`
        : URL_CATEGORIAS;

    const metodo = editando ? "PUT" : "POST";

    guardandoCategoria = true;

    btnGuardarCategoria.disabled = true;
    ocultarMensaje();

    try {

        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nombre,
                descripcion: descripcion || null
            })
        });

        await procesarRespuesta(respuesta);

        limpiarFormulario();

        await cargarCategorias();

        mostrarMensaje(
            editando
                ? "Categoría actualizada correctamente."
                : "Categoría registrada correctamente.",
            "success"
        );

    } catch (error) {

        console.error("Error al guardar la categoría:", error);

        mostrarMensaje(
            error.message || "No se pudo guardar la categoría.",
            "danger"
        );

    } finally {

        btnGuardarCategoria.disabled = false;

        guardandoCategoria = false;
    }
});


/* =========================================================
   ACCIONES DEL LISTADO
   ========================================================= */

// Delegación de eventos: funciona aunque se reconstruyan las filas.
tablaCategorias.addEventListener("click", async evento => {

    const boton = evento.target.closest(
        "button[data-accion][data-id-categoria]"
    );

    if (!boton || procesandoAccion || guardandoCategoria) {
        return;
    }

    const id = boton.dataset.idCategoria;
    const accion = boton.dataset.accion;

    const categoria = todasLasCategorias.find(
        item => String(item.idCategoria) === String(id)
    );

    if (!categoria) {
        mostrarMensaje(
            "No se encontró la categoría seleccionada.",
            "warning"
        );

        return;
    }


    // Editar: cargamos los datos en el formulario.
    if (accion === "editar") {

        prepararFormularioEdicion(categoria);

        ocultarMensaje();

        return;
    }


    let url;
    let mensajeConfirmacion;
    let mensajeExito;

    if (accion === "desactivar") {

        url = `${URL_CATEGORIAS}/${encodeURIComponent(id)}/desactivar`;

        mensajeConfirmacion =
            `¿Deseas desactivar la categoría "${categoria.nombre}"? Sus platos dejarán de aparecer como disponibles para nuevas comandas.`;

        mensajeExito = "Categoría desactivada correctamente.";

    } else if (accion === "activar") {

        url = `${URL_CATEGORIAS}/${encodeURIComponent(id)}/activar`;

        mensajeConfirmacion =
            `¿Deseas volver a activar la categoría "${categoria.nombre}"?`;

        mensajeExito = "Categoría activada correctamente.";

    } else {

        return;
    }


    if (!window.confirm(mensajeConfirmacion)) {
        return;
    }

    procesandoAccion = true;

    boton.disabled = true;

    ocultarMensaje();

    try {

        const respuesta = await fetch(url, {
            method: "PATCH"
        });

        await procesarRespuesta(respuesta);

        await cargarCategorias();

        mostrarMensaje(mensajeExito, "success");

    } catch (error) {

        console.error("Error al cambiar el estado de la categoría:", error);

        mostrarMensaje(
            error.message || "No se pudo cambiar el estado de la categoría.",
            "danger"
        );

    } finally {

        procesandoAccion = false;
    }
});


/* =========================================================
   EVENTOS SECUNDARIOS
   ========================================================= */

// Cambiar entre todas, activas e inactivas.
filtroEstadoCategorias.addEventListener("change", renderizarCategorias);


// Actualizar el listado desde el backend.
btnActualizarCategorias.addEventListener("click", cargarCategorias);


// Cancelar una edición.
btnCancelarEdicion.addEventListener("click", () => {

    limpiarFormulario();

    ocultarMensaje();
});


// Ocultar el mensaje sin eliminar el elemento del DOM.
btnCerrarMensajeCategorias.addEventListener("click", ocultarMensaje);


/* =========================================================
   CARGA INICIAL
   ========================================================= */

cargarCategorias();
