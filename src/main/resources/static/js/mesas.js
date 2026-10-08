async function cargarMesas(estado) {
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

                        <button class="btn btn-primary w-100 mt-4">
                            <i class="bi bi-plus-circle me-2"></i>
                            Abrir cuenta
                        </button>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += tarjeta;
    });
}

const btnTodas = document.getElementById("btnTodas");
btnTodas.addEventListener("click", () => {
    cargarMesas();
    activarFiltro(btnTodas);
});

const btnLibres = document.getElementById("btnLibres");
btnLibres.addEventListener("click", () => {
    cargarMesas("LIBRE");
    activarFiltro(btnLibres);
});

const btnOcupadas = document.getElementById("btnOcupadas");
btnOcupadas.addEventListener("click", () => {
    cargarMesas("OCUPADA");
    activarFiltro(btnOcupadas);
});

const btnEsperando = document.getElementById("btnEsperando");
btnEsperando.addEventListener("click", () => {
    cargarMesas("ESPERANDO_COMIDA");
    activarFiltro(btnEsperando);
});

const btnServidas = document.getElementById("btnServidas");
btnServidas.addEventListener("click", () => {
    cargarMesas("SERVIDA");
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