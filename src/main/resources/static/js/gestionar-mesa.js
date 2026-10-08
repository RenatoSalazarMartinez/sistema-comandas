console.log("gestionar-mesa.js cargado");

const datosMesa = document.getElementById("datosMesa");
const idMesa = datosMesa.dataset.mesaId;

console.log("ID de la mesa:", idMesa);

let cuentaActual = null;
let comandasActuales = [];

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
}

cargarCuenta();