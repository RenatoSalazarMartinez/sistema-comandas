
/* =========================================================
   REFERENCIAS DEL HTML
   ========================================================= */

const paginaPlatos = document.getElementById("paginaPlatos");

const URL_PLATOS = paginaPlatos.dataset.urlPlatos;
const URL_CATEGORIAS = paginaPlatos.dataset.urlCategorias;

const formPlato = document.getElementById("formPlato");
const idPlato = document.getElementById("idPlato");
const nombrePlato = document.getElementById("nombrePlato");
const descripcionPlato = document.getElementById("descripcionPlato");
const precioPlato = document.getElementById("precioPlato");
const imagenPlato = document.getElementById("imagenPlato");
const categoriaPlato = document.getElementById("categoriaPlato");
const disponiblePlato = document.getElementById("disponiblePlato");

const btnGuardarPlato = document.getElementById("btnGuardarPlato");
const btnCancelarEdicionPlato =
    document.getElementById("btnCancelarEdicionPlato");
const btnActualizarPlatos = document.getElementById("btnActualizarPlatos");

const tituloFormularioPlato =
    document.getElementById("tituloFormularioPlato");
const textoFormularioPlato =
    document.getElementById("textoFormularioPlato");

const tablaPlatos = document.getElementById("tablaPlatos");
const contadorPlatos = document.getElementById("contadorPlatos");

const busquedaPlatos = document.getElementById("busquedaPlatos");
const filtroCategoriaPlatos =
    document.getElementById("filtroCategoriaPlatos");
const filtroEstadoPlatos =
    document.getElementById("filtroEstadoPlatos");

const cargandoPlatos = document.getElementById("cargandoPlatos");
const contenedorTablaPlatos =
    document.getElementById("contenedorTablaPlatos");
const platosVacios = document.getElementById("platosVacios");

const tituloPlatosVacios =
    document.getElementById("tituloPlatosVacios");
const textoPlatosVacios =
    document.getElementById("textoPlatosVacios");
const iconoPlatosVacios =
    document.getElementById("iconoPlatosVacios");

const mensajePlatos = document.getElementById("mensajePlatos");
const iconoMensajePlatos =
    document.getElementById("iconoMensajePlatos");
const textoMensajePlatos =
    document.getElementById("textoMensajePlatos");
const btnCerrarMensajePlatos =
    document.getElementById("btnCerrarMensajePlatos");


/* =========================================================
   ESTADO DE LA PANTALLA
   ========================================================= */

let todosLosPlatos = [];
let categoriasActivas = [];

let cargandoDatos = false;
let guardandoPlato = false;

let procesandoEstadoPlato = false;

/* =========================================================
   UTILIDADES
   ========================================================= */

function formatearPrecio(precio) {

    const numero = Number(precio);

    if (!Number.isFinite(numero)) {
        return "S/ 0.00";
    }

    return `S/ ${numero.toFixed(2)}`;
}


function crearElemento(etiqueta, clases = "", texto = null) {

    const elemento = document.createElement(etiqueta);

    if (clases) {
        elemento.className = clases;
    }

    if (texto !== null) {
        elemento.textContent = texto;
    }

    return elemento;
}


function crearIcono(clases) {

    const icono = crearElemento("i", clases);

    icono.setAttribute("aria-hidden", "true");

    return icono;
}


async function procesarRespuesta(respuesta) {

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new Error(
            datos?.mensaje ||
            datos?.message ||
            `La solicitud no se pudo completar. Código: ${respuesta.status}`
        );
    }

    return datos;
}


/* =========================================================
   MENSAJES
   ========================================================= */

function mostrarMensaje(mensaje, tipo = "success") {

    mensajePlatos.classList.remove(
        "d-none",
        "alert-success",
        "alert-danger",
        "alert-warning"
    );

    mensajePlatos.classList.add(`alert-${tipo}`);

    iconoMensajePlatos.className =
        tipo === "success"
            ? "bi bi-check-circle me-2"
            : tipo === "warning"
                ? "bi bi-exclamation-triangle me-2"
                : "bi bi-exclamation-circle me-2";

    textoMensajePlatos.textContent = mensaje;
}


function ocultarMensaje() {
    mensajePlatos.classList.add("d-none");
}


/* =========================================================
   CATEGORÍAS
   ========================================================= */

// Solo las categorías activas se pueden asignar a un plato.
async function cargarCategoriasActivas() {

    const respuesta = await fetch(URL_CATEGORIAS);
    const categorias = await procesarRespuesta(respuesta);

    if (!Array.isArray(categorias)) {
        throw new Error("El servidor devolvió un formato de categorías inesperado.");
    }

    categoriasActivas = categorias.filter(
        categoria => categoria.activo === true
    );

    categoriaPlato.replaceChildren();

    const opcionInicial = crearElemento(
        "option",
        "",
        "Selecciona una categoría"
    );

    opcionInicial.value = "";
    categoriaPlato.appendChild(opcionInicial);

    categoriasActivas
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
        .forEach(categoria => {

            const opcion = crearElemento(
                "option",
                "",
                categoria.nombre
            );

            opcion.value = categoria.idCategoria;

            categoriaPlato.appendChild(opcion);
        });

    categoriaPlato.disabled = categoriasActivas.length === 0;

    if (categoriasActivas.length === 0) {
        opcionInicial.textContent = "No hay categorías activas";
    }
}


// El filtro incluye las categorías activas y las que siguen asociadas
// a platos existentes, aunque esas categorías ya estén desactivadas.
function actualizarFiltroCategorias() {

    const seleccionAnterior = filtroCategoriaPlatos.value;
    const mapaCategorias = new Map();

    categoriasActivas.forEach(categoria => {
        mapaCategorias.set(
            String(categoria.idCategoria),
            categoria.nombre
        );
    });

    todosLosPlatos.forEach(plato => {

        if (plato.idCategoria != null) {
            const id = String(plato.idCategoria);

            if (!mapaCategorias.has(id)) {
                mapaCategorias.set(
                    id,
                    plato.nombreCategoria || `Categoría #${id} (inactiva)`
                );
            }
        }
    });

    filtroCategoriaPlatos.replaceChildren();

    const opcionTodas = crearElemento(
        "option",
        "",
        "Todas las categorías"
    );

    opcionTodas.value = "";
    filtroCategoriaPlatos.appendChild(opcionTodas);

    [...mapaCategorias.entries()]
        .sort((a, b) => a[1].localeCompare(b[1], "es"))
        .forEach(([id, nombre]) => {

            const opcion = crearElemento("option", "", nombre);
            opcion.value = id;

            filtroCategoriaPlatos.appendChild(opcion);
        });

    if (
        [...filtroCategoriaPlatos.options]
            .some(opcion => opcion.value === seleccionAnterior)
    ) {
        filtroCategoriaPlatos.value = seleccionAnterior;
    }
}


/* =========================================================
   FORMULARIO: REGISTRO Y EDICIÓN
   ========================================================= */

function limpiarFormulario() {

    formPlato.reset();

    idPlato.value = "";
    disponiblePlato.checked = true;

    tituloFormularioPlato.textContent = "Nuevo plato";

    textoFormularioPlato.textContent =
        "Registra un plato para el menú.";

    btnGuardarPlato.innerHTML =
        '<i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Registrar plato';

    btnCancelarEdicionPlato.classList.add("d-none");

    categoriaPlato.value = "";
}


function prepararEdicionPlato(plato) {

    idPlato.value = plato.idPlato;
    nombrePlato.value = plato.nombre || "";
    descripcionPlato.value = plato.descripcion || "";
    precioPlato.value = plato.precio ?? "";
    imagenPlato.value = plato.imagen || "";
    disponiblePlato.checked = plato.disponible === true;

    const categoriaDisponible = categoriasActivas.some(
        categoria => String(categoria.idCategoria) === String(plato.idCategoria)
    );

    if (categoriaDisponible) {

        categoriaPlato.value = String(plato.idCategoria);

    } else {

        categoriaPlato.value = "";

        mostrarMensaje(
            "La categoría actual del plato está inactiva. Para guardar cambios, selecciona una categoría activa.",
            "warning"
        );
    }

    tituloFormularioPlato.textContent = "Editar plato";

    textoFormularioPlato.textContent =
        "Actualiza los datos y la categoría del plato.";

    btnGuardarPlato.innerHTML =
        '<i class="bi bi-check-lg me-2" aria-hidden="true"></i>Guardar cambios';

    btnCancelarEdicionPlato.classList.remove("d-none");

    formPlato.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    nombrePlato.focus();
}


/* =========================================================
   INSIGNIAS Y ACCIONES
   ========================================================= */

function crearInsignia(texto, clase, iconoClase) {

    const insignia = crearElemento(
        "span",
        `plato-badge ${clase}`
    );

    insignia.append(
        crearIcono(iconoClase),
        document.createTextNode(texto)
    );

    return insignia;
}


function crearBotonEditar(plato) {

    const boton = crearElemento(
        "button",
        "plato-btn-accion plato-btn-editar"
    );

    boton.type = "button";
    boton.dataset.accion = "editar";
    boton.dataset.idPlato = plato.idPlato;
    boton.title = `Editar ${plato.nombre}`;
    boton.setAttribute("aria-label", `Editar ${plato.nombre}`);

    boton.append(
        crearIcono("bi bi-pencil"),
        document.createTextNode("Editar")
    );

    return boton;
}


function crearBotonEstadoPlato(plato) {

    const estaActivo = plato.activo === true;

    const accion = estaActivo ? "desactivar" : "activar";
    const texto = estaActivo ? "Desactivar" : "Activar";
    const icono = estaActivo
        ? "bi bi-pause-circle"
        : "bi bi-check-circle";

    const clase = estaActivo
        ? "plato-btn-desactivar"
        : "plato-btn-activar";

    const boton = crearElemento(
        "button",
        `plato-btn-accion ${clase}`
    );

    boton.type = "button";
    boton.dataset.accion = accion;
    boton.dataset.idPlato = plato.idPlato;
    boton.title = `${texto} ${plato.nombre}`;

    boton.setAttribute(
        "aria-label",
        `${texto} ${plato.nombre}`
    );

    boton.append(
        crearIcono(icono),
        document.createTextNode(texto)
    );

    return boton;
}


/* =========================================================
   TABLA DE PLATOS
   ========================================================= */

function renderizarPlatos() {

    const textoBusqueda = busquedaPlatos.value
        .trim()
        .toLocaleLowerCase("es-PE");

    const categoriaSeleccionada = filtroCategoriaPlatos.value;
    const estadoSeleccionado = filtroEstadoPlatos.value;

    const platosFiltrados = todosLosPlatos.filter(plato => {

        const textoPlato =
            `${plato.nombre || ""} ${plato.descripcion || ""}`
                .toLocaleLowerCase("es-PE");

        const coincideBusqueda =
            textoBusqueda === "" ||
            textoPlato.includes(textoBusqueda);

        const coincideCategoria =
            categoriaSeleccionada === "" ||
            String(plato.idCategoria) === categoriaSeleccionada;

        const coincideEstado =
            estadoSeleccionado === "todos" ||
            (estadoSeleccionado === "activos" && plato.activo === true) ||
            (estadoSeleccionado === "inactivos" && plato.activo === false);

        return coincideBusqueda && coincideCategoria && coincideEstado;
    });

    tablaPlatos.replaceChildren();

    contadorPlatos.textContent =
        `${platosFiltrados.length} ${platosFiltrados.length === 1 ? "plato" : "platos"
        }`;

    if (platosFiltrados.length === 0) {

        contenedorTablaPlatos.classList.add("d-none");
        platosVacios.classList.remove("d-none");

        if (todosLosPlatos.length === 0) {

            iconoPlatosVacios.className = "bi bi-egg-fried text-secondary";

            tituloPlatosVacios.textContent =
                "No hay platos registrados";

            textoPlatosVacios.textContent =
                "Registra tu primer plato para comenzar a organizar el menú.";

        } else {

            iconoPlatosVacios.className = "bi bi-search text-secondary";

            tituloPlatosVacios.textContent =
                "No se encontraron platos";

            textoPlatosVacios.textContent =
                "Prueba cambiando la búsqueda o los filtros seleccionados.";
        }

        return;
    }

    platosVacios.classList.add("d-none");
    contenedorTablaPlatos.classList.remove("d-none");


    platosFiltrados.forEach(plato => {

        const fila = document.createElement("tr");


        // Nombre y descripción.
        const celdaPlato = crearElemento("td", "ps-4");

        const nombre = crearElemento(
            "div",
            "fw-semibold",
            plato.nombre || "Plato sin nombre"
        );

        celdaPlato.appendChild(nombre);

        if (plato.descripcion) {

            const descripcion = crearElemento(
                "div",
                "small text-secondary mt-1",
                plato.descripcion
            );

            celdaPlato.appendChild(descripcion);
        }


        // Categoría.
        const celdaCategoria = crearElemento(
            "td",
            "",
            plato.nombreCategoria || "Sin categoría"
        );


        // Precio.
        const celdaPrecio = crearElemento(
            "td",
            "",
            formatearPrecio(plato.precio)
        );


        // Disponibilidad del plato.
        const celdaDisponibilidad = document.createElement("td");

        celdaDisponibilidad.appendChild(
            crearInsignia(
                plato.disponible ? "Disponible" : "No disponible",
                plato.disponible
                    ? "plato-badge-disponible"
                    : "plato-badge-no-disponible",
                plato.disponible
                    ? "bi bi-check-circle"
                    : "bi bi-clock"
            )
        );


        // Estado de activación.
        const celdaEstado = document.createElement("td");

        celdaEstado.appendChild(
            crearInsignia(
                plato.activo ? "Activo" : "Inactivo",
                plato.activo
                    ? "plato-badge-activo"
                    : "plato-badge-inactivo",
                plato.activo
                    ? "bi bi-check-circle-fill"
                    : "bi bi-pause-circle-fill"
            )
        );


        // Acción de edición.
        const celdaAcciones = crearElemento("td", "text-end pe-4");

        const contenedorAcciones = crearElemento(
            "div",
            "d-inline-flex flex-wrap justify-content-end gap-2"
        );

        contenedorAcciones.appendChild(crearBotonEditar(plato));

        contenedorAcciones.appendChild(
            crearBotonEstadoPlato(plato)
        );

        celdaAcciones.appendChild(contenedorAcciones);


        fila.append(
            celdaPlato,
            celdaCategoria,
            celdaPrecio,
            celdaDisponibilidad,
            celdaEstado,
            celdaAcciones
        );

        tablaPlatos.appendChild(fila);
    });
}


/* =========================================================
   CARGAR TODOS LOS PLATOS
   ========================================================= */

async function cargarPlatos(forzar = false) {

    if (cargandoDatos || (guardandoPlato && !forzar)) {
        return;
    }

    cargandoDatos = true;

    btnActualizarPlatos.disabled = true;

    cargandoPlatos.classList.remove("d-none");
    contenedorTablaPlatos.classList.add("d-none");
    platosVacios.classList.add("d-none");

    ocultarMensaje();

    try {

        const [respuestaPlatos, respuestaCategorias] = await Promise.all([
            fetch(URL_PLATOS),
            fetch(URL_CATEGORIAS)
        ]);

        const [platos, categorias] = await Promise.all([
            procesarRespuesta(respuestaPlatos),
            procesarRespuesta(respuestaCategorias)
        ]);

        if (!Array.isArray(platos) || !Array.isArray(categorias)) {
            throw new Error(
                "El servidor devolvió un formato de datos inesperado."
            );
        }

        todosLosPlatos = platos;
        categoriasActivas = categorias.filter(
            categoria => categoria.activo === true
        );

        // Si el usuario ya está editando, no reconstruimos el formulario.
        // Actualizamos el selector con las categorías activas.
        const idSeleccionado = categoriaPlato.value;

        categoriaPlato.replaceChildren();

        const opcionInicial = crearElemento(
            "option",
            "",
            categoriasActivas.length > 0
                ? "Selecciona una categoría"
                : "No hay categorías activas"
        );

        opcionInicial.value = "";
        categoriaPlato.appendChild(opcionInicial);

        categoriasActivas
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
            .forEach(categoria => {

                const opcion = crearElemento(
                    "option",
                    "",
                    categoria.nombre
                );

                opcion.value = categoria.idCategoria;

                categoriaPlato.appendChild(opcion);
            });

        categoriaPlato.disabled = categoriasActivas.length === 0;

        if (
            [...categoriaPlato.options]
                .some(opcion => opcion.value === idSeleccionado)
        ) {
            categoriaPlato.value = idSeleccionado;
        }

        actualizarFiltroCategorias();
        renderizarPlatos();

    } catch (error) {

        console.error("Error al cargar los platos:", error);

        contenedorTablaPlatos.classList.add("d-none");
        platosVacios.classList.add("d-none");

        mostrarMensaje(
            error.message || "No se pudieron cargar los platos.",
            "danger"
        );

    } finally {

        cargandoPlatos.classList.add("d-none");
        btnActualizarPlatos.disabled = false;

        cargandoDatos = false;
    }
}


/* =========================================================
   REGISTRAR Y EDITAR
   ========================================================= */

formPlato.addEventListener("submit", async evento => {

    evento.preventDefault();

    if (guardandoPlato || cargandoDatos) {
        return;
    }

    const nombre = nombrePlato.value.trim();
    const descripcion = descripcionPlato.value.trim();
    const imagen = imagenPlato.value.trim();
    const precio = Number(precioPlato.value);
    const idCategoria = categoriaPlato.value;

    if (!nombre) {

        mostrarMensaje("El nombre del plato es obligatorio.", "warning");
        nombrePlato.focus();

        return;
    }

    if (
        precioPlato.value.trim() === "" ||
        !Number.isFinite(precio) ||
        precio <= 0
    ) {

        mostrarMensaje("El precio debe ser mayor que cero.", "warning");
        precioPlato.focus();

        return;
    }

    if (!idCategoria) {

        mostrarMensaje("Selecciona una categoría activa.", "warning");
        categoriaPlato.focus();

        return;
    }

    const editando = idPlato.value !== "";
    const identificador = idPlato.value;

    const url = editando
        ? `${URL_PLATOS}/${encodeURIComponent(identificador)}`
        : URL_PLATOS;

    const metodo = editando ? "PUT" : "POST";


    const datosPlato = {
        nombre,
        descripcion: descripcion || null,
        precio,
        imagen: imagen || null,
        disponible: disponiblePlato.checked,
        idCategoria: Number(idCategoria)
    };


    guardandoPlato = true;

    btnGuardarPlato.disabled = true;
    ocultarMensaje();

    try {

        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosPlato)
        });

        await procesarRespuesta(respuesta);

        limpiarFormulario();

        // Recargamos el catálogo y las categorías desde el backend.
        await cargarPlatos(true);

        mostrarMensaje(
            editando
                ? "Plato actualizado correctamente."
                : "Plato registrado correctamente.",
            "success"
        );

    } catch (error) {

        console.error("Error al guardar el plato:", error);

        mostrarMensaje(
            error.message || "No se pudo guardar el plato.",
            "danger"
        );

    } finally {

        guardandoPlato = false;
        btnGuardarPlato.disabled = false;
    }
});



/* =========================================================
   ACCIONES DE LA TABLA
   ========================================================= */

tablaPlatos.addEventListener("click", async evento => {

    const boton = evento.target.closest(
        "button[data-accion][data-id-plato]"
    );

    if (
        !boton ||
        guardandoPlato ||
        cargandoDatos ||
        procesandoEstadoPlato
    ) {
        return;
    }

    const id = boton.dataset.idPlato;
    const accion = boton.dataset.accion;

    const plato = todosLosPlatos.find(
        item => String(item.idPlato) === String(id)
    );

    if (!plato) {
        mostrarMensaje(
            "No se encontró el plato seleccionado.",
            "warning"
        );
        return;
    }

    // Editar únicamente carga los datos en el formulario.
    if (accion === "editar") {
        ocultarMensaje();
        prepararEdicionPlato(plato);
        return;
    }

    // Solo permitimos las acciones de estado definidas.
    if (accion !== "activar" && accion !== "desactivar") {
        return;
    }

    const desactivando = accion === "desactivar";

    const mensajeConfirmacion = desactivando
        ? `¿Deseas desactivar "${plato.nombre}"? El plato dejará de aparecer entre los disponibles para nuevas comandas.`
        : `¿Deseas activar "${plato.nombre}"?`;

    if (!window.confirm(mensajeConfirmacion)) {
        return;
    }

    const url =
        `${URL_PLATOS}/${encodeURIComponent(id)}/${accion}`;

    const contenidoOriginal = boton.innerHTML;

    procesandoEstadoPlato = true;
    boton.disabled = true;
    boton.textContent = "Procesando...";

    ocultarMensaje();

    try {

        const respuesta = await fetch(url, {
            method: "PATCH"
        });

        await procesarRespuesta(respuesta);

        // Recargamos los datos reales del backend.
        await cargarPlatos();

        mostrarMensaje(
            desactivando
                ? "Plato desactivado correctamente."
                : "Plato activado correctamente.",
            "success"
        );

    } catch (error) {

        console.error(
            "Error al cambiar el estado del plato:",
            error
        );

        mostrarMensaje(
            error.message ||
                "No se pudo cambiar el estado del plato.",
            "danger"
        );

    } finally {

        procesandoEstadoPlato = false;

        // La fila puede haberse reconstruido al cargar los platos.
        if (boton.isConnected) {
            boton.disabled = false;
            boton.innerHTML = contenidoOriginal;
        }
    }
});



/* =========================================================
   EVENTOS SECUNDARIOS
   ========================================================= */

busquedaPlatos.addEventListener("input", renderizarPlatos);

filtroCategoriaPlatos.addEventListener("change", renderizarPlatos);

filtroEstadoPlatos.addEventListener("change", renderizarPlatos);

btnActualizarPlatos.addEventListener("click", () => cargarPlatos());

btnCancelarEdicionPlato.addEventListener("click", () => {

    limpiarFormulario();
    ocultarMensaje();
});

btnCerrarMensajePlatos.addEventListener("click", ocultarMensaje);


/* =========================================================
   CARGA INICIAL
   ========================================================= */

cargarPlatos();
