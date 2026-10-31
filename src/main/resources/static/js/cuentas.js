document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. REFERENCIAS A LOS ELEMENTOS DEL HTML
    // =========================================

    const paginaCuentas = document.getElementById("paginaCuentas");

    const URL_CUENTAS = paginaCuentas.dataset.urlCuentas;

    const tablaCuentas = document.getElementById("tablaCuentas");
    const cantidadCuentas = document.getElementById("cantidadCuentas");

    const busquedaCuentas = document.getElementById("busquedaCuentas");
    const filtroEstadoCuentas = document.getElementById("filtroEstadoCuentas");

    const btnActualizarCuentas =
        document.getElementById("btnActualizarCuentas");

    const cargandoCuentas = document.getElementById("cargandoCuentas");
    const contenedorTablaCuentas =
        document.getElementById("contenedorTablaCuentas");

    const cuentasVacias = document.getElementById("cuentasVacias");

    const mensajeCuentas = document.getElementById("mensajeCuentas");
    const textoMensajeCuentas =
        document.getElementById("textoMensajeCuentas");

    const resumenCuentas = document.getElementById("resumenCuentas");
    const textoResumenCuentas =
        document.getElementById("textoResumenCuentas");

    const tituloCuentasVacias =
        document.getElementById("tituloCuentasVacias");

    const textoCuentasVacias =
        document.getElementById("textoCuentasVacias");


    // =========================================
    // REFERENCIAS DEL MODAL DE DETALLE
    // =========================================

    const modalDetalleCuentaElement =
        document.getElementById("modalDetalleCuenta");

    const modalDetalleCuenta =
        new bootstrap.Modal(modalDetalleCuentaElement);


    // Información general.
    const detalleCuentaNumero =
        document.getElementById("detalleCuentaNumero");

    const detalleCuentaMesa =
        document.getElementById("detalleCuentaMesa");

    const detalleFechaApertura =
        document.getElementById("detalleFechaApertura");

    const detalleFechaCierre =
        document.getElementById("detalleFechaCierre");

    const estadoCuentaDetalle =
        document.getElementById("estadoCuentaDetalle");


    // Resumen financiero.
    const detalleTotalConsumos =
        document.getElementById("detalleTotalConsumos");

    const detalleDescuento =
        document.getElementById("detalleDescuento");

    const detalleTotalPagar =
        document.getElementById("detalleTotalPagar");

    const detalleTotalPagado =
        document.getElementById("detalleTotalPagado");

    const detalleSaldoPendiente =
        document.getElementById("detalleSaldoPendiente");


    // Comandas.
    const contenedorComandasDetalle =
        document.getElementById("contenedorComandasDetalle");

    const mensajeComandasVacio =
        document.getElementById("mensajeComandasVacio");


    // Pagos.
    const tablaPagosDetalle =
        document.getElementById("tablaPagosDetalle");

    const contenedorPagosDetalle =
        document.getElementById("contenedorPagosDetalle");

    const mensajePagosVacio =
        document.getElementById("mensajePagosVacio");


    // =========================================
    // 3. FORMATO DE IMPORTES
    // =========================================

    const formatoMoneda = new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN"
    });

    function formatearSoles(monto) {
        return formatoMoneda.format(Number(monto) || 0);
    }


    // =========================================
    // 4. FORMATO DE FECHAS
    // =========================================

    function formatearFecha(fecha) {

        if (!fecha) {
            return "—";
        }

        const fechaConvertida = new Date(fecha);

        if (Number.isNaN(fechaConvertida.getTime())) {
            return "Fecha no disponible";
        }

        return fechaConvertida.toLocaleString("es-PE", {
            dateStyle: "short",
            timeStyle: "short"
        });
    }


    // =========================================
    // 5. ACTUALIZAR INDICADORES
    // =========================================

    function actualizarIndicadores(cuentas) {

        const abiertas = cuentas.filter(
            cuenta => cuenta.estado === "ABIERTA"
        );

        const cerradas = cuentas.filter(
            cuenta => cuenta.estado === "CERRADA"
        );

        const saldoPendiente = abiertas.reduce(
            (total, cuenta) =>
                total + Math.max(0, Number(cuenta.saldoPendiente) || 0),
            0
        );

        document.getElementById("kpiTotalCuentas").textContent =
            cuentas.length;

        document.getElementById("kpiCuentasAbiertas").textContent =
            abiertas.length;

        document.getElementById("kpiCuentasCerradas").textContent =
            cerradas.length;

        document.getElementById("kpiSaldoPendiente").textContent =
            formatearSoles(saldoPendiente);
    }


    // =========================================
    // 6. CREAR CELDAS
    // =========================================

    function crearCelda(texto, clase = "") {

        const celda = document.createElement("td");

        celda.textContent = texto;

        if (clase) {
            celda.className = clase;
        }

        return celda;
    }


    // =========================================
    // 7. RENDERIZAR CUENTAS
    // =========================================

    function renderizarCuentas(cuentas) {

        tablaCuentas.replaceChildren();

        cuentas.forEach(cuenta => {

            const fila = document.createElement("tr");

            // Número de cuenta.
            fila.appendChild(
                crearCelda(
                    `#${cuenta.idCuenta}`,
                    "ps-4 fw-semibold"
                )
            );

            // Número de mesa.
            fila.appendChild(
                crearCelda(`Mesa ${cuenta.numeroMesa}`)
            );

            // Fecha de apertura.
            fila.appendChild(
                crearCelda(formatearFecha(cuenta.fechaApertura))
            );

            // Fecha de cierre.
            fila.appendChild(
                crearCelda(formatearFecha(cuenta.fechaCierre))
            );

            // Total a pagar.
            fila.appendChild(
                crearCelda(formatearSoles(cuenta.totalPagar))
            );

            // Total pagado.
            fila.appendChild(
                crearCelda(formatearSoles(cuenta.totalPagado))
            );

            // Saldo pendiente.
            const celdaSaldo = crearCelda(
                formatearSoles(cuenta.saldoPendiente),
                "fw-semibold"
            );

            fila.appendChild(celdaSaldo);

            // Estado de la cuenta.
            const celdaEstado = document.createElement("td");
            const insignia = document.createElement("span");

            insignia.classList.add("badge", "rounded-pill");

            if (cuenta.estado === "ABIERTA") {

                insignia.classList.add("text-bg-warning");
                insignia.textContent = "Abierta";

            } else {

                insignia.classList.add("text-bg-success");
                insignia.textContent = "Cerrada";
            }

            // Estado de la cuenta.
            celdaEstado.appendChild(insignia);
            fila.appendChild(celdaEstado);


            // =========================================
            // ACCIÓN: VER DETALLE
            // =========================================

            const celdaAcciones = document.createElement("td");
            celdaAcciones.classList.add("text-end", "pe-4");

            const btnVerDetalle = document.createElement("button");

            btnVerDetalle.type = "button";
            btnVerDetalle.className = "btn btn-sm btn-outline-warning";

            btnVerDetalle.dataset.accion = "ver-detalle";
            btnVerDetalle.dataset.cuentaId = cuenta.idCuenta;

            const iconoDetalle = document.createElement("i");
            iconoDetalle.className = "bi bi-eye me-1";
            iconoDetalle.setAttribute("aria-hidden", "true");

            btnVerDetalle.appendChild(iconoDetalle);
            btnVerDetalle.appendChild(
                document.createTextNode("Ver detalle")
            );

            celdaAcciones.appendChild(btnVerDetalle);
            fila.appendChild(celdaAcciones);


            // Añadir la fila completa.
            tablaCuentas.appendChild(fila);
        });
    }


    // =========================================
    // RENDERIZAR COMANDAS DEL DETALLE
    // =========================================

    function renderizarComandasDetalle(comandas) {

        contenedorComandasDetalle.replaceChildren();

        const hayComandas = comandas.length > 0;

        mensajeComandasVacio.classList.toggle(
            "d-none",
            hayComandas
        );

        if (!hayComandas) {
            return;
        }

        const estadosVisuales = {
            REGISTRADA: {
                etiqueta: "Registrada",
                clase: "text-bg-secondary"
            },
            EN_PREPARACION: {
                etiqueta: "En preparación",
                clase: "text-bg-warning"
            },
            LISTA_PARA_SERVIR: {
                etiqueta: "Lista para servir",
                clase: "text-bg-success"
            }
        };

        comandas.forEach(comanda => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "detalle-comanda-card";

            // Encabezado de la comanda.
            const encabezado = document.createElement("div");

            encabezado.className =
                "d-flex flex-column flex-sm-row justify-content-between gap-2 mb-3";

            const informacion = document.createElement("div");

            const titulo = document.createElement("div");
            titulo.className = "detalle-comanda-titulo";
            titulo.textContent = `Comanda #${comanda.idComanda}`;

            const meta = document.createElement("div");
            meta.className = "detalle-comanda-meta";

            meta.textContent =
                `${comanda.nombreMesero || "Mesero no disponible"} · ${formatearFecha(comanda.fechaHora)}`;

            informacion.append(titulo, meta);

            const estado = estadosVisuales[comanda.estado] || {
                etiqueta: comanda.estado || "Sin estado",
                clase: "text-bg-secondary"
            };

            const insignia = document.createElement("span");

            insignia.className = `badge rounded-pill ${estado.clase}`;
            insignia.textContent = estado.etiqueta;

            encabezado.append(informacion, insignia);
            tarjeta.appendChild(encabezado);


            // Detalles de los platos.
            const detalles = Array.isArray(comanda.detalles)
                ? comanda.detalles
                : [];

            detalles.forEach(detalle => {

                const elemento = document.createElement("div");
                elemento.className = "detalle-comanda-item";

                const informacionPlato = document.createElement("div");

                const nombre = document.createElement("strong");

                nombre.textContent =
                    `${detalle.cantidad} × ${detalle.nombrePlato}`;

                const precioUnitario = document.createElement("small");

                precioUnitario.textContent =
                    `${formatearSoles(detalle.precioUnitario)} c/u`;

                if (detalle.observacion) {

                    const observacion = document.createElement("small");

                    observacion.textContent =
                        `Observación: ${detalle.observacion}`;

                    informacionPlato.append(
                        nombre,
                        precioUnitario,
                        observacion
                    );

                } else {
                    informacionPlato.append(nombre, precioUnitario);
                }

                const subtotal = document.createElement("span");

                const importeDetalle =
                    detalle.subtotal != null
                        ? detalle.subtotal
                        : Number(detalle.precioUnitario) * Number(detalle.cantidad);

                subtotal.className = "detalle-comanda-subtotal";
                subtotal.textContent = formatearSoles(importeDetalle);

                elemento.append(informacionPlato, subtotal);
                tarjeta.appendChild(elemento);
            });


            // Observaciones generales de la comanda.
            if (comanda.observaciones) {

                const observaciones = document.createElement("small");

                observaciones.className = "d-block text-secondary mt-3";

                observaciones.textContent =
                    `Observaciones: ${comanda.observaciones}`;

                tarjeta.appendChild(observaciones);
            }

            contenedorComandasDetalle.appendChild(tarjeta);
        });
    }


    // =========================================
    // RENDERIZAR PAGOS DEL DETALLE
    // =========================================

    function renderizarPagosDetalle(pagos) {

        tablaPagosDetalle.replaceChildren();

        const hayPagos = pagos.length > 0;

        contenedorPagosDetalle.classList.toggle(
            "d-none",
            !hayPagos
        );

        mensajePagosVacio.classList.toggle(
            "d-none",
            hayPagos
        );

        if (!hayPagos) {
            return;
        }

        pagos.forEach(pago => {

            const fila = document.createElement("tr");

            // Número de pago.
            fila.appendChild(
                crearCelda(`#${pago.idPago}`, "fw-semibold")
            );

            // Fecha y hora.
            fila.appendChild(
                crearCelda(formatearFecha(pago.fechaHora))
            );

            // Método de pago.
            fila.appendChild(
                crearCelda(pago.metodoPago || "No especificado")
            );

            // Importe.
            fila.appendChild(
                crearCelda(
                    formatearSoles(pago.monto),
                    "text-end"
                )
            );

            tablaPagosDetalle.appendChild(fila);
        });
    }


    // =========================================
    // CONSULTAR Y MOSTRAR DETALLE DE CUENTA
    // =========================================

    async function mostrarDetalleCuenta(idCuenta, boton) {

        // Recuperamos la cuenta seleccionada.
        const cuenta = todasLasCuentas.find(
            cuenta => Number(cuenta.idCuenta) === Number(idCuenta)
        );

        if (!cuenta) {
            return;
        }

        // Evitamos solicitudes repetidas.
        const contenidoOriginal = boton.innerHTML;

        boton.disabled = true;

        boton.innerHTML = `
        <span class="spinner-border spinner-border-sm me-1"
              aria-hidden="true"></span>
        Cargando...
    `;

        try {

            // Consultamos las comandas y los pagos simultáneamente.
            const [respuestaComandas, respuestaPagos] = await Promise.all([

                fetch(`/api/cuentas/${idCuenta}/comandas`),

                fetch(`/api/pagos/cuenta/${idCuenta}`)

            ]);

            // Comprobamos las respuestas.
            if (!respuestaComandas.ok || !respuestaPagos.ok) {
                throw new Error("No se pudo obtener el detalle de la cuenta.");
            }

            // Convertimos las respuestas a JSON.
            const [comandas, pagos] = await Promise.all([
                respuestaComandas.json(),
                respuestaPagos.json()
            ]);

            if (!Array.isArray(comandas) || !Array.isArray(pagos)) {
                throw new Error("El servidor devolvió información inesperada.");
            }


            // =====================================
            // 1. INFORMACIÓN GENERAL
            // =====================================

            detalleCuentaNumero.textContent =
                `#${cuenta.idCuenta}`;

            detalleCuentaMesa.textContent =
                `Mesa ${cuenta.numeroMesa}`;

            detalleFechaApertura.textContent =
                formatearFecha(cuenta.fechaApertura);

            detalleFechaCierre.textContent =
                formatearFecha(cuenta.fechaCierre);


            // Estado de la cuenta.
            estadoCuentaDetalle.className = "badge rounded-pill";

            if (cuenta.estado === "ABIERTA") {

                estadoCuentaDetalle.classList.add("text-bg-warning");
                estadoCuentaDetalle.textContent = "Abierta";

            } else {

                estadoCuentaDetalle.classList.add("text-bg-success");
                estadoCuentaDetalle.textContent = "Cerrada";
            }


            // =====================================
            // 2. RESUMEN FINANCIERO
            // =====================================

            detalleTotalConsumos.textContent =
                formatearSoles(cuenta.totalConsumos);

            detalleDescuento.textContent =
                formatearSoles(cuenta.descuento);

            detalleTotalPagar.textContent =
                formatearSoles(cuenta.totalPagar);

            detalleTotalPagado.textContent =
                formatearSoles(cuenta.totalPagado);

            detalleSaldoPendiente.textContent =
                formatearSoles(cuenta.saldoPendiente);


            // =====================================
            // 3. COMANDAS DE LA CUENTA
            // =====================================

            renderizarComandasDetalle(comandas);


            // =====================================
            // 4. PAGOS DE LA CUENTA
            // =====================================

            renderizarPagosDetalle(pagos);


            // =====================================
            // 5. MOSTRAR MODAL
            // =====================================

            modalDetalleCuenta.show();

        } catch (error) {

            console.error("Error al consultar el detalle:", error);

            textoMensajeCuentas.textContent =
                error.message || "No se pudo cargar el detalle de la cuenta.";

            mensajeCuentas.classList.remove("d-none");

        } finally {

            boton.disabled = false;
            boton.innerHTML = contenidoOriginal;
        }
    }


    // =========================================
    // 8. APLICAR FILTROS
    // =========================================

    function aplicarFiltros() {

        const texto = busquedaCuentas.value
            .trim()
            .toLocaleLowerCase("es-PE")
            .replace(/#/g, "");

        const estadoSeleccionado = filtroEstadoCuentas.value;

        const cuentasFiltradas = todasLasCuentas.filter(cuenta => {

            // Buscar por número de cuenta o mesa.
            const textoCuenta =
                `cuenta ${cuenta.idCuenta} mesa ${cuenta.numeroMesa}`
                    .toLocaleLowerCase("es-PE");

            const coincideBusqueda =
                textoCuenta.includes(texto);

            // Filtrar por estado.
            const coincideEstado =
                estadoSeleccionado === "" ||
                cuenta.estado === estadoSeleccionado;

            return coincideBusqueda && coincideEstado;
        });

        // Actualizar la tabla.
        renderizarCuentas(cuentasFiltradas);

        cantidadCuentas.textContent =
            `${cuentasFiltradas.length} ${cuentasFiltradas.length === 1 ? "cuenta" : "cuentas"
            }`;

        // Mostrar resumen.
        textoResumenCuentas.textContent =
            `Mostrando ${cuentasFiltradas.length} de ${todasLasCuentas.length} cuentas`;

        resumenCuentas.classList.toggle(
            "d-none",
            todasLasCuentas.length === 0
        );

        // Controlar tabla y estado vacío.
        const hayResultados = cuentasFiltradas.length > 0;

        contenedorTablaCuentas.classList.toggle(
            "d-none",
            !hayResultados
        );

        cuentasVacias.classList.toggle(
            "d-none",
            hayResultados
        );

        if (!hayResultados) {

            if (todasLasCuentas.length === 0) {

                tituloCuentasVacias.textContent =
                    "No hay cuentas registradas";

                textoCuentasVacias.textContent =
                    "Cuando se registren cuentas, aparecerán aquí.";

            } else {

                tituloCuentasVacias.textContent =
                    "No se encontraron cuentas";

                textoCuentasVacias.textContent =
                    "Prueba modificando la búsqueda o el estado seleccionado.";
            }
        }
    }


    // =========================================
    // 9. CARGAR CUENTAS DESDE SPRING BOOT
    // =========================================

    async function cargarCuentas() {

        btnActualizarCuentas.disabled = true;

        cargandoCuentas.classList.remove("d-none");
        contenedorTablaCuentas.classList.add("d-none");
        cuentasVacias.classList.add("d-none");
        mensajeCuentas.classList.add("d-none");
        resumenCuentas.classList.add("d-none");

        try {

            const respuesta = await fetch(URL_CUENTAS);

            if (!respuesta.ok) {
                throw new Error(
                    `No se pudieron cargar las cuentas. Código: ${respuesta.status}`
                );
            }

            const cuentas = await respuesta.json();

            if (!Array.isArray(cuentas)) {
                throw new Error(
                    "El servidor devolvió un formato inesperado."
                );
            }

            todasLasCuentas = cuentas;

            // Actualizar indicadores con todas las cuentas.
            actualizarIndicadores(todasLasCuentas);

            // Aplicar búsqueda y filtros.
            aplicarFiltros();

        } catch (error) {

            console.error("Error al cargar las cuentas:", error);

            textoMensajeCuentas.textContent =
                error.message || "Ocurrió un error al cargar las cuentas.";

            mensajeCuentas.classList.remove("d-none");

            contenedorTablaCuentas.classList.add("d-none");
            cuentasVacias.classList.add("d-none");

        } finally {

            cargandoCuentas.classList.add("d-none");
            btnActualizarCuentas.disabled = false;
        }
    }


    // =========================================
    // 10. EVENTOS
    // =========================================

    btnActualizarCuentas.addEventListener("click", cargarCuentas);

    busquedaCuentas.addEventListener("input", aplicarFiltros);

    filtroEstadoCuentas.addEventListener("change", aplicarFiltros);

    // ABRIR DETALLE DE UNA CUENTA
    tablaCuentas.addEventListener("click", async (evento) => {

        // Identificar el botón seleccionado.
        const boton = evento.target.closest(
            'button[data-accion="ver-detalle"]'
        );

        if (!boton) {
            return;
        }

        // Obtener el identificador de la cuenta.
        const idCuenta = boton.dataset.cuentaId;

        // Consultar y mostrar su información.
        await mostrarDetalleCuenta(idCuenta, boton);

    });

    // =========================================
    // 11. CARGA INICIAL
    // =========================================

    cargarCuentas();

});