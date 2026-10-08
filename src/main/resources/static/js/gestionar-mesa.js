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
    
    const respuestaComandas = await fetch(`/api/cuentas/${cuentaActual.idCuenta}/comandas`);

    comandasActuales = await respuestaComandas.json();
    console.log("Comandas:", comandasActuales);
}

cargarCuenta();