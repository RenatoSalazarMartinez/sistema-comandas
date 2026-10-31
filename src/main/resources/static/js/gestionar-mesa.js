console.log("gestionar-mesa.js cargado");

const datosMesa = document.getElementById("datosMesa");
const idMesa = datosMesa.dataset.mesaId;

console.log("ID de la mesa:", idMesa);

const categoriaPlatoComanda =
    document.getElementById("categoriaPlatoComanda");

let categoriasActivas = [];

let cuentaActual = null;
let estadoMesaActual = null;
let saldoPendienteActual = null;

let comandasActuales = [];
let platosDisponibles = [];
let platoSeleccionado = null;
let detallesNuevaComanda = [];

function renderizarComandas(comandas) {
    console.log("Renderizando comandas:", comandas);
    const contenedorComandas = document.getElementById("contenedorComandas");

    contenedorComandas.innerHTML = "";

    comandas.forEach(comanda => {

        console.log("Comanda actual:", comanda);
        console.log("Observaciones:", comanda.observaciones);

        const fechaComanda = new Date(comanda.fechaHora);

        const fechaFormateada = fechaComanda.toLocaleString("es-PE", {
            dateStyle: "short",
            timeStyle: "short"
        });

        const totalComanda = comanda.detalles.reduce(
            (total, detalle) => total + detalle.subtotal,
            0
        );


        let textoEstado = "";
        let claseEstado = "";

        switch (comanda.estado) {

            case "REGISTRADA":
                textoEstado = "Registrada";
                claseEstado = "comanda-estado comanda-estado-registrada";
                break;

            case "EN_PREPARACION":
                textoEstado = "En preparación";
                claseEstado = "comanda-estado comanda-estado-preparacion";
                break;

            case "LISTA_PARA_SERVIR":
                textoEstado = "Lista para servir";
                claseEstado = "comanda-estado comanda-estado-lista";
                break;
        }


        let accionHTML = "";

        if (comanda.estado === "REGISTRADA") {

            accionHTML = `
                <button
                    type="button"
                    class="btn btn-sm comanda-btn-accion comanda-btn-cocina"
                    data-comanda-id="${comanda.idComanda}"
                    data-accion="enviar-cocina">

                    <i class="bi bi-fire me-1"></i>
                    Enviar a cocina

                </button>
            `;

        } else if (comanda.estado === "EN_PREPARACION") {

            accionHTML = `
                <button
                    type="button"
                    class="btn btn-sm comanda-btn-accion comanda-btn-lista"
                    data-comanda-id="${comanda.idComanda}"
                    data-accion="marcar-lista">

                    <i class="bi bi-check-lg me-1"></i>
                    Marcar como lista

                </button>
            `;
        }


        const detallesHTML = comanda.detalles.map(detalle => {
            return `
                <div class="comanda-detalle-item">

                    <div class="comanda-detalle-principal">

                        <div class="comanda-detalle-cantidad">
                            ${detalle.cantidad}
                        </div>

                        <div class="comanda-detalle-info">

                            <div class="comanda-detalle-nombre">
                                ${detalle.nombrePlato}
                            </div>

                            <small class="comanda-detalle-precio">
                                S/ ${detalle.precioUnitario.toFixed(2)} c/u
                            </small>

                            ${
                                detalle.observacion
                                    ? `
                                        <div class="comanda-detalle-observacion">
                                            <i class="bi bi-chat-left-text"></i>
                                            <span>${detalle.observacion}</span>
                                        </div>
                                    `
                                    : ""
                            }

                        </div>

                    </div>

                    <div class="comanda-detalle-subtotal">
                        S/ ${detalle.subtotal.toFixed(2)}
                    </div>

                </div>
            `;
        }).join("");


        const observacionesHTML =
            comanda.observaciones && comanda.observaciones.trim() !== ""
                ? `
                    <div class="comanda-observaciones-registradas">

                        <div class="comanda-observaciones-titulo">
                            <i class="bi bi-chat-left-text"></i>
                            Observaciones
                        </div>

                        <p class="mb-0">
                            ${comanda.observaciones}
                        </p>

                    </div>
                `
                : "";


        const tarjeta = document.createElement("div");
        tarjeta.className = "col-12";

        tarjeta.innerHTML = `
            <div class="card gestion-card comanda-card">
                <div class="card-body p-4">

                    <!-- Encabezado -->
                    <div class="comanda-card-header">

                        <div>
                            <div class="d-flex align-items-center gap-2 mb-2">
                                <span class="comanda-etiqueta">
                                    COMANDA
                                </span>

                                <span class="comanda-numero">
                                    #${comanda.idComanda}
                                </span>
                            </div>

                            <div class="comanda-meta">

                                <span>
                                    <i class="bi bi-person"></i>
                                    ${comanda.nombreMesero}
                                </span>

                                <span class="comanda-meta-separador">•</span>

                                <span>
                                    <i class="bi bi-clock"></i>
                                    ${fechaFormateada}
                                </span>

                            </div>
                        </div>

                        <span class="${claseEstado}">
                            <i class="bi bi-circle-fill"></i>
                            ${textoEstado}
                        </span>

                    </div>


                    <!-- Detalle -->
                    <div class="comanda-contenido">

                        <div class="comanda-seccion-header">
                            <div>
                                <small>DETALLE DEL PEDIDO</small>

                                <h6 class="mb-0">
                                    ${comanda.detalles.length}
                                    ${comanda.detalles.length === 1 ? "plato" : "platos"}
                                </h6>
                            </div>

                            <i class="bi bi-basket3"></i>
                        </div>

                        <div class="comanda-lista-platos">
                            ${detallesHTML}
                        </div>

                    </div>


                    <!-- Observaciones -->
                    ${observacionesHTML}


                    <!-- Pie -->
                    <div class="comanda-card-footer">

                        <div class="comanda-total-card">

                            <small>
                                TOTAL DE LA COMANDA
                            </small>

                            <span>
                                S/ ${totalComanda.toFixed(2)}
                            </span>

                        </div>

                        <div class="comanda-acciones">
                            ${accionHTML}
                        </div>

                    </div>

                </div>
            </div>
        `;

        contenedorComandas.appendChild(tarjeta);
    });
}


async function actualizarEstadoMesa() {
    try {
        const respuesta = await fetch("/api/mesas");

        if (!respuesta.ok) {
            throw new Error("No se pudo consultar el estado de las mesas");
        }

        const mesas = await respuesta.json();

        const mesaActual = mesas.find(
            mesa => Number(mesa.idMesa) === Number(idMesa)
        );

        if (!mesaActual) {
            return;
        }

        estadoMesaActual = mesaActual.estado;

        const insigniaEstado = document.getElementById("estadoMesa");
        const textoEstado = document.getElementById("textoEstadoMesa");

        let claseEstado;

        switch (mesaActual.estado) {
            case "LIBRE":
                claseEstado = "bg-success";
                break;

            case "OCUPADA":
                claseEstado = "bg-primary";
                break;

            case "ESPERANDO_COMIDA":
                claseEstado = "bg-warning text-dark";
                break;

            case "SERVIDA":
                claseEstado = "bg-info text-dark";
                break;

            default:
                claseEstado = "bg-secondary";
        }

        insigniaEstado.className = `badge ${claseEstado}`;
        textoEstado.textContent = mesaActual.estado;

    } catch (error) {
        console.error("Error al actualizar el estado de la mesa:", error);
    }
}


async function cargarResumenPagos(idCuenta) {
    try {
        const [respuestaTotal, respuestaPagado, respuestaSaldo] =
            await Promise.all([
                fetch(`/api/cuentas/${idCuenta}/total-pagar`),
                fetch(`/api/cuentas/${idCuenta}/total-pagado`),
                fetch(`/api/cuentas/${idCuenta}/saldo-pendiente`)
            ]);

        if (!respuestaTotal.ok ||
            !respuestaPagado.ok ||
            !respuestaSaldo.ok) {
            throw new Error("No se pudo cargar el resumen de pagos");
        }

        const [total, pagado, saldo] = await Promise.all([
            respuestaTotal.json(),
            respuestaPagado.json(),
            respuestaSaldo.json()
        ]);

        saldoPendienteActual = Number(saldo);

        document.getElementById("totalCuentaPagar").textContent =
            `S/ ${Number(total).toFixed(2)}`;

        document.getElementById("totalCuentaPagado").textContent =
            `S/ ${Number(pagado).toFixed(2)}`;

        document.getElementById("saldoPendienteCuenta").textContent =
            `S/ ${Number(saldo).toFixed(2)}`;

        actualizarAccionesPago();

    } catch (error) {
        console.error("Error al cargar el resumen de pagos:", error);
    }
}


/* =========================================================
   CONTROL DE ACCIONES DE PAGO
   ========================================================= */

function actualizarAccionesPago() {

    const btnRegistrarPago = document.getElementById("btnRegistrarPago");
    const btnCerrarCuenta = document.getElementById("btnCerrarCuenta");
    const inputMonto = document.getElementById("montoPago");

    const cuentaAbierta = cuentaActual?.estado === "ABIERTA";

    const saldoValido =
        saldoPendienteActual !== null &&
        Number.isFinite(Number(saldoPendienteActual));

    const tieneSaldoPendiente =
        saldoValido && Number(saldoPendienteActual) > 0;

    const cuentaPagada =
        saldoValido && Number(saldoPendienteActual) <= 0;

    const mesaServida = estadoMesaActual === "SERVIDA";


    // Controlar el registro de pagos.
    if (btnRegistrarPago) {
        btnRegistrarPago.disabled =
            !cuentaAbierta || !tieneSaldoPendiente;
    }

    // Controlar el campo del importe.
    if (inputMonto) {
        inputMonto.disabled =
            !cuentaAbierta || !tieneSaldoPendiente;

        if (tieneSaldoPendiente) {
            inputMonto.max = Number(saldoPendienteActual).toFixed(2);
        } else {
            inputMonto.removeAttribute("max");
        }
    }

    // Controlar el cierre de la cuenta.
    if (btnCerrarCuenta) {
        btnCerrarCuenta.disabled =
            !cuentaAbierta || !cuentaPagada || !mesaServida;
    }
}


async function cargarMetodosPago() {
    const selector = document.getElementById("metodoPago");

    try {
        const respuesta = await fetch("/api/metodos-pago");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los métodos de pago");
        }

        const metodos = await respuesta.json();

        selector.replaceChildren();

        const opcionInicial = document.createElement("option");
        opcionInicial.value = "";
        opcionInicial.textContent = "Selecciona un método de pago";
        selector.appendChild(opcionInicial);

        metodos.forEach(metodo => {
            const opcion = document.createElement("option");

            opcion.value = metodo.idMetodoPago;
            opcion.textContent = metodo.nombre;

            selector.appendChild(opcion);
        });

    } catch (error) {
        console.error("Error al cargar métodos de pago:", error);

        selector.replaceChildren();

        const opcionError = document.createElement("option");
        opcionError.value = "";
        opcionError.textContent = "Error al cargar métodos de pago";

        selector.appendChild(opcionError);
    }
}



async function cargarCuenta() {

    await actualizarEstadoMesa();

    const respuesta = await fetch(
        `/api/cuentas?mesaId=${idMesa}&estado=ABIERTA`
    );

    cuentaActual = await respuesta.json();
    console.log("Cuenta:", cuentaActual);

    await cargarResumenPagos(cuentaActual.idCuenta);

    const numeroCuenta = document.getElementById("numeroCuenta");
    numeroCuenta.textContent = cuentaActual.idCuenta;

    const fechaApertura = document.getElementById("fechaAperturaCuenta");
    const fecha = new Date(cuentaActual.fechaApertura);
    fechaApertura.textContent = fecha.toLocaleString("es-PE");

    const textoEstadoCuenta = document.getElementById("textoEstadoCuenta");
    textoEstadoCuenta.textContent = cuentaActual.estado === "ABIERTA" ? "Abierta" : "Cerrada";

    const respuestaComandas = await fetch(`/api/cuentas/${cuentaActual.idCuenta}/comandas`);

    comandasActuales = await respuestaComandas.json();
    console.log("Comandas:", comandasActuales);

    const contenedorComandas = document.getElementById("contenedorComandas");
    if (comandasActuales.length === 0) {

        contenedorComandas.innerHTML = `
            <div class="card gestion-card">
                <div class="card-body text-center py-5">

                    <i class="bi bi-receipt text-secondary"
                    style="font-size: 2.5rem;"></i>

                    <h5 class="mt-3 mb-2">
                        No hay comandas registradas
                    </h5>

                    <p class="text-secondary mb-0">
                        Esta cuenta todavía no tiene pedidos registrados.
                    </p>

                </div>
            </div>
        `;
        return;
    }
    renderizarComandas(comandasActuales);
}


async function cargarPlatosDisponibles() {

    const respuesta =
        await fetch("/api/platos/disponibles");

    platosDisponibles = await respuesta.json();

    console.log("Platos disponibles:", platosDisponibles);
}


async function cargarCategoriasActivas() {

    try {

        const respuesta = await fetch("/api/categorias/activas");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las categorías.");
        }

        categoriasActivas = await respuesta.json();

        // Limpiamos las opciones anteriores.
        categoriaPlatoComanda.replaceChildren();

        // Opción inicial.
        const opcionInicial = document.createElement("option");

        opcionInicial.value = "";
        opcionInicial.textContent = "Selecciona una categoría";

        categoriaPlatoComanda.appendChild(opcionInicial);

        // Agregamos únicamente las categorías activas.
        categoriasActivas
            .filter(categoria => categoria.activo === true)
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
            .forEach(categoria => {

                const opcion = document.createElement("option");

                opcion.value = categoria.idCategoria;
                opcion.textContent = categoria.nombre;

                categoriaPlatoComanda.appendChild(opcion);
            });

        console.log("Categorías activas:", categoriasActivas);

    } catch (error) {

        console.error("Error al cargar las categorías:", error);

        categoriaPlatoComanda.replaceChildren();

        const opcionError = document.createElement("option");

        opcionError.value = "";
        opcionError.textContent = "Error al cargar las categorías";

        categoriaPlatoComanda.appendChild(opcionError);
    }
}


const buscarPlato = document.getElementById("buscarPlato");
const resultadosPlatos = document.getElementById("resultadosPlatos");
const btnAgregarDetalle = document.getElementById("btnAgregarDetalle");
const cantidadPlato = document.getElementById("cantidadPlato");
const observacionPlato = document.getElementById("observacionPlato");
const listaDetallesComanda =  document.getElementById("listaDetallesComanda");
const totalNuevaComanda = document.getElementById("totalNuevaComanda");
const btnCancelarComanda = document.getElementById("btnCancelarComanda");
const btnRegistrarComanda =document.getElementById("btnRegistrarComanda");
const platoSeleccionadoContenedor = document.getElementById("platoSeleccionado");


btnAgregarDetalle.addEventListener("click", () => {

    if (!platoSeleccionado) {
        alert("Debe seleccionar un plato");
        return;
    }

    const cantidad = Number(cantidadPlato.value);

    if (cantidad <= 0) {
        alert("La cantidad debe ser mayor que cero");
        return;
    }

    const observacion = observacionPlato.value.trim();

    const detalle = {
        idPlato: platoSeleccionado.idPlato,
        nombrePlato: platoSeleccionado.nombre,
        precio: platoSeleccionado.precio,
        cantidad: cantidad,
        observacion: observacion
    };

    detallesNuevaComanda.push(detalle);

    console.log("Detalles de la nueva comanda:",detallesNuevaComanda);
    renderizarDetallesComanda();
    actualizarTotalNuevaComanda();

    platoSeleccionado = null;
    buscarPlato.value = "";
    resultadosPlatos.innerHTML = "";
    cantidadPlato.value = 1;
    observacionPlato.value = "";
});

btnCancelarComanda.addEventListener("click", () => {
    limpiarNuevaComanda();
});

btnRegistrarComanda.addEventListener("click", async () => {

    if (detallesNuevaComanda.length === 0) {
        alert("Debe agregar al menos un plato a la comanda");
        return;
    }

    const detalles = detallesNuevaComanda.map(detalle => {

        return {
            idPlato: detalle.idPlato,
            cantidad: detalle.cantidad,
            observacion: detalle.observacion
        };

    });

    const comanda = {

        idCuenta: cuentaActual.idCuenta,

        idMesero: 1,

        observaciones: document.getElementById("observacionesComanda").value.trim(),

        detalles: detalles

    };
    console.log("Comanda a registrar:", comanda);

    try {
        const respuesta = await fetch("/api/comandas", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(comanda)
        });

        if (!respuesta.ok) {
            const error = await respuesta.json();
            alert(error.message || "No se pudo registrar la comanda");
            return;
        }

        alert("Comanda registrada correctamente");
        modalNuevaComanda.hide();
        limpiarNuevaComanda();
        await cargarCuenta();

    } catch (error) {
        console.error("Error al registrar la comanda:", error);
        alert("No se pudo conectar con el servidor");
    }
});

function renderizarDetallesComanda() {

    listaDetallesComanda.innerHTML = "";

    if (detallesNuevaComanda.length === 0) {

        listaDetallesComanda.innerHTML = `
            <div class="text-secondary text-center py-3">
                No hay platos agregados.
            </div>
        `;

        return;
    }

    detallesNuevaComanda.forEach((detalle, indice) => {

        const subtotal = detalle.precio * detalle.cantidad;
        const elemento = document.createElement("div");

        elemento.className = "border border-secondary rounded p-3 mb-2";

        elemento.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">

                <div>

                    <div class="fw-semibold">
                        ${detalle.cantidad} × ${detalle.nombrePlato}
                    </div>

                    <small class="text-secondary">
                        S/ ${detalle.precio.toFixed(2)} c/u
                    </small>

                    ${
                        detalle.observacion
                            ? `
                                <div class="mt-1">
                                    <small class="text-warning">
                                        <i class="bi bi-chat-left-text me-1"></i>
                                        ${detalle.observacion}
                                    </small>
                                </div>
                            `
                            : ""
                    }

                </div>

                
                <div class="text-end">
                    <div class="fw-semibold">
                        S/ ${subtotal.toFixed(2)}
                    </div>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger mt-2"
                        data-indice="${indice}">

                        <i class="bi bi-trash me-1"></i>
                        Eliminar

                    </button>
                </div>
            </div>
        `;

        listaDetallesComanda.appendChild(elemento);

        const btnEliminar = elemento.querySelector("button[data-indice]");

        btnEliminar.addEventListener("click", () => {

            const indice = Number(btnEliminar.dataset.indice);
            detallesNuevaComanda.splice(indice, 1);
            console.log("Detalles después de eliminar:",detallesNuevaComanda);
            renderizarDetallesComanda();
            actualizarTotalNuevaComanda();
        });
    
    });
}


function actualizarTotalNuevaComanda() {

    let total = 0;

    detallesNuevaComanda.forEach(detalle => {

        const subtotal =  detalle.precio * detalle.cantidad;
        total += subtotal;
    });

    totalNuevaComanda.textContent = `S/ ${total.toFixed(2)}`;
}


function limpiarNuevaComanda() {
    detallesNuevaComanda = [];
    platoSeleccionado = null;
    buscarPlato.value = "";
    cantidadPlato.value = 1;
    observacionPlato.value = "";
    observacionesComanda.value = "";

    resultadosPlatos.innerHTML = "";
    platoSeleccionadoContenedor.innerHTML = "";

    renderizarDetallesComanda();
    actualizarTotalNuevaComanda();
}


/* =========================================================
   MOSTRAR PLATOS SEGÚN LA CATEGORÍA SELECCIONADA
   ========================================================= */

function mostrarResultadosPlatos() {

    const idCategoria = categoriaPlatoComanda.value;

    const texto = buscarPlato.value
        .trim()
        .toLocaleLowerCase("es-PE");

    resultadosPlatos.replaceChildren();

    // Primero debe seleccionarse una categoría.
    if (!idCategoria) {

        if (texto !== "") {

            const mensaje = document.createElement("div");

            mensaje.className = "text-secondary small p-2";
            mensaje.textContent =
                "Primero selecciona una categoría.";

            resultadosPlatos.appendChild(mensaje);
        }

        return;
    }

    // Filtramos por categoría y por nombre del plato.
    const coincidencias = platosDisponibles.filter(plato => {

        const perteneceCategoria =
            String(plato.idCategoria) === String(idCategoria);

        const coincideNombre =
            (plato.nombre || "")
                .toLocaleLowerCase("es-PE")
                .includes(texto);

        return perteneceCategoria && coincideNombre;
    });

    // No hay coincidencias.
    if (coincidencias.length === 0) {

        const mensaje = document.createElement("div");

        mensaje.className = "text-secondary small p-2";
        mensaje.textContent = texto
            ? "No se encontraron platos en esta categoría."
            : "Esta categoría no tiene platos disponibles.";

        resultadosPlatos.appendChild(mensaje);

        return;
    }

    // Creamos las opciones de platos.
    coincidencias.forEach(plato => {

        const resultado = document.createElement("button");

        resultado.type = "button";
        resultado.className = "comanda-resultado-plato";

        // Información del plato.
        const fila = document.createElement("div");

        fila.className =
            "d-flex justify-content-between align-items-center gap-3";

        const informacion = document.createElement("div");

        informacion.className = "d-flex align-items-center gap-3";

        const iconoPlato = document.createElement("div");

        iconoPlato.className = "comanda-plato-icono";

        const icono = document.createElement("i");

        icono.className = "bi bi-egg-fried";
        icono.setAttribute("aria-hidden", "true");

        iconoPlato.appendChild(icono);

        const nombre = document.createElement("span");

        nombre.className = "fw-semibold";
        nombre.textContent = plato.nombre;

        informacion.append(iconoPlato, nombre);


        // Precio y acción.
        const precioAccion = document.createElement("div");

        precioAccion.className =
            "d-flex align-items-center gap-2";

        const precio = document.createElement("span");

        precio.className = "precio-plato";

        precio.textContent =
            `S/ ${Number(plato.precio).toFixed(2)}`;

        const iconoAgregar = document.createElement("i");

        iconoAgregar.className =
            "bi bi-plus-circle text-warning";

        iconoAgregar.setAttribute("aria-hidden", "true");

        precioAccion.append(precio, iconoAgregar);

        fila.append(informacion, precioAccion);
        resultado.appendChild(fila);


        // Seleccionar el plato.
        resultado.addEventListener("click", () => {

            platoSeleccionado = plato;

            console.log("Plato seleccionado:", platoSeleccionado);

            buscarPlato.value = plato.nombre;

            resultadosPlatos.replaceChildren();

            const contenedorSeleccionado =
                document.getElementById("platoSeleccionado");

            contenedorSeleccionado.replaceChildren();

            const tarjeta = document.createElement("div");

            tarjeta.className = "comanda-plato-seleccionado";

            const filaSeleccionado = document.createElement("div");

            filaSeleccionado.className =
                "d-flex justify-content-between align-items-center gap-2";

            const informacionSeleccionada =
                document.createElement("div");

            const nombreSeleccionado = document.createElement("div");

            nombreSeleccionado.className = "nombre-plato";
            nombreSeleccionado.textContent = plato.nombre;

            const precioSeleccionado = document.createElement("div");

            precioSeleccionado.className = "precio-plato mt-1";

            precioSeleccionado.textContent =
                `S/ ${Number(plato.precio).toFixed(2)} por unidad`;

            informacionSeleccionada.append(
                nombreSeleccionado,
                precioSeleccionado
            );

            const confirmacion = document.createElement("i");

            confirmacion.className =
                "bi bi-check-circle-fill icono-confirmacion";

            confirmacion.setAttribute("aria-hidden", "true");

            filaSeleccionado.append(
                informacionSeleccionada,
                confirmacion
            );

            tarjeta.appendChild(filaSeleccionado);

            contenedorSeleccionado.appendChild(tarjeta);
        });

        resultadosPlatos.appendChild(resultado);
    });
}


/* =========================================================
   EVENTOS DE BÚSQUEDA Y CATEGORÍA
   ========================================================= */

// Buscar dentro de la categoría seleccionada.
buscarPlato.addEventListener(
    "input",
    mostrarResultadosPlatos
);


// Al cambiar de categoría, limpiamos la selección anterior
// para evitar agregar accidentalmente un plato de otra categoría.
categoriaPlatoComanda.addEventListener("change", () => {

    platoSeleccionado = null;

    buscarPlato.value = "";

    resultadosPlatos.replaceChildren();

    document.getElementById("platoSeleccionado").replaceChildren();

    document.getElementById("cantidadPlato").value = "1";

    document.getElementById("observacionPlato").value = "";

    mostrarResultadosPlatos();
});


cargarCuenta();
cargarMetodosPago();

const btnNuevaComanda = document.getElementById("btnNuevaComanda");
const modalNuevaComandaElement = document.getElementById("modalNuevaComanda");
const modalNuevaComanda = new bootstrap.Modal(modalNuevaComandaElement);

btnNuevaComanda.addEventListener("click", async() => {

    await Promise.all([
        cargarPlatosDisponibles(),
        cargarCategoriasActivas()
    ]);

    modalNuevaComanda.show();

});


const contenedorComandasAcciones = document.getElementById("contenedorComandas");

contenedorComandasAcciones.addEventListener("click", async (evento) => {

    // Identificamos si se pulsó uno de los botones de acción.
    const boton = evento.target.closest("button[data-comanda-id][data-accion]");

    if (!boton) {
        return;
    }

    const idComanda = boton.dataset.comandaId;
    const accion = boton.dataset.accion;

    let nuevoEstado;

    // Traducimos la acción del botón al estado del backend.
    if (accion === "enviar-cocina") {
        nuevoEstado = "EN_PREPARACION";
    } else if (accion === "marcar-lista") {
        nuevoEstado = "LISTA_PARA_SERVIR";
    } else {
        return;
    }

    // Evitamos pulsaciones repetidas mientras se procesa la petición.
    boton.disabled = true;

    try {

        const respuesta = await fetch(`/api/comandas/${idComanda}/estado`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                estado: nuevoEstado
            })
        });

        if (!respuesta.ok) {
            const errorApi = await respuesta.json().catch(() => null);

            throw new Error(
                errorApi?.mensaje ||
                errorApi?.message ||
                "No se pudo actualizar el estado de la comanda."
            );
        }

        // Recargamos los datos para actualizar la tarjeta y sus acciones.
        await cargarCuenta();

        console.log(
            `Comanda ${idComanda} actualizada a ${nuevoEstado}`
        );

    } catch (error) {

        console.error("Error al actualizar la comanda:", error);

        alert(error.message || "Ocurrió un error al actualizar la comanda.");

    } finally {
        boton.disabled = false;
    }

});


const btnRegistrarPago = document.getElementById("btnRegistrarPago");

btnRegistrarPago.addEventListener("click", async () => {

    const idCuenta = cuentaActual?.idCuenta;
    const idMetodoPago = document.getElementById("metodoPago").value;
    const monto = Number(document.getElementById("montoPago").value);
    const inputMonto = document.getElementById("montoPago");
    const mensajePago = document.getElementById("mensajePago");

    // Limpiamos el mensaje anterior.
    mensajePago.textContent = "";
    mensajePago.className = "mt-3";

    // Validamos que exista una cuenta.
    if (!idCuenta) {
        mensajePago.textContent = "No se encontró una cuenta abierta.";
        mensajePago.classList.add("text-danger");
        return;
    }

    // Validamos el método de pago.
    if (!idMetodoPago) {
        mensajePago.textContent = "Selecciona un método de pago.";
        mensajePago.classList.add("text-danger");
        return;
    }

    // Validamos el monto.
    if (inputMonto.value.trim() === "" ||
        !Number.isFinite(monto) ||
        monto <= 0) {

        mensajePago.textContent = "Ingresa un monto mayor que cero.";
        mensajePago.classList.add("text-danger");
        return;
    }

    // Verificamos que el saldo pendiente esté disponible.
    if (saldoPendienteActual === null || !Number.isFinite(saldoPendienteActual)) {
        mensajePago.textContent = "No se pudo verificar el saldo pendiente.";
        mensajePago.classList.add("text-danger");
        return;
    }

    // Evitamos registrar un importe superior al saldo pendiente.
    if (Math.round(monto * 100) > Math.round(saldoPendienteActual * 100)) {
        mensajePago.textContent =
            `El monto no puede superar el saldo pendiente de S/ ${saldoPendienteActual.toFixed(2)}.`;

        mensajePago.classList.add("text-danger");
        return;
    }

    btnRegistrarPago.disabled = true;

    try {

        const respuesta = await fetch("/api/pagos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                idCuenta: Number(idCuenta),
                idMetodoPago: Number(idMetodoPago),
                monto: monto
            })
        });

        const resultado = await respuesta.json().catch(() => null);

        if (!respuesta.ok) {
            throw new Error(
                resultado?.mensaje ||
                resultado?.message ||
                "No se pudo registrar el pago."
            );
        }

        // Actualizamos los importes de la cuenta.
        await cargarResumenPagos(idCuenta);

        // Limpiamos el campo del monto.
        inputMonto.value = "";

        mensajePago.textContent = "Pago registrado correctamente.";
        mensajePago.classList.add("text-success");

    } catch (error) {

        console.error("Error al registrar el pago:", error);

        mensajePago.textContent =
            error.message || "Ocurrió un error al registrar el pago.";

        mensajePago.classList.add("text-danger");

    } finally {
        actualizarAccionesPago();
    }

});


/* =========================================================
   CONFIRMACIÓN Y CIERRE DE CUENTA
   ========================================================= */

// Elementos del modal.
const btnCerrarCuenta = document.getElementById("btnCerrarCuenta");
const modalConfirmarCierreElement =
    document.getElementById("modalConfirmarCierre");

const modalConfirmarCierre =
    new bootstrap.Modal(modalConfirmarCierreElement);

const btnConfirmarCierre =
    document.getElementById("btnConfirmarCierre");


// Elementos del resumen del modal.
const cuentaCierreModal =
    document.getElementById("cuentaCierreModal");

const saldoCierreModal =
    document.getElementById("saldoCierreModal");

const estadoCierreModal =
    document.getElementById("estadoCierreModal");


// Abrir el modal de confirmación.
btnCerrarCuenta.addEventListener("click", () => {

    const idCuenta = cuentaActual?.idCuenta;
    const mensajePago = document.getElementById("mensajePago");

    mensajePago.textContent = "";
    mensajePago.className = "mt-3";

    // Comprobar que exista una cuenta.
    if (!idCuenta) {
        mensajePago.textContent =
            "No se encontró una cuenta abierta.";

        mensajePago.classList.add("text-danger");
        return;
    }

    // Comprobar que el saldo esté disponible.
    if (
        saldoPendienteActual === null ||
        !Number.isFinite(saldoPendienteActual)
    ) {
        mensajePago.textContent =
            "No se pudo verificar el saldo pendiente.";

        mensajePago.classList.add("text-danger");
        return;
    }

    // Comprobar que la cuenta esté completamente pagada.
    if (Math.round(saldoPendienteActual * 100) > 0) {
        mensajePago.textContent =
            "La cuenta todavía tiene saldo pendiente.";

        mensajePago.classList.add("text-danger");
        return;
    }

    // Comprobar que la mesa esté servida.
    if (estadoMesaActual !== "SERVIDA") {
        mensajePago.textContent =
            "La mesa debe estar servida antes de cerrar la cuenta.";

        mensajePago.classList.add("text-danger");
        return;
    }

    // Actualizar la información del modal.
    cuentaCierreModal.textContent = `#${idCuenta}`;

    saldoCierreModal.textContent =
        `S/ ${saldoPendienteActual.toFixed(2)}`;

    estadoCierreModal.textContent = estadoMesaActual;

    // Mostrar el modal personalizado.
    modalConfirmarCierre.show();

});


// Confirmar el cierre de la cuenta.
btnConfirmarCierre.addEventListener("click", async () => {

    const idCuenta = cuentaActual?.idCuenta;
    const mensajePago = document.getElementById("mensajePago");

    if (!idCuenta) {
        modalConfirmarCierre.hide();

        mensajePago.textContent =
            "No se encontró una cuenta abierta.";

        mensajePago.className = "mt-3 text-danger";
        return;
    }

    // Evitar múltiples solicitudes.
    btnConfirmarCierre.disabled = true;

    const contenidoOriginal = btnConfirmarCierre.innerHTML;

    btnConfirmarCierre.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"
              aria-hidden="true"></span>
        Cerrando...
    `;

    try {

        const respuesta = await fetch(
            `/api/cuentas/${idCuenta}/cerrar`,
            {
                method: "PATCH"
            }
        );

        const resultado = await respuesta.json().catch(() => null);

        if (!respuesta.ok) {
            throw new Error(
                resultado?.mensaje ||
                resultado?.message ||
                "No se pudo cerrar la cuenta."
            );
        }

        // Cerrar el modal.
        modalConfirmarCierre.hide();

        // Mostrar confirmación.
        mensajePago.textContent =
            "¡Cuenta cerrada correctamente! La mesa quedó libre.";

        mensajePago.className = "mt-3 text-success";

        // Volver al listado de mesas.
        window.setTimeout(() => {
            window.location.href = "/mesas";
        }, 1200);

    } catch (error) {

        console.error("Error al cerrar la cuenta:", error);

        modalConfirmarCierre.hide();

        mensajePago.textContent =
            error.message || "Ocurrió un error al cerrar la cuenta.";

        mensajePago.className = "mt-3 text-danger";

    } finally {

        btnConfirmarCierre.disabled = false;
        btnConfirmarCierre.innerHTML = contenidoOriginal;

        actualizarAccionesPago();
    }

});
