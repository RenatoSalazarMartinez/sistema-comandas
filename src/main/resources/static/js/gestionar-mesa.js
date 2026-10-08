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
                claseEstado = "bg-primary";
                break;

            case "EN_PREPARACION":
                textoEstado = "En preparación";
                claseEstado = "bg-warning text-dark";
                break;

            case "LISTA_PARA_SERVIR":
                textoEstado = "Lista para servir";
                claseEstado = "bg-success";
                break;
        }


        let accionHTML = "";

        if (comanda.estado === "REGISTRADA") {

            accionHTML = `
                <button
                    type="button"
                    class="btn btn-primary btn-sm"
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
                    class="btn btn-success btn-sm"
                    data-comanda-id="${comanda.idComanda}"
                    data-accion="marcar-lista">

                    <i class="bi bi-check-lg me-1"></i>
                    Marcar como lista

                </button>
            `;
        }


        const detallesHTML = comanda.detalles.map(detalle => {
            return `
                <div class="d-flex justify-content-between align-items-start py-3 border-bottom border-secondary">

                    <div>
                        <div class="fw-semibold">
                            ${detalle.cantidad} × ${detalle.nombrePlato}
                        </div>

                        <small class="text-secondary">
                            S/ ${detalle.precioUnitario.toFixed(2)} c/u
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

                    <div class="fw-semibold text-light">
                        S/ ${detalle.subtotal.toFixed(2)}
                    </div>

                </div>
            `;
        }).join("");


        const observacionesHTML = `
            <div class="mt-4 pt-3">

                <small class="text-secondary text-uppercase fw-semibold">
                    Observaciones
                </small>

                <p class="text-secondary mb-0 mt-2">
                    <i class="bi bi-chat-left-text me-1"></i>
                    ${comanda.observaciones}
                </p>

            </div>
        `;


        const tarjeta = document.createElement("div");
        tarjeta.className = "col-12";

        tarjeta.innerHTML = `
            <div class="card gestion-card">
                <div class="card-body p-4">

                    <div class="d-flex justify-content-between align-items-start">

                        <div>
                            <small class="text-secondary text-uppercase fw-semibold">
                                Comanda
                            </small>

                            <h4 class="mt-2 mb-1">
                                #${comanda.idComanda}
                            </h4>

                            <p class="text-secondary mb-0">
                                <i class="bi bi-person me-1"></i>
                                ${comanda.nombreMesero}

                                <span class="mx-2">-</span>

                                <i class="bi bi-clock me-1"></i>
                                ${fechaFormateada}
                            </p>
                        </div>

                        <span class="badge ${claseEstado}">
                            ${textoEstado}
                        </span>
                    </div>

                    <div class="mt-4 pt-4 border-top border-secondary">

                        <small class="text-secondary text-uppercase fw-semibold">
                            Detalle del pedido
                        </small>

                        <div class="mt-3">
                            ${detallesHTML}
                        </div>

                    </div>

                    ${observacionesHTML}
                    ${accionHTML}

                    <div class="d-flex justify-content-between align-items-center mt-4">

                        <span class="text-secondary">
                            Total de la comanda
                        </span>

                        <span class="fs-5 fw-bold text-light">
                            S/ ${totalComanda.toFixed(2)}
                        </span>

                    </div>
                </div>
            </div>
        `;

        contenedorComandas.appendChild(tarjeta);
    });
}

async function cargarCuenta() {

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