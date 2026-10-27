let estadoFiltroActual = null;

async function cargarMesas(estado = estadoFiltroActual) {
    let url = "/api/mesas";
    if (estado) {
        url += `?estado=${estado}`;
    }

    const respuesta = await fetch(url);
    const mesas = await respuesta.json();
    const contenedor = document.getElementById("contenedorMesas");
    contenedor.innerHTML = "";

    mesas.forEach(mesa => {

        let claseEstado;

        switch (mesa.estado) {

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
    }
    let botonAccion = "";
    if (mesa.estado === "LIBRE") {
        botonAccion = `
            <button
                class="btn btn-primary w-100 mt-4"
                data-mesa-id="${mesa.idMesa}"
                data-accion="abrir-cuenta">
                
                <i class="bi bi-plus-circle me-2"></i>
                Abrir cuenta
            </button>
        `;
    } else if (mesa.estado === "OCUPADA" || mesa.estado === "ESPERANDO_COMIDA" || mesa.estado === "SERVIDA") {

        botonAccion = `
            <button
                class="btn btn-primary w-100 mt-4"
                data-mesa-id="${mesa.idMesa}"
                data-accion="gestionar-mesa">

                <i class="bi bi-arrow-right-circle me-2"></i>
                Gestionar mesa
            </button>
        `;
    }

        const tarjeta = `
            <div class="col">
                <div class="card mesa-card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h5 class="card-title mb-1">
                                    Mesa ${mesa.numero}
                                </h5>

                                <small class="text-secondary">
                                    Capacidad: ${mesa.capacidad} personas
                                </small>
                            </div>
                            <i class="bi bi-grid-3x3-gap-fill fs-4"></i>

                        </div>

                        <div class="mt-4">
                            <span class="badge ${claseEstado}">
                                ${mesa.estado}
                            </span>
                        </div>
                        ${botonAccion}
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += tarjeta;
    });
}

const btnTodas = document.getElementById("btnTodas");
btnTodas.addEventListener("click", () => {
    estadoFiltroActual = null;
    cargarMesas();
    activarFiltro(btnTodas);
});

const btnLibres = document.getElementById("btnLibres");
btnLibres.addEventListener("click", () => {
    estadoFiltroActual = "LIBRE";
    cargarMesas();
    activarFiltro(btnLibres);
});

const btnOcupadas = document.getElementById("btnOcupadas");
btnOcupadas.addEventListener("click", () => {
    estadoFiltroActual = "OCUPADA";
    cargarMesas();
    activarFiltro(btnOcupadas);
});

const btnEsperando = document.getElementById("btnEsperando");
btnEsperando.addEventListener("click", () => {
    estadoFiltroActual = "ESPERANDO_COMIDA";
    cargarMesas();
    activarFiltro(btnEsperando);
});

const btnServidas = document.getElementById("btnServidas");
btnServidas.addEventListener("click", () => {
    estadoFiltroActual = "SERVIDA";
    cargarMesas();
    activarFiltro(btnServidas);
});

const filtrosMesas = document.getElementById("filtrosMesas");
function limpiarFiltros() {
    filtrosMesas.querySelectorAll("button").forEach(boton => {
        boton.classList.remove("btn-primary");
        boton.classList.add("btn-outline-light");
    });
}

function activarFiltro(boton) {
    limpiarFiltros();
    boton.classList.remove("btn-outline-light");
    boton.classList.add("btn-primary");
}

cargarMesas();
activarFiltro(btnTodas);

function mostrarToast(mensaje, tipo) {

    const toast = document.getElementById("toastMesas");
    const titulo = document.getElementById("toastTitulo");
    const mensajeToast = document.getElementById("toastMensaje");
    const icono = document.getElementById("toastIcono");

    mensajeToast.textContent = mensaje;

    if (tipo === "success") {
        titulo.textContent = "Éxito";
        icono.className = "bi bi-check-circle-fill me-2 text-success";
    }

    if (tipo === "danger") {
        titulo.textContent = "Error";
        icono.className = "bi bi-exclamation-circle-fill me-2 text-danger";
    }

    const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toast);

    toastBootstrap.show();
}


const contenedorMesas = document.getElementById("contenedorMesas");

contenedorMesas.addEventListener("click", async (evento) => {

    const boton = evento.target.closest("button[data-mesa-id]");

    if (!boton) {
        return;
    }

    const idMesa = boton.dataset.mesaId;
    const accion = boton.dataset.accion;

    console.log("ID de la mesa:", idMesa);
    console.log("Acción:", accion);

    if (accion === "gestionar-mesa") {
        window.location.href = `/mesas/${idMesa}`;
        return;
    }

    const respuesta = await fetch("/api/cuentas", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            idMesa: Number(idMesa)
        })
    });
    if (respuesta.ok) {
        mostrarToast("Cuenta abierta correctamente", "success");
        cargarMesas();
    } else {
        const error = await respuesta.json();
        mostrarToast(error.message, "danger");
    }
});