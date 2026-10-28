
/* =========================================================
   REFERENCIAS DEL HTML
   ========================================================= */

const paginaComandas = document.getElementById("paginaComandas");

const URL_COMANDAS = paginaComandas.dataset.urlComandas;

const btnActualizarComandas =
    document.getElementById("btnActualizarComandas");

const tablaComandas = document.getElementById("tablaComandas");
const contadorComandas = document.getElementById("contadorComandas");

const kpiTotalComandas = document.getElementById("kpiTotalComandas");
const kpiComandasRegistradas =
    document.getElementById("kpiComandasRegistradas");
const kpiComandasPreparacion =
    document.getElementById("kpiComandasPreparacion");
const kpiComandasListas =
    document.getElementById("kpiComandasListas");

const buscarComandas = document.getElementById("buscarComandas");
const filtroEstadoComandas =
    document.getElementById("filtroEstadoComandas");
const filtroMesaComandas =
    document.getElementById("filtroMesaComandas");
const fechaDesdeComandas =
    document.getElementById("fechaDesdeComandas");
const fechaHastaComandas =
    document.getElementById("fechaHastaComandas");

const btnLimpiarFiltrosComandas =
    document.getElementById("btnLimpiarFiltrosComandas");


const botonesVistaComandas = document.querySelectorAll(
    "[data-vista-comandas]"
);

const contadorVistaTodas =
    document.getElementById("contadorVistaTodas");

const contadorVistaCurso =
    document.getElementById("contadorVistaCurso");

const contadorVistaFinalizadas =
    document.getElementById("contadorVistaFinalizadas");



const cargandoComandas = document.getElementById("cargandoComandas");
const contenedorTablaComandas =
    document.getElementById("contenedorTablaComandas");
const resumenComandas = document.getElementById("resumenComandas");
const textoResumenComandas =
    document.getElementById("textoResumenComandas");

const comandasVacias = document.getElementById("comandasVacias");
const tituloComandasVacias =
    document.getElementById("tituloComandasVacias");
const textoComandasVacias =
    document.getElementById("textoComandasVacias");
const iconoComandasVacias =
    document.getElementById("iconoComandasVacias");

const mensajeComandas = document.getElementById("mensajeComandas");
const textoMensajeComandas =
    document.getElementById("textoMensajeComandas");
const btnCerrarMensajeComandas =
    document.getElementById("btnCerrarMensajeComandas");

// Modal para ver los detalles de una comanda.
const modalDetalleElemento =
    document.getElementById("modalDetalleComanda");
const subtituloModalDetalle =
    document.getElementById("subtituloModalDetalleComanda");
const contenidoDetalleComanda =
    document.getElementById("contenidoDetalleComanda");

const modalDetalleComanda =
    bootstrap.Modal.getOrCreateInstance(modalDetalleElemento);


/* =========================================================
   ESTADO DE LA APLICACIÓN
   ========================================================= */

let todasLasComandas = [];
let cargandoDatos = false;
let primeraCargaCorrecta = false;

let vistaActual = "curso";


// Umbrales de urgencia, expresados en minutos.
const MINUTOS_ADVERTENCIA = 15;
const MINUTOS_URGENTE = 20;


/* =========================================================
   UTILIDADES
   ========================================================= */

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


function obtenerFecha(comanda) {

    const fecha = new Date(comanda.fechaHora);

    return Number.isNaN(fecha.getTime()) ? null : fecha;
}


function formatearFecha(fechaHora) {

    const fecha = new Date(fechaHora);

    if (Number.isNaN(fecha.getTime())) {
        return "Fecha no disponible";
    }

    return fecha.toLocaleString("es-PE", {
        dateStyle: "short",
        timeStyle: "short"
    });
}


function obtenerFechaLocal(fecha) {

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}


function formatearEstado(estado) {

    const estados = {
        REGISTRADA: "Registrada",
        EN_PREPARACION: "En preparación",
        LISTA_PARA_SERVIR: "Lista para servir"
    };

    return estados[estado] || estado || "Desconocido";
}


function obtenerClaseEstado(estado) {

    const clases = {
        REGISTRADA: "comanda-estado-registrada",
        EN_PREPARACION: "comanda-estado-preparacion",
        LISTA_PARA_SERVIR: "comanda-estado-lista"
    };

    return clases[estado] || "comanda-estado-registrada";
}


async function procesarRespuesta(respuesta) {

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new Error(
            datos?.mensaje ||
            datos?.message ||
            `No se pudieron consultar las comandas. Código: ${respuesta.status}`
        );
    }

    return datos;
}


/* =========================================================
   MENSAJES
   ========================================================= */

function mostrarMensaje(mensaje) {

    textoMensajeComandas.textContent = mensaje;

    mensajeComandas.classList.remove("d-none");
    mensajeComandas.classList.add("show");
}


function ocultarMensaje() {

    mensajeComandas.classList.add("d-none");
    mensajeComandas.classList.remove("show");
}


/* =========================================================
   INDICADORES GENERALES
   ========================================================= */

function actualizarIndicadores(comandas) {

    kpiTotalComandas.textContent = comandas.length;

    kpiComandasRegistradas.textContent =
        comandas.filter(c => c.estado === "REGISTRADA").length;

    kpiComandasPreparacion.textContent =
        comandas.filter(c => c.estado === "EN_PREPARACION").length;

    kpiComandasListas.textContent =
        comandas.filter(c => c.estado === "LISTA_PARA_SERVIR").length;

    
    // Contadores de las vistas rápidas.
    contadorVistaTodas.textContent = comandas.length;

    contadorVistaCurso.textContent = comandas.filter(
        comanda =>
            comanda.estado === "REGISTRADA" ||
            comanda.estado === "EN_PREPARACION"
    ).length;

    contadorVistaFinalizadas.textContent = comandas.filter(
        comanda => comanda.estado === "LISTA_PARA_SERVIR"
    ).length;

}


/* =========================================================
   FILTRO DE MESAS
   ========================================================= */

function actualizarOpcionesMesas() {

    const mesaSeleccionada = filtroMesaComandas.value;

    const mesas = [
        ...new Set(
            todasLasComandas
                .map(comanda => comanda.numeroMesa)
                .filter(numero => numero !== null && numero !== undefined)
                .map(String)
        )
    ].sort((a, b) => Number(a) - Number(b));

    filtroMesaComandas.replaceChildren();

    const opcionTodas = crearElemento(
        "option",
        "",
        "Todas las mesas"
    );

    opcionTodas.value = "";

    filtroMesaComandas.appendChild(opcionTodas);

    mesas.forEach(numeroMesa => {

        const opcion = crearElemento(
            "option",
            "",
            `Mesa ${numeroMesa}`
        );

        opcion.value = numeroMesa;

        filtroMesaComandas.appendChild(opcion);
    });

    const existeSeleccion = [
        ...filtroMesaComandas.options
    ].some(opcion => opcion.value === mesaSeleccionada);

    filtroMesaComandas.value =
        existeSeleccion ? mesaSeleccionada : "";
}


/* =========================================================
   TIEMPO TRANSCURRIDO Y URGENCIA
   ========================================================= */

function calcularTiempoTranscurrido(fechaHora, estado) {

    const fecha = new Date(fechaHora);

    if (Number.isNaN(fecha.getTime())) {
        return {
            texto: "Sin fecha",
            clase: "comanda-tiempo-normal",
            minutos: null
        };
    }

    const diferencia = Math.max(0, Date.now() - fecha.getTime());
    const minutos = Math.floor(diferencia / 60000);

    let texto;

    if (minutos < 1) {

        texto = "Hace menos de 1 min";

    } else if (minutos < 60) {

        texto = `Hace ${minutos} ${minutos === 1 ? "min" : "min"}`;

    } else {

        const horas = Math.floor(minutos / 60);
        const minutosRestantes = minutos % 60;

        texto = minutosRestantes > 0
            ? `Hace ${horas} h ${minutosRestantes} min`
            : `Hace ${horas} ${horas === 1 ? "hora" : "horas"}`;
    }

    let clase = "comanda-tiempo-normal";

    // Solo las comandas que todavía requieren atención
    // pueden mostrar indicadores de urgencia.
    const estaEnCurso =
        estado === "REGISTRADA" ||
        estado === "EN_PREPARACION";

    if (estaEnCurso && minutos >= MINUTOS_URGENTE) {

        clase = "comanda-tiempo-urgente";

    } else if (estaEnCurso && minutos >= MINUTOS_ADVERTENCIA) {

        clase = "comanda-tiempo-advertencia";
    }

    return {
        texto,
        clase,
        minutos
    };
}


function actualizarIndicadoresTiempo() {

    const insignias = document.querySelectorAll(
        "#tablaComandas .comanda-tiempo-badge"
    );

    insignias.forEach(insignia => {

        const resultado = calcularTiempoTranscurrido(
            insignia.dataset.fechaHora,
            insignia.dataset.estado
        );

        insignia.classList.remove(
            "comanda-tiempo-normal",
            "comanda-tiempo-advertencia",
            "comanda-tiempo-urgente"
        );

        insignia.classList.add(resultado.clase);

        const texto = insignia.querySelector(
            ".comanda-tiempo-texto"
        );

        if (texto) {
            texto.textContent = resultado.texto;
        }

        insignia.title = resultado.minutos === null
            ? "No se puede calcular el tiempo de esta comanda."
            : `Tiempo desde el registro: ${resultado.texto.replace("Hace ", "")}. Umbral de advertencia: ${MINUTOS_ADVERTENCIA} min; urgente: ${MINUTOS_URGENTE} min.`;
    });
}


function crearInsigniaTiempo(comanda) {

    const insignia = crearElemento(
        "span",
        "comanda-tiempo-badge comanda-tiempo-normal"
    );

    insignia.dataset.fechaHora = comanda.fechaHora || "";
    insignia.dataset.estado = comanda.estado || "";

    const icono = crearIcono("bi bi-clock");

    const texto = crearElemento(
        "span",
        "comanda-tiempo-texto",
        "Calculando..."
    );

    insignia.append(icono, texto);

    return insignia;
}


/* =========================================================
   INSIGNIA DE ESTADO
   ========================================================= */

function crearInsigniaEstado(estado) {

    const insignia = crearElemento(
        "span",
        `comanda-estado-badge ${obtenerClaseEstado(estado)}`
    );

    let icono = "bi bi-receipt";

    if (estado === "EN_PREPARACION") {
        icono = "bi bi-fire";
    } else if (estado === "LISTA_PARA_SERVIR") {
        icono = "bi bi-check2-circle";
    }

    insignia.append(
        crearIcono(icono),
        document.createTextNode(formatearEstado(estado))
    );

    return insignia;
}


/* =========================================================
   CONSTRUCCIÓN DE FILAS
   ========================================================= */

function crearFilaComanda(comanda) {

    const fila = document.createElement("tr");


    // Número de comanda.
    const celdaId = crearElemento(
        "td",
        "ps-4",
        `#${comanda.idComanda}`
    );


    // Mesa.
    const numeroMesa = comanda.numeroMesa ?? "—";

    const celdaMesa = crearElemento(
        "td",
        "",
        `Mesa ${numeroMesa}`
    );


    // Mesero.
    const celdaMesero = crearElemento(
        "td",
        "",
        comanda.nombreMesero || "No disponible"
    );


    // Fecha y hora.
    const celdaFecha = crearElemento(
        "td",
        "",
        formatearFecha(comanda.fechaHora)
    );


    // Tiempo transcurrido.
    const celdaTiempo = document.createElement("td");

    celdaTiempo.appendChild(crearInsigniaTiempo(comanda));


    // Cantidad total de unidades de platos.
    const detalles = Array.isArray(comanda.detalles)
        ? comanda.detalles
        : [];

    const cantidadPlatos = detalles.reduce(
        (total, detalle) => total + (Number(detalle.cantidad) || 0),
        0
    );

    const celdaPlatos = crearElemento(
        "td",
        "",
        `${cantidadPlatos} ${cantidadPlatos === 1 ? "unidad" : "unidades"}`
    );


    // Estado.
    const celdaEstado = document.createElement("td");

    celdaEstado.appendChild(
        crearInsigniaEstado(comanda.estado)
    );


    // Acción para consultar el detalle.
    const celdaAccion = crearElemento("td", "text-end pe-4");

    const botonDetalle = crearElemento(
        "button",
        "comanda-btn-detalle"
    );

    botonDetalle.type = "button";
    botonDetalle.dataset.accion = "detalle";
    botonDetalle.dataset.idComanda = comanda.idComanda;

    botonDetalle.setAttribute(
        "aria-label",
        `Ver detalle de la comanda ${comanda.idComanda}`
    );

    botonDetalle.append(
        crearIcono("bi bi-eye"),
        document.createTextNode("Ver")
    );

    celdaAccion.appendChild(botonDetalle);


    fila.append(
        celdaId,
        celdaMesa,
        celdaMesero,
        celdaFecha,
        celdaTiempo,
        celdaPlatos,
        celdaEstado,
        celdaAccion
    );

    return fila;
}


/* =========================================================
   MODAL DE DETALLE
   ========================================================= */

function agregarCampoDetalle(contenedor, etiqueta, valor) {

    const fila = crearElemento(
        "div",
        "d-flex justify-content-between align-items-start gap-3 mb-2"
    );

    const nombre = crearElemento(
        "span",
        "text-secondary small",
        etiqueta
    );

    const contenido = crearElemento(
        "span",
        "text-end",
        valor
    );

    fila.append(nombre, contenido);
    contenedor.appendChild(fila);
}


function renderizarDetalleComanda(comanda) {

    subtituloModalDetalle.textContent =
        `Comanda #${comanda.idComanda} · Mesa ${comanda.numeroMesa ?? "—"}`;

    contenidoDetalleComanda.replaceChildren();


    // Información general.
    const seccionGeneral = crearElemento(
        "section",
        "detalle-comanda-seccion"
    );

    seccionGeneral.appendChild(
        crearElemento(
            "h3",
            "detalle-comanda-titulo",
            "Información general"
        )
    );

    agregarCampoDetalle(
        seccionGeneral,
        "Estado",
        formatearEstado(comanda.estado)
    );

    agregarCampoDetalle(
        seccionGeneral,
        "Mesero",
        comanda.nombreMesero || "No disponible"
    );

    agregarCampoDetalle(
        seccionGeneral,
        "Fecha y hora",
        formatearFecha(comanda.fechaHora)
    );

    contenidoDetalleComanda.appendChild(seccionGeneral);


    // Platos de la comanda.
    const seccionPlatos = crearElemento(
        "section",
        "detalle-comanda-seccion"
    );

    seccionPlatos.appendChild(
        crearElemento(
            "h3",
            "detalle-comanda-titulo",
            "Platos solicitados"
        )
    );

    const detalles = Array.isArray(comanda.detalles)
        ? comanda.detalles
        : [];

    let totalCentimos = 0;

    if (detalles.length === 0) {

        seccionPlatos.appendChild(
            crearElemento(
                "p",
                "text-secondary small mb-0",
                "Esta comanda no tiene detalles disponibles."
            )
        );
    }

    detalles.forEach(detalle => {

        const fila = crearElemento(
            "div",
            "detalle-comanda-plato"
        );

        const encabezado = crearElemento(
            "div",
            "d-flex justify-content-between align-items-start gap-3"
        );

        const informacion = crearElemento("div", "flex-grow-1");

        const nombre = crearElemento(
            "div",
            "fw-semibold",
            detalle.nombrePlato || "Plato sin nombre"
        );

        const cantidad = crearElemento(
            "div",
            "text-secondary small mt-1",
            `Cantidad: ${detalle.cantidad ?? 0} · Precio unitario: ${formatearSoles(detalle.precioUnitario)}`
        );

        informacion.append(nombre, cantidad);


        const subtotalNumero = Number(detalle.subtotal);

        const subtotal = Number.isFinite(subtotalNumero)
            ? subtotalNumero
            : (Number(detalle.precioUnitario) || 0) *
            (Number(detalle.cantidad) || 0);

        totalCentimos += Math.round(subtotal * 100);

        const importe = crearElemento(
            "span",
            "fw-semibold text-nowrap",
            formatearSoles(subtotal)
        );

        encabezado.append(informacion, importe);
        fila.appendChild(encabezado);


        if (
            typeof detalle.observacion === "string" &&
            detalle.observacion.trim() !== ""
        ) {

            fila.appendChild(
                crearElemento(
                    "p",
                    "detalle-comanda-observacion mt-2 mb-0",
                    `Observación: ${detalle.observacion}`
                )
            );
        }

        seccionPlatos.appendChild(fila);
    });


    const total = crearElemento(
        "div",
        "d-flex justify-content-between align-items-center gap-3 mt-3 pt-3 border-top border-secondary"
    );

    total.append(
        crearElemento("span", "fw-semibold", "Total de la comanda"),
        crearElemento(
            "span",
            "fs-5 fw-bold text-warning",
            formatearSoles(totalCentimos / 100)
        )
    );

    seccionPlatos.appendChild(total);

    contenidoDetalleComanda.appendChild(seccionPlatos);


    // Observaciones generales.
    if (
        typeof comanda.observaciones === "string" &&
        comanda.observaciones.trim() !== ""
    ) {

        const seccionObservaciones = crearElemento(
            "section",
            "detalle-comanda-seccion"
        );

        seccionObservaciones.appendChild(
            crearElemento(
                "h3",
                "detalle-comanda-titulo",
                "Observaciones del pedido"
            )
        );

        seccionObservaciones.appendChild(
            crearElemento(
                "p",
                "small mb-0",
                comanda.observaciones
            )
        );

        contenidoDetalleComanda.appendChild(seccionObservaciones);
    }

    modalDetalleComanda.show();
}


function formatearSoles(valor) {

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
        return "S/ 0.00";
    }

    return `S/ ${numero.toFixed(2)}`;
}


/* =========================================================
   FILTROS
   ========================================================= */

function aplicarFiltrosComandas() {

    const texto = buscarComandas.value
        .trim()
        .toLocaleLowerCase("es-PE");

    const estadoSeleccionado = filtroEstadoComandas.value;
    const mesaSeleccionada = filtroMesaComandas.value;

    const fechaDesde = fechaDesdeComandas.value;
    const fechaHasta = fechaHastaComandas.value;


    if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) {

        mostrarMensaje(
            "La fecha inicial no puede ser posterior a la fecha final."
        );

        return;
    }

    ocultarMensaje();


    const comandasFiltradas = todasLasComandas.filter(comanda => {

        const detalles = Array.isArray(comanda.detalles)
            ? comanda.detalles
            : [];

        const nombresPlatos = detalles
            .map(detalle => detalle.nombrePlato || "")
            .join(" ");

        const textoBuscable = [
            comanda.idComanda,
            comanda.idMesa,
            comanda.numeroMesa,
            comanda.idMesero,
            comanda.nombreMesero,
            comanda.observaciones,
            nombresPlatos
        ].join(" ").toLocaleLowerCase("es-PE");


        
        // Vista rápida seleccionada.
        const coincideVista =
            vistaActual === "todas" ||
            (
                vistaActual === "curso" &&
                (
                    comanda.estado === "REGISTRADA" ||
                    comanda.estado === "EN_PREPARACION"
                )
            ) ||
            (
                vistaActual === "finalizadas" &&
                comanda.estado === "LISTA_PARA_SERVIR"
            );



        const coincideTexto =
            texto === "" || textoBuscable.includes(texto);

        const coincideEstado =
            estadoSeleccionado === "" ||
            comanda.estado === estadoSeleccionado;

        const coincideMesa =
            mesaSeleccionada === "" ||
            String(comanda.numeroMesa) === mesaSeleccionada;


        let coincideFecha = true;

        const fecha = obtenerFecha(comanda);

        if (fechaDesde || fechaHasta) {

            if (!fecha) {

                coincideFecha = false;

            } else {

                const fechaLocal = obtenerFechaLocal(fecha);

                if (fechaDesde && fechaLocal < fechaDesde) {
                    coincideFecha = false;
                }

                if (fechaHasta && fechaLocal > fechaHasta) {
                    coincideFecha = false;
                }
            }
        }


        return coincideVista &&
            coincideTexto &&
            coincideEstado &&
            coincideMesa &&
            coincideFecha;
    });


    renderizarTablaComandas(comandasFiltradas);
    actualizarVistaActiva();
    actualizarVisibilidadLimpiar();
}


/* =========================================================
   RENDERIZAR TABLA Y ESTADOS VACÍOS
   ========================================================= */

function renderizarTablaComandas(comandas) {

    tablaComandas.replaceChildren();

    contadorComandas.textContent =
        `${comandas.length} ${comandas.length === 1 ? "comanda" : "comandas"
        }`;


    if (comandas.length === 0) {

        contenedorTablaComandas.classList.add("d-none");
        comandasVacias.classList.remove("d-none");

        if (todasLasComandas.length === 0) {

            iconoComandasVacias.className = "bi bi-receipt";

            tituloComandasVacias.textContent =
                "No hay comandas registradas";

            textoComandasVacias.textContent =
                "Las comandas registradas aparecerán en este historial.";

        } else {

            iconoComandasVacias.className = "bi bi-search";

            tituloComandasVacias.textContent =
                "No se encontraron comandas";

            textoComandasVacias.textContent =
                "Prueba cambiando la búsqueda o los filtros seleccionados.";
        }

        resumenComandas.classList.add("d-none");

        return;
    }


    comandasVacias.classList.add("d-none");
    contenedorTablaComandas.classList.remove("d-none");
    resumenComandas.classList.remove("d-none");


    textoResumenComandas.textContent =
        `Mostrando ${comandas.length} de ${todasLasComandas.length} comandas`;


    comandas.forEach(comanda => {

        tablaComandas.appendChild(
            crearFilaComanda(comanda)
        );
    });


    actualizarIndicadoresTiempo();
}


/* =========================================================
   ACTUALIZAR VISIBILIDAD DE LIMPIEZA DE FILTROS
   ========================================================= */

function actualizarVisibilidadLimpiar() {

    const hayFiltrosActivos =
        buscarComandas.value.trim() !== "" ||
        filtroEstadoComandas.value !== "" ||
        filtroMesaComandas.value !== "" ||
        fechaDesdeComandas.value !== "" ||
        fechaHastaComandas.value !== "";

    btnLimpiarFiltrosComandas.classList.toggle(
        "d-none",
        !hayFiltrosActivos
    );
}


function actualizarVistaActiva() {

    botonesVistaComandas.forEach(boton => {

        const seleccionada =
            boton.dataset.vistaComandas === vistaActual;

        boton.classList.toggle("active", seleccionada);

        boton.setAttribute(
            "aria-pressed",
            String(seleccionada)
        );
    });
}



/* =========================================================
   CARGAR COMANDAS DESDE SPRING BOOT
   ========================================================= */

async function cargarComandas() {

    if (cargandoDatos) {
        return;
    }

    cargandoDatos = true;

    btnActualizarComandas.disabled = true;

    // Solo mostramos el indicador de carga en la primera consulta.
    if (!primeraCargaCorrecta) {
        cargandoComandas.classList.remove("d-none");
        contenedorTablaComandas.classList.add("d-none");
        comandasVacias.classList.add("d-none");
    }

    ocultarMensaje();

    try {

        const respuesta = await fetch(URL_COMANDAS);
        const datos = await procesarRespuesta(respuesta);

        if (!Array.isArray(datos)) {
            throw new Error(
                "El servidor devolvió un formato de comandas inesperado."
            );
        }


        // Orden descendente: de la más reciente a la más antigua.
        todasLasComandas = [...datos].sort((a, b) => {

            const fechaA = obtenerFecha(a);
            const fechaB = obtenerFecha(b);

            return (fechaB?.getTime() ?? 0) -
                (fechaA?.getTime() ?? 0);
        });


        actualizarIndicadores(todasLasComandas);
        actualizarOpcionesMesas();

        primeraCargaCorrecta = true;

        aplicarFiltrosComandas();

    } catch (error) {

        console.error("Error al cargar las comandas:", error);

        mostrarMensaje(
            error.message || "No se pudo cargar el historial de comandas."
        );

        if (!primeraCargaCorrecta) {

            cargandoComandas.classList.add("d-none");
            contenedorTablaComandas.classList.add("d-none");
            resumenComandas.classList.add("d-none");
            comandasVacias.classList.add("d-none");
        }

    } finally {

        cargandoComandas.classList.add("d-none");

        btnActualizarComandas.disabled = false;

        cargandoDatos = false;
    }
}


/* =========================================================
   EVENTOS
   ========================================================= */

// Actualización manual.
btnActualizarComandas.addEventListener(
    "click",
    cargarComandas
);


// Buscar por comanda, mesa, mesero, plato u observación.
buscarComandas.addEventListener(
    "input",
    aplicarFiltrosComandas
);


// Filtrar por estado.
filtroEstadoComandas.addEventListener(
    "change",
    aplicarFiltrosComandas
);


// Filtrar por mesa.
filtroMesaComandas.addEventListener(
    "change",
    aplicarFiltrosComandas
);


// Filtrar por fechas.
fechaDesdeComandas.addEventListener(
    "change",
    aplicarFiltrosComandas
);

fechaHastaComandas.addEventListener(
    "change",
    aplicarFiltrosComandas
);


// Limpiar filtros.
btnLimpiarFiltrosComandas.addEventListener("click", () => {

    buscarComandas.value = "";
    filtroEstadoComandas.value = "";
    filtroMesaComandas.value = "";
    fechaDesdeComandas.value = "";
    fechaHastaComandas.value = "";

    aplicarFiltrosComandas();
});


// Cerrar mensaje sin eliminar el elemento del DOM.
btnCerrarMensajeComandas.addEventListener(
    "click",
    ocultarMensaje
);


// Abrir el modal de detalles.
tablaComandas.addEventListener("click", evento => {

    const boton = evento.target.closest(
        "button[data-accion='detalle'][data-id-comanda]"
    );

    if (!boton) {
        return;
    }

    const comanda = todasLasComandas.find(
        item =>
            String(item.idComanda) === String(boton.dataset.idComanda)
    );

    if (!comanda) {

        mostrarMensaje(
            "No se encontró la comanda seleccionada."
        );

        return;
    }

    renderizarDetalleComanda(comanda);
});


/* =========================================================
   VISTAS RÁPIDAS
   ========================================================= */

botonesVistaComandas.forEach(boton => {

    boton.addEventListener("click", () => {

        vistaActual = boton.dataset.vistaComandas;

        aplicarFiltrosComandas();
    });
});


/* =========================================================
   INICIALIZACIÓN
   ========================================================= */

// Actualizamos los tiempos cada minuto sin consultar otra vez la API.
setInterval(actualizarIndicadoresTiempo, 60000);

// Primera carga del historial.
cargarComandas();
