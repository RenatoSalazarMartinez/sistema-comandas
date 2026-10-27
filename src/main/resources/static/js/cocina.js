
/* =========================================================
   REFERENCIAS DEL HTML
   ========================================================= */

const paginaCocina = document.getElementById("paginaCocina");

const URL_COMANDAS = paginaCocina.dataset.urlComandas;
const INTERVALO_REFRESCO =
    Number(paginaCocina.dataset.intervaloRefresco) || 30000;

const btnActualizarCocina =
    document.getElementById("btnActualizarCocina");

const autoActualizarCocina =
    document.getElementById("autoActualizarCocina");

const puntoEstadoCocina =
    document.getElementById("puntoEstadoCocina");

const textoUltimaActualizacion =
    document.getElementById("textoUltimaActualizacion");

const mensajeCocina =
    document.getElementById("mensajeCocina");

const textoMensajeCocina =
    document.getElementById("textoMensajeCocina");

const btnCerrarMensajeCocina =
    document.getElementById("btnCerrarMensajeCocina");


// Columnas del tablero.
const columnaRegistradas = {
    lista: document.getElementById("listaComandasRegistradas"),
    contador: document.getElementById("cantidadRegistradas"),
    cargando: document.getElementById("cargandoRegistradas"),
    vacio: document.getElementById("vacioRegistradas"),
    nombre: "pendientes"
};

const columnaPreparacion = {
    lista: document.getElementById("listaComandasPreparacion"),
    contador: document.getElementById("cantidadEnPreparacion"),
    cargando: document.getElementById("cargandoEnPreparacion"),
    vacio: document.getElementById("vacioEnPreparacion"),
    nombre: "en preparación"
};


// Controlamos las solicitudes para evitar operaciones simultáneas.
let actualizandoComandas = false;
let accionEnCurso = false;
let intervaloCocina = null;


/* =========================================================
   FUNCIONES AUXILIARES
   ========================================================= */

// Crear elementos sin insertar directamente texto del backend como HTML.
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


function formatearFecha(fechaHora) {

    const fecha = new Date(fechaHora);

    if (Number.isNaN(fecha.getTime())) {
        return "Hora no disponible";
    }

    return fecha.toLocaleString("es-PE", {
        dateStyle: "short",
        timeStyle: "short"
    });
}


function actualizarIndicador(texto, tipo = "disponible") {

    puntoEstadoCocina.classList.remove(
        "cocina-punto-disponible",
        "cocina-punto-actualizando",
        "cocina-punto-error"
    );

    puntoEstadoCocina.classList.add(
        `cocina-punto-${tipo}`
    );

    textoUltimaActualizacion.textContent = texto;
}


function mostrarError(mensaje) {

    textoMensajeCocina.textContent = mensaje;

    mensajeCocina.classList.remove("d-none");
    mensajeCocina.classList.add("show");
}


function ocultarError() {

    mensajeCocina.classList.add("d-none");
    mensajeCocina.classList.remove("show");
}


/* =========================================================
   CONSULTAS AL BACKEND
   ========================================================= */

async function obtenerComandasPorEstado(estado) {

    const respuesta = await fetch(
        `${URL_COMANDAS}?estado=${encodeURIComponent(estado)}`
    );

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new Error(
            datos?.mensaje ||
            datos?.message ||
            `No se pudieron consultar las comandas ${estado}.`
        );
    }

    if (!Array.isArray(datos)) {
        throw new Error(
            "El servidor devolvió un formato de comandas inesperado."
        );
    }

    return datos;
}


/* =========================================================
   TARJETAS DE COMANDAS
   ========================================================= */

function crearTarjetaComanda(comanda) {

    const estaRegistrada = comanda.estado === "REGISTRADA";

    const tarjeta = crearElemento(
        "article",
        "cocina-comanda-card border border-secondary rounded-3 p-3 mb-3"
    );

    tarjeta.setAttribute("role", "listitem");


    // ----- Encabezado de la comanda -----

    const encabezado = crearElemento(
        "div",
        "d-flex justify-content-between align-items-start gap-3 mb-3"
    );

    const informacion = crearElemento("div", "flex-grow-1");

    const identificador = crearElemento(
        "small",
        "text-secondary text-uppercase fw-semibold",
        `COMANDA #${comanda.idComanda}`
    );

    const numeroMesa = comanda.numeroMesa ?? "—";

    const tituloMesa = crearElemento(
        "h3",
        "h5 mt-2 mb-2",
        `Mesa ${numeroMesa}`
    );

    const metadatos = crearElemento(
        "div",
        "d-flex flex-wrap align-items-center gap-2 small text-secondary"
    );


    // Mesero.
    const mesero = crearElemento("span", "d-inline-flex align-items-center");
    mesero.append(
        crearIcono("bi bi-person me-1"),
        document.createTextNode(comanda.nombreMesero || "Mesero no disponible")
    );


    // Fecha y hora.
    const fecha = crearElemento("span", "d-inline-flex align-items-center");
    fecha.append(
        crearIcono("bi bi-clock me-1"),
        document.createTextNode(formatearFecha(comanda.fechaHora))
    );


    metadatos.append(mesero, fecha);

    informacion.append(identificador, tituloMesa, metadatos);


    // Insignia de estado.
    const estado = crearElemento(
        "span",
        estaRegistrada
            ? "badge bg-primary"
            : "badge bg-warning text-dark",
        estaRegistrada ? "Registrada" : "En preparación"
    );


    encabezado.append(informacion, estado);

    tarjeta.appendChild(encabezado);


    // ----- Lista de platos -----

    const separador = crearElemento(
        "div",
        "border-top border-secondary pt-3"
    );

    const tituloDetalles = crearElemento(
        "h4",
        "h6 mb-3",
        "Platos solicitados"
    );

    separador.appendChild(tituloDetalles);

    const listaPlatos = crearElemento("div", "cocina-lista-platos");

    const detalles = Array.isArray(comanda.detalles)
        ? comanda.detalles
        : [];

    detalles.forEach(detalle => {

        const fila = crearElemento(
            "div",
            "cocina-plato d-flex align-items-start gap-3 py-3 border-bottom border-secondary"
        );

        const cantidad = crearElemento(
            "span",
            "badge bg-secondary fs-6",
            `×${detalle.cantidad}`
        );

        const informacionPlato = crearElemento(
            "div",
            "flex-grow-1"
        );

        const nombrePlato = crearElemento(
            "div",
            "fw-semibold",
            detalle.nombrePlato || "Plato sin nombre"
        );

        informacionPlato.appendChild(nombrePlato);


        // Observación específica del plato.
        if (
            typeof detalle.observacion === "string" &&
            detalle.observacion.trim() !== ""
        ) {

            const observacion = crearElemento(
                "div",
                "cocina-plato-observacion mt-2 small"
            );

            observacion.append(
                crearIcono("bi bi-chat-left-text me-1"),
                document.createTextNode(detalle.observacion)
            );

            informacionPlato.appendChild(observacion);
        }


        fila.append(cantidad, informacionPlato);
        listaPlatos.appendChild(fila);
    });


    if (detalles.length === 0) {

        listaPlatos.appendChild(
            crearElemento(
                "p",
                "text-secondary small mb-0",
                "Esta comanda no tiene detalles disponibles."
            )
        );
    }

    separador.appendChild(listaPlatos);
    tarjeta.appendChild(separador);


    // ----- Observaciones generales -----

    if (
        typeof comanda.observaciones === "string" &&
        comanda.observaciones.trim() !== ""
    ) {

        const observaciones = crearElemento(
            "div",
            "cocina-observaciones mt-3 p-3 rounded border border-secondary"
        );

        const tituloObservaciones = crearElemento(
            "div",
            "fw-semibold small mb-2"
        );

        tituloObservaciones.append(
            crearIcono("bi bi-chat-left-text me-2"),
            document.createTextNode("Observaciones del pedido")
        );

        const textoObservaciones = crearElemento(
            "p",
            "small mb-0 text-secondary",
            comanda.observaciones
        );

        observaciones.append(
            tituloObservaciones,
            textoObservaciones
        );

        tarjeta.appendChild(observaciones);
    }


    // ----- Acción según el estado -----

    const pie = crearElemento(
        "div",
        "d-flex justify-content-end mt-3"
    );

    const botonAccion = crearElemento(
        "button",
        estaRegistrada
            ? "btn btn-sm btn-warning text-dark cocina-btn-accion"
            : "btn btn-sm btn-success cocina-btn-accion"
    );

    botonAccion.type = "button";

    botonAccion.dataset.comandaId = comanda.idComanda;

    botonAccion.dataset.accion = estaRegistrada
        ? "enviar-cocina"
        : "marcar-lista";


    if (estaRegistrada) {

        botonAccion.append(
            crearIcono("bi bi-fire me-2"),
            document.createTextNode("Iniciar preparación")
        );

    } else {

        botonAccion.append(
            crearIcono("bi bi-check-lg me-2"),
            document.createTextNode("Marcar como lista")
        );
    }

    pie.appendChild(botonAccion);
    tarjeta.appendChild(pie);

    return tarjeta;
}


/* =========================================================
   RENDERIZAR CADA COLUMNA
   ========================================================= */

function renderizarColumna(comandas, estado, columna) {

    // Los pedidos más antiguos aparecen primero.
    const comandasOrdenadas = [...comandas].sort((a, b) => {

        const fechaA = new Date(a.fechaHora).getTime();
        const fechaB = new Date(b.fechaHora).getTime();

        const ordenA = Number.isNaN(fechaA) ? Infinity : fechaA;
        const ordenB = Number.isNaN(fechaB) ? Infinity : fechaB;

        return ordenA - ordenB;
    });


    columna.lista.replaceChildren();

    columna.contador.textContent = comandasOrdenadas.length;

    const tipoPedido = estado === "REGISTRADA"
        ? "pendientes"
        : "pedidos en preparación";

    columna.contador.setAttribute(
        "aria-label",
        `${comandasOrdenadas.length} ${tipoPedido}`
    );


    columna.cargando.classList.add("d-none");
    columna.lista.setAttribute("aria-busy", "false");


    if (comandasOrdenadas.length === 0) {

        columna.lista.classList.add("d-none");
        columna.vacio.classList.remove("d-none");

        return;
    }


    columna.vacio.classList.add("d-none");
    columna.lista.classList.remove("d-none");


    comandasOrdenadas.forEach(comanda => {

        const tarjeta = crearTarjetaComanda(comanda);

        columna.lista.appendChild(tarjeta);
    });
}


/* =========================================================
   ACTUALIZAR EL TABLERO COMPLETO
   ========================================================= */

async function cargarComandas() {

    // Evitamos que varias consultas se ejecuten simultáneamente.
    if (actualizandoComandas || accionEnCurso) {
        return;
    }

    actualizandoComandas = true;

    btnActualizarCocina.disabled = true;

    actualizarIndicador(
        "Actualizando pedidos...",
        "actualizando"
    );

    ocultarError();


    try {

        // Ambas columnas se consultan en paralelo.
        const [registradas, enPreparacion] = await Promise.all([
            obtenerComandasPorEstado("REGISTRADA"),
            obtenerComandasPorEstado("EN_PREPARACION")
        ]);


        renderizarColumna(
            registradas,
            "REGISTRADA",
            columnaRegistradas
        );

        renderizarColumna(
            enPreparacion,
            "EN_PREPARACION",
            columnaPreparacion
        );


        const horaActualizacion = new Date().toLocaleTimeString(
            "es-PE",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );

        actualizarIndicador(
            `Última actualización: ${horaActualizacion}`,
            "disponible"
        );


    } catch (error) {

        console.error("Error al cargar las comandas de cocina:", error);

        actualizarIndicador(
            "No se pudo actualizar el tablero",
            "error"
        );

        mostrarError(
            error.message || "Ocurrió un error al cargar las comandas."
        );


        // Si falló la carga inicial, quitamos los indicadores de carga.
        columnaRegistradas.cargando.classList.add("d-none");
        columnaPreparacion.cargando.classList.add("d-none");

        columnaRegistradas.lista.setAttribute("aria-busy", "false");
        columnaPreparacion.lista.setAttribute("aria-busy", "false");


    } finally {

        actualizandoComandas = false;

        btnActualizarCocina.disabled = false;
    }
}


/* =========================================================
   CAMBIAR ESTADO DE UNA COMANDA
   ========================================================= */

paginaCocina.addEventListener("click", async evento => {

    const boton = evento.target.closest(
        "button[data-comanda-id][data-accion]"
    );

    if (!boton) {
        return;
    }

    if (actualizandoComandas || accionEnCurso) {
        return;
    }


    const idComanda = boton.dataset.comandaId;
    const accion = boton.dataset.accion;

    let nuevoEstado;

    if (accion === "enviar-cocina") {

        nuevoEstado = "EN_PREPARACION";

    } else if (accion === "marcar-lista") {

        nuevoEstado = "LISTA_PARA_SERVIR";

    } else {

        return;
    }


    const contenidoOriginal = boton.innerHTML;

    accionEnCurso = true;
    boton.disabled = true;
    boton.textContent = "Actualizando...";


    try {

        const respuesta = await fetch(
            `${URL_COMANDAS}/${encodeURIComponent(idComanda)}/estado`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    estado: nuevoEstado
                })
            }
        );


        if (!respuesta.ok) {

            const errorApi = await respuesta.json().catch(() => null);

            throw new Error(
                errorApi?.mensaje ||
                errorApi?.message ||
                "No se pudo actualizar el estado de la comanda."
            );
        }


        // La operación terminó; ahora podemos volver a cargar el tablero.
        accionEnCurso = false;

        await cargarComandas();


    } catch (error) {

        console.error("Error al actualizar la comanda:", error);

        mostrarError(
            error.message || "Ocurrió un error al actualizar la comanda."
        );

    } finally {

        accionEnCurso = false;

        // La tarjeta puede haber sido reconstruida durante la actualización.
        if (boton.isConnected) {
            boton.disabled = false;
            boton.innerHTML = contenidoOriginal;
        }
    }
});


/* =========================================================
   MENSAJES Y ACTUALIZACIÓN AUTOMÁTICA
   ========================================================= */

// Ocultamos el mensaje sin eliminar el elemento del HTML.
btnCerrarMensajeCocina.addEventListener("click", ocultarError);


// Actualización manual.
btnActualizarCocina.addEventListener("click", cargarComandas);


// Activar o desactivar el refresco automático.
function configurarActualizacionAutomatica() {

    if (intervaloCocina !== null) {
        clearInterval(intervaloCocina);
        intervaloCocina = null;
    }

    if (!autoActualizarCocina.checked) {
        return;
    }

    intervaloCocina = setInterval(() => {

        // Evitamos solicitudes innecesarias si la pestaña está oculta.
        if (!document.hidden) {
            cargarComandas();
        }

    }, INTERVALO_REFRESCO);
}


autoActualizarCocina.addEventListener(
    "change",
    configurarActualizacionAutomatica
);


// Carga inicial del tablero.
cargarComandas();

configurarActualizacionAutomatica();
