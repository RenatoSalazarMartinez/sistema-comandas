console.log("gestionar-mesa.js cargado");

const datosMesa = document.getElementById("datosMesa");
const idMesa = datosMesa.dataset.mesaId;

console.log("ID de la mesa:", idMesa);

let cuentaActual = null;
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


async function cargarCuenta() {
    
    await actualizarEstadoMesa();

    const respuesta = await fetch(
        `/api/cuentas?mesaId=${idMesa}&estado=ABIERTA`
    );

    cuentaActual = await respuesta.json();
    console.log("Cuenta:", cuentaActual);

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

buscarPlato.addEventListener("input", () => {

    const texto = buscarPlato.value.trim().toLowerCase();
    resultadosPlatos.innerHTML = "";

    if (texto === "") {
        return;
    }

    const coincidencias = platosDisponibles.filter(plato =>
        plato.nombre.toLowerCase().includes(texto)
    );

        if (coincidencias.length === 0) {

        resultadosPlatos.innerHTML = `
            <div class="text-secondary small p-2">
                No se encontraron platos.
            </div>
        `;

        return;
    }

    coincidencias.forEach(plato => {

        const resultado = document.createElement("button");

        resultado.type = "button";
        resultado.className = "comanda-resultado-plato";

        resultado.innerHTML = `
            <div class="d-flex justify-content-between align-items-center gap-3">
                <div class="d-flex align-items-center gap-3">
                    <div class="comanda-plato-icono">
                        <i class="bi bi-egg-fried"></i>
                    </div>

                    <span class="fw-semibold">${plato.nombre}</span>
                </div>

                <div class="d-flex align-items-center gap-2">
                    <span class="precio-plato">
                        S/ ${plato.precio.toFixed(2)}
                    </span>
                    <i class="bi bi-plus-circle text-warning"></i>
                </div>
            </div>
        `;


        resultado.addEventListener("click", () => {

            platoSeleccionado = plato;

            console.log("Plato seleccionado:", platoSeleccionado);

            buscarPlato.value = plato.nombre;

            resultadosPlatos.innerHTML = "";

            const contenedorSeleccionado =
                document.getElementById("platoSeleccionado");

            contenedorSeleccionado.innerHTML = `
                <div class="comanda-plato-seleccionado">
                    <div class="d-flex justify-content-between align-items-center gap-2">
                        <div>
                            <div class="nombre-plato">${plato.nombre}</div>
                            <div class="precio-plato mt-1">
                                S/ ${plato.precio.toFixed(2)} por unidad
                            </div>
                        </div>

                        <i class="bi bi-check-circle-fill icono-confirmacion"></i>
                    </div>
                </div>
            `;
        });


        resultadosPlatos.appendChild(resultado);
    });
});

cargarCuenta();

const btnNuevaComanda = document.getElementById("btnNuevaComanda");
const modalNuevaComandaElement = document.getElementById("modalNuevaComanda");
const modalNuevaComanda = new bootstrap.Modal(modalNuevaComandaElement);

btnNuevaComanda.addEventListener("click", async() => {

    await cargarPlatosDisponibles();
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
