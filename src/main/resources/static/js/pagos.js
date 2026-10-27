
const paginaPagos = document.getElementById("paginaPagos");

const URL_PAGOS = paginaPagos.dataset.urlPagos;

const tablaPagos = document.getElementById("tablaPagos");
const cantidadPagos = document.getElementById("cantidadPagos");
const mensajePagos = document.getElementById("mensajePagos");
const textoMensajePagos = document.getElementById("textoMensajePagos");

const cargandoPagos = document.getElementById("cargandoPagos");
const contenedorTablaPagos = document.getElementById("contenedorTablaPagos");
const pagosVacios = document.getElementById("pagosVacios");

const btnActualizarPagos = document.getElementById("btnActualizarPagos");




const busquedaPagos = document.getElementById("busquedaPagos");
const filtroMetodo = document.getElementById("filtroMetodo");
const btnLimpiarFiltros = document.getElementById("btnLimpiarFiltros");

const resumenPagos = document.getElementById("resumenPagos");
const textoResumenPagos = document.getElementById("textoResumenPagos");
const totalPagos = document.getElementById("totalPagos");

const tituloPagosVacios = document.getElementById("tituloPagosVacios");
const textoPagosVacios = document.getElementById("textoPagosVacios");
const iconoPagosVacios = document.getElementById("iconoPagosVacios");

let rangoActual = "todos";


// Conservamos los pagos en memoria para implementar después los filtros.
let todosLosPagos = [];


/* =========================================================
   FORMATO DE IMPORTES
   ========================================================= */

function formatearSoles(monto) {
    const numero = Number(monto);

    if (!Number.isFinite(numero)) {
        return "S/ 0.00";
    }

    return `S/ ${numero.toFixed(2)}`;
}


// Trabajamos en céntimos para evitar errores de suma con decimales.
function convertirACentimos(monto) {
    const numero = Number(monto);

    if (!Number.isFinite(numero)) {
        return 0;
    }

    return Math.round(numero * 100);
}


/* =========================================================
   INDICADORES DEL DÍA
   ========================================================= */

function actualizarIndicadores(pagos) {

    const ahora = new Date();

    // Seleccionamos los pagos correspondientes al día local actual.
    const pagosHoy = pagos.filter(pago => {

        const fechaPago = new Date(pago.fechaHora);

        if (Number.isNaN(fechaPago.getTime())) {
            return false;
        }

        return fechaPago.getFullYear() === ahora.getFullYear()
            && fechaPago.getMonth() === ahora.getMonth()
            && fechaPago.getDate() === ahora.getDate();
    });


    // 1. Recaudación de hoy.
    const recaudadoCentimos = pagosHoy.reduce(
        (total, pago) => total + convertirACentimos(pago.monto),
        0
    );

    document.getElementById("kpiRecaudadoHoy").textContent =
        formatearSoles(recaudadoCentimos / 100);


    // 2. Cantidad de pagos de hoy.
    document.getElementById("kpiPagosHoy").textContent =
        pagosHoy.length;


    // 3. Ticket promedio de hoy.
    const ticketPromedio = pagosHoy.length > 0
        ? recaudadoCentimos / 100 / pagosHoy.length
        : 0;

    document.getElementById("kpiTicketPromedio").textContent =
        formatearSoles(ticketPromedio);


    // 4. Método de pago más utilizado hoy.
    const conteoMetodos = new Map();

    pagosHoy.forEach(pago => {

        const metodo = pago.metodoPago || "No especificado";

        conteoMetodos.set(
            metodo,
            (conteoMetodos.get(metodo) || 0) + 1
        );
    });

    let metodoPrincipal = "—";
    let mayorCantidad = 0;

    conteoMetodos.forEach((cantidad, metodo) => {

        if (cantidad > mayorCantidad) {
            mayorCantidad = cantidad;
            metodoPrincipal = metodo;
        }
    });

    const elementoMetodo = document.getElementById("kpiMetodoPrincipal");

    elementoMetodo.textContent = metodoPrincipal;
    elementoMetodo.title = mayorCantidad > 0
        ? `${metodoPrincipal}: ${mayorCantidad} pagos hoy`
        : "Sin pagos registrados hoy";
}


/* =========================================================
   CONSTRUCCIÓN DE FILAS
   ========================================================= */

function crearCelda(texto, clase = "") {

    const celda = document.createElement("td");

    celda.textContent = texto;

    if (clase) {
        celda.className = clase;
    }

    return celda;
}


function renderizarPagos(pagos) {

    tablaPagos.replaceChildren();

    pagos.forEach(pago => {

        const fila = document.createElement("tr");


        // Número de pago.
        const celdaId = crearCelda(
            `#${pago.idPago}`,
            "ps-4 fw-semibold"
        );


        // Fecha y hora.
        const fechaPago = new Date(pago.fechaHora);

        const fechaFormateada = Number.isNaN(fechaPago.getTime())
            ? "Fecha no disponible"
            : fechaPago.toLocaleString("es-PE", {
                dateStyle: "short",
                timeStyle: "short"
            });

        const celdaFecha = crearCelda(fechaFormateada);


        // Cuenta asociada.
        const celdaCuenta = crearCelda(
            `Cuenta #${pago.idCuenta}`
        );


        // Estado de la cuenta.
        const celdaEstado = document.createElement("td");
        const insigniaEstado = document.createElement("span");

        insigniaEstado.classList.add("badge");

        if (pago.estadoCuenta === "CERRADA") {

            insigniaEstado.classList.add("bg-success");
            insigniaEstado.textContent = "Cerrada";

        } else if (pago.estadoCuenta === "ABIERTA") {

            insigniaEstado.classList.add("bg-primary");
            insigniaEstado.textContent = "Abierta";

        } else {

            insigniaEstado.classList.add("bg-secondary");
            insigniaEstado.textContent =
                pago.estadoCuenta || "Desconocido";
        }

        celdaEstado.appendChild(insigniaEstado);


        // Método de pago.
        const celdaMetodo = crearCelda(
            pago.metodoPago || "No especificado"
        );


        // Monto del pago.
        const monto = Number(pago.monto);

        const celdaMonto = crearCelda(
            Number.isFinite(monto)
                ? formatearSoles(monto)
                : "Importe no disponible",
            "text-end pe-4 fw-semibold"
        );


        // Añadimos las seis celdas.
        fila.append(
            celdaId,
            celdaFecha,
            celdaCuenta,
            celdaEstado,
            celdaMetodo,
            celdaMonto
        );

        tablaPagos.appendChild(fila);
    });
}



/* =========================================================
   FILTROS DEL HISTORIAL
   ========================================================= */

// Carga las opciones de métodos a partir del historial.
// Así también podemos filtrar por métodos que ya no están activos.
function actualizarOpcionesMetodos(pagos) {

    const metodoSeleccionado = filtroMetodo.value;

    filtroMetodo.replaceChildren();

    const opcionTodas = document.createElement("option");
    opcionTodas.value = "";
    opcionTodas.textContent = "Todos los métodos";
    filtroMetodo.appendChild(opcionTodas);

    const metodos = [
        ...new Set(
            pagos.map(pago => pago.metodoPago || "No especificado")
        )
    ].sort((a, b) => a.localeCompare(b, "es"));

    metodos.forEach(metodo => {
        const opcion = document.createElement("option");

        opcion.value = metodo;
        opcion.textContent = metodo;

        filtroMetodo.appendChild(opcion);
    });

    // Conservamos la selección si el método sigue disponible.
    if (metodos.includes(metodoSeleccionado)) {
        filtroMetodo.value = metodoSeleccionado;
    }
}


// Obtiene los límites del rango seleccionado usando fechas locales.
function obtenerLimitesFecha(rango) {

    if (rango === "todos") {
        return null;
    }

    const ahora = new Date();

    const inicioHoy = new Date(
        ahora.getFullYear(),
        ahora.getMonth(),
        ahora.getDate()
    );

    const fin = new Date(inicioHoy);
    fin.setDate(fin.getDate() + 1);

    let inicio = new Date(inicioHoy);

    if (rango === "semana") {
        // Hoy y los seis días anteriores: siete días en total.
        inicio.setDate(inicio.getDate() - 6);

    } else if (rango === "mes") {
        inicio = new Date(
            ahora.getFullYear(),
            ahora.getMonth(),
            1
        );
    }

    return { inicio, fin };
}


// Mantiene sincronizado el aspecto y el estado accesible de los botones.
function actualizarBotonesRango() {

    document.querySelectorAll("#filtrosRango [data-rango]")
        .forEach(boton => {

            const seleccionado = boton.dataset.rango === rangoActual;

            boton.classList.toggle("active", seleccionado);
            boton.setAttribute("aria-pressed", String(seleccionado));
        });
}


// Aplica la búsqueda, el rango de fechas y el método seleccionado.
function aplicarFiltros() {

    const texto = busquedaPagos.value
        .trim()
        .toLocaleLowerCase("es-PE")
        .replace(/#/g, "");

    const metodoSeleccionado = filtroMetodo.value;
    const limitesFecha = obtenerLimitesFecha(rangoActual);

    const pagosFiltrados = todosLosPagos.filter(pago => {

        // Búsqueda por número de pago o número de cuenta.
        const textoPago =
            `pago ${pago.idPago} cuenta ${pago.idCuenta}`
                .toLocaleLowerCase("es-PE");

        const coincideBusqueda =
            texto === "" || textoPago.includes(texto);

        // Filtrado por método de pago.
        const metodo = pago.metodoPago || "No especificado";

        const coincideMetodo =
            metodoSeleccionado === "" ||
            metodo === metodoSeleccionado;

        // Filtrado por fechas.
        let coincideFecha = true;

        if (limitesFecha) {

            const fechaPago = new Date(pago.fechaHora);

            coincideFecha =
                !Number.isNaN(fechaPago.getTime()) &&
                fechaPago >= limitesFecha.inicio &&
                fechaPago < limitesFecha.fin;
        }

        return coincideBusqueda && coincideMetodo && coincideFecha;
    });


    // Actualizamos la tabla con los resultados filtrados.
    renderizarPagos(pagosFiltrados);

    cantidadPagos.textContent =
        `${pagosFiltrados.length} ${
            pagosFiltrados.length === 1 ? "pago" : "pagos"
        }`;


    // Calculamos el importe de los resultados visibles.
    const totalCentimos = pagosFiltrados.reduce(
        (total, pago) => total + convertirACentimos(pago.monto),
        0
    );

    totalPagos.textContent = formatearSoles(totalCentimos / 100);


    // Resumen de resultados.
    textoResumenPagos.textContent =
        `Mostrando ${pagosFiltrados.length} de ${todosLosPagos.length} pagos`;

    resumenPagos.classList.toggle(
        "d-none",
        todosLosPagos.length === 0
    );


    // Mostramos la tabla o el estado vacío correspondiente.
    if (pagosFiltrados.length === 0) {

        contenedorTablaPagos.classList.add("d-none");
        pagosVacios.classList.remove("d-none");

        if (todosLosPagos.length === 0) {

            iconoPagosVacios.className = "bi bi-receipt";
            tituloPagosVacios.textContent = "No hay pagos registrados";

            textoPagosVacios.textContent =
                "Cuando se registre un pago, aparecerá en este historial.";

        } else {

            iconoPagosVacios.className = "bi bi-search";
            tituloPagosVacios.textContent = "No se encontraron pagos";

            textoPagosVacios.textContent =
                "Prueba modificando la búsqueda o los filtros seleccionados.";
        }

    } else {

        contenedorTablaPagos.classList.remove("d-none");
        pagosVacios.classList.add("d-none");
    }


    // El botón Limpiar aparece cuando algún filtro está activo.
    const hayFiltrosActivos =
        texto !== "" ||
        metodoSeleccionado !== "" ||
        rangoActual !== "todos";

    btnLimpiarFiltros.classList.toggle(
        "d-none",
        !hayFiltrosActivos
    );

    actualizarBotonesRango();
}




/* =========================================================
   CARGAR HISTORIAL DESDE SPRING BOOT
   ========================================================= */


async function cargarPagos() {

    btnActualizarPagos.disabled = true;

    cargandoPagos.classList.remove("d-none");
    contenedorTablaPagos.classList.add("d-none");
    pagosVacios.classList.add("d-none");
    mensajePagos.classList.add("d-none");
    mensajePagos.classList.remove("show");

    try {

        const respuesta = await fetch(URL_PAGOS);

        if (!respuesta.ok) {
            throw new Error(
                `No se pudo cargar el historial. Código: ${respuesta.status}`
            );
        }

        const pagos = await respuesta.json();

        if (!Array.isArray(pagos)) {
            throw new Error("El servidor devolvió un formato inesperado.");
        }

        todosLosPagos = pagos;

        // Los indicadores se calculan sobre todos los pagos, no sobre
        // el subconjunto que resulte de aplicar filtros.
        actualizarIndicadores(todosLosPagos);

        // Actualizamos las opciones y aplicamos los filtros actuales.
        actualizarOpcionesMetodos(todosLosPagos);
        aplicarFiltros();

    } catch (error) {

        console.error("Error al cargar los pagos:", error);

        contenedorTablaPagos.classList.add("d-none");
        pagosVacios.classList.add("d-none");
        resumenPagos.classList.add("d-none");

        textoMensajePagos.textContent =
            error.message || "Ocurrió un error al cargar los pagos.";

        mensajePagos.classList.remove("d-none");
        mensajePagos.classList.add("show");

    } finally {

        cargandoPagos.classList.add("d-none");
        btnActualizarPagos.disabled = false;
    }
}





/* =========================================================
   EVENTOS
   ========================================================= */

// Actualizar el historial desde el backend.
btnActualizarPagos.addEventListener("click", cargarPagos);

// Buscar mientras se escribe.
busquedaPagos.addEventListener("input", aplicarFiltros);

// Aplicar el método seleccionado.
filtroMetodo.addEventListener("change", aplicarFiltros);

// Seleccionar Hoy, 7 días, Este mes o Todos.
document.querySelectorAll("#filtrosRango [data-rango]")
    .forEach(boton => {

        boton.addEventListener("click", () => {
            rangoActual = boton.dataset.rango;
            aplicarFiltros();
        });
    });

// Restablecer todos los filtros.
btnLimpiarFiltros.addEventListener("click", () => {

    busquedaPagos.value = "";
    filtroMetodo.value = "";
    rangoActual = "todos";

    aplicarFiltros();
});

// Carga inicial.
cargarPagos();



// Carga inicial.
cargarPagos();
