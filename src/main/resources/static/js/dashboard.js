document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. REFERENCIAS A LOS ELEMENTOS DEL HTML
    // ==========================================

    const kpiMesasOcupadas = document.getElementById("kpiMesasOcupadas");
    const kpiTotalMesas = document.getElementById("kpiTotalMesas");
    const kpiComandasEnCurso = document.getElementById("kpiComandasEnCurso");
    const kpiComandasUrgentes = document.getElementById("kpiComandasUrgentes");
    const kpiRecaudacionHoy = document.getElementById("kpiRecaudacionHoy");
    const kpiCantidadPagos = document.getElementById("kpiCantidadPagos");

    const fechaDashboard = document.getElementById("fechaDashboard");
    const ultimaActualizacionDashboard =
        document.getElementById("ultimaActualizacionDashboard");

    const btnActualizarDashboard =
        document.getElementById("btnActualizarDashboard");

    const mensajeDashboard = document.getElementById("mensajeDashboard");
    const textoMensajeDashboard =
        document.getElementById("textoMensajeDashboard");
    const btnCerrarMensajeDashboard =
        document.getElementById("btnCerrarMensajeDashboard");


    // ==========================================
    // 2. DATOS DEL DASHBOARD
    // ==========================================

    let mesas = [];
    let comandas = [];
    let pagos = [];

    const estadosComandaEnCurso = [
        "REGISTRADA",
        "EN_PREPARACION"
    ];


    // ==========================================
    // 3. FORMATO DE MONEDA
    // ==========================================

    const formatoMoneda = new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN"
    });

    function formatearMoneda(monto) {
        return formatoMoneda.format(Number(monto) || 0);
    }


    // ==========================================
    // 4. MANEJO DE FECHAS
    // ==========================================

    function convertirFecha(fecha) {
        if (!fecha) {
            return null;
        }

        const fechaConvertida = new Date(fecha);

        if (Number.isNaN(fechaConvertida.getTime())) {
            return null;
        }

        return fechaConvertida;
    }

    function obtenerClaveFecha(fecha) {
        const fechaConvertida = convertirFecha(fecha);

        if (!fechaConvertida) {
            return null;
        }

        const anio = fechaConvertida.getFullYear();
        const mes = String(fechaConvertida.getMonth() + 1).padStart(2, "0");
        const dia = String(fechaConvertida.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function obtenerFechaHoy() {
        return obtenerClaveFecha(new Date());
    }

    function formatearFechaHora(fecha) {
        const fechaConvertida = convertirFecha(fecha);

        if (!fechaConvertida) {
            return "Fecha no disponible";
        }

        return new Intl.DateTimeFormat("es-PE", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(fechaConvertida);
    }


    // ==========================================
    // 5. MENSAJES DEL DASHBOARD
    // ==========================================

    function mostrarMensaje(mensaje) {
        if (!mensajeDashboard || !textoMensajeDashboard) {
            return;
        }

        textoMensajeDashboard.textContent = mensaje;
        mensajeDashboard.classList.remove("d-none");
    }

    function ocultarMensaje() {
        mensajeDashboard?.classList.add("d-none");
    }


    // ==========================================
    // 6. CONSULTAR DATOS DEL BACKEND
    // ==========================================

    async function obtenerDatos(url) {
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error(
                `Error al consultar ${url}: HTTP ${respuesta.status}`
            );
        }

        return await respuesta.json();
    }


    // ==========================================
    // 7. CALCULAR LOS INDICADORES
    // ==========================================

    function actualizarIndicadores() {

        // Mesas que no se encuentran libres.
        const cantidadMesasOcupadas = mesas.filter(
            mesa => mesa.estado !== "LIBRE"
        ).length;

        // Total de mesas registradas.
        const cantidadTotalMesas = mesas.length;

        // Comandas que todavía están en proceso.
        const comandasEnCurso = comandas.filter(
            comanda => estadosComandaEnCurso.includes(comanda.estado)
        );

        // Comandas activas que llevan 20 minutos o más.
        const comandasUrgentes = comandasEnCurso.filter(comanda => {
            const fechaComanda = convertirFecha(comanda.fechaHora);

            if (!fechaComanda) {
                return false;
            }

            const minutosTranscurridos =
                (Date.now() - fechaComanda.getTime()) / 60000;

            return minutosTranscurridos >= 20;
        });

        // Pagos cuya fecha corresponde al día actual.
        const pagosHoy = pagos.filter(
            pago => obtenerClaveFecha(pago.fechaHora) === obtenerFechaHoy()
        );

        // Sumar los importes de los pagos realizados hoy.
        const recaudacionHoy = pagosHoy.reduce(
            (total, pago) => total + (Number(pago.monto) || 0),
            0
        );

        // Mostrar los resultados en el HTML.
        if (kpiMesasOcupadas) {
            kpiMesasOcupadas.textContent = cantidadMesasOcupadas;
        }

        if (kpiTotalMesas) {
            kpiTotalMesas.textContent = cantidadTotalMesas;
        }

        if (kpiComandasEnCurso) {
            kpiComandasEnCurso.textContent = comandasEnCurso.length;
        }

        if (kpiComandasUrgentes) {
            kpiComandasUrgentes.textContent = comandasUrgentes.length;
        }

        if (kpiRecaudacionHoy) {
            kpiRecaudacionHoy.textContent =
                formatearMoneda(recaudacionHoy);
        }

        if (kpiCantidadPagos) {
            kpiCantidadPagos.textContent = pagosHoy.length;
        }
    }


    // ==========================================
    // 8. MOSTRAR LA FECHA Y LA ÚLTIMA ACTUALIZACIÓN
    // ==========================================

    function actualizarFechaDashboard() {
        if (fechaDashboard) {
            fechaDashboard.textContent =
                new Intl.DateTimeFormat("es-PE", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }).format(new Date());
        }
    }

    function actualizarUltimaActualizacion() {
        if (ultimaActualizacionDashboard) {
            ultimaActualizacionDashboard.textContent =
                new Intl.DateTimeFormat("es-PE", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true
                }).format(new Date());
        }
    }


    // ==========================================
    // 9. GRÁFICO DE COMANDAS POR ESTADO
    // ==========================================

    let graficoComandasEstado = null;

    function actualizarGraficoComandas() {
        const canvas = document.getElementById("graficoComandasEstado");
        const mensaje = document.getElementById("mensajeGraficoComandas");

        if (!canvas || typeof Chart === "undefined") {
            console.error("No se encontró el canvas o Chart.js no está cargado.");
            return;
        }

        const estados = [
            {
                valor: "REGISTRADA",
                etiqueta: "Registradas",
                color: "#f59e0b"
            },
            {
                valor: "EN_PREPARACION",
                etiqueta: "En preparación",
                color: "#d97706"
            },
            {
                valor: "LISTA_PARA_SERVIR",
                etiqueta: "Listas para servir",
                color: "#22c55e"
            }
        ];

        const cantidades = estados.map(estado =>
            comandas.filter(comanda => comanda.estado === estado.valor).length
        );

        if (graficoComandasEstado) {
            graficoComandasEstado.destroy();
        }

        graficoComandasEstado = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: estados.map(estado => estado.etiqueta),
                datasets: [{
                    data: cantidades,
                    backgroundColor: estados.map(estado => estado.color),
                    borderColor: "#18181b",
                    borderWidth: 3,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "65%",
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#f4f4f5",
                            padding: 18,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label(contexto) {
                                const cantidad = contexto.parsed;
                                return ` ${contexto.label}: ${cantidad}`;
                            }
                        }
                    }
                }
            }
        });

        if (mensaje) {
            mensaje.textContent = comandas.length === 0
                ? "Todavía no hay comandas registradas."
                : "";

            mensaje.classList.toggle("d-none", comandas.length > 0);
        }
    }


    // ==========================================
    // 10. GRÁFICO DE RECAUDACIÓN SEMANAL
    // ==========================================

    let graficoRecaudacionSemanal = null;

    function actualizarGraficoRecaudacion() {
        const canvas = document.getElementById("graficoRecaudacionSemanal");
        const mensaje = document.getElementById("mensajeGraficoRecaudacion");

        if (!canvas || typeof Chart === "undefined") {
            console.error("No se encontró el canvas o Chart.js no está cargado.");
            return;
        }

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const fechas = [];

        // Generamos los últimos siete días, incluido hoy.
        for (let desplazamiento = 6; desplazamiento >= 0; desplazamiento--) {
            const fecha = new Date(hoy);
            fecha.setDate(hoy.getDate() - desplazamiento);

            fechas.push({
                fecha,
                clave: obtenerClaveFecha(fecha),
                etiqueta: new Intl.DateTimeFormat("es-PE", {
                    weekday: "short",
                    day: "2-digit"
                }).format(fecha)
            });
        }

        // Inicializamos la recaudación de cada día en cero.
        const recaudacionPorDia = new Map(
            fechas.map(fecha => [fecha.clave, 0])
        );

        // Sumamos los pagos según el día en que se registraron.
        pagos.forEach(pago => {
            const clave = obtenerClaveFecha(pago.fechaHora);

            if (clave && recaudacionPorDia.has(clave)) {
                const monto = Number(pago.monto) || 0;

                recaudacionPorDia.set(
                    clave,
                    recaudacionPorDia.get(clave) + monto
                );
            }
        });

        const valores = fechas.map(fecha =>
            recaudacionPorDia.get(fecha.clave)
        );

        if (graficoRecaudacionSemanal) {
            graficoRecaudacionSemanal.destroy();
        }

        graficoRecaudacionSemanal = new Chart(canvas, {
            type: "bar",
            data: {
                labels: fechas.map(fecha => fecha.etiqueta),
                datasets: [{
                    label: "Recaudación",
                    data: valores,
                    backgroundColor: "#f59e0b",
                    hoverBackgroundColor: "#fbbf24",
                    borderRadius: 6,
                    maxBarThickness: 38
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        ticks: {
                            color: "#a1a1aa"
                        },
                        grid: {
                            display: false
                        },
                        border: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#a1a1aa",
                            callback(valor) {
                                return "S/ " + valor;
                            }
                        },
                        grid: {
                            color: "rgba(161, 161, 170, 0.12)"
                        },
                        border: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label(contexto) {
                                return " " + formatearMoneda(contexto.parsed.y);
                            }
                        }
                    }
                }
            }
        });

        const hayPagosEnSemana = valores.some(monto => monto > 0);

        if (mensaje) {
            mensaje.textContent = hayPagosEnSemana
                ? ""
                : "Todavía no hay pagos registrados en estos siete días.";

            mensaje.classList.toggle("d-none", hayPagosEnSemana);
        }
    }


    // ==========================================
    // 11. TABLA DE ACTIVIDAD RECIENTE
    // ==========================================

    function actualizarActividadReciente() {
        const cargando = document.getElementById("cargandoActividadDashboard");
        const contenedor = document.getElementById("contenedorActividadDashboard");
        const cuerpoTabla = document.getElementById("tablaActividadDashboard");
        const mensajeVacio = document.getElementById("actividadDashboardVacia");

        if (!cuerpoTabla) {
            console.error("No se encontró el cuerpo de la tabla de actividad.");
            return;
        }

        // Obtener las cinco comandas más recientes.
        const comandasRecientes = [...comandas]
            .sort((a, b) => {
                const fechaA = convertirFecha(a.fechaHora)?.getTime() ?? 0;
                const fechaB = convertirFecha(b.fechaHora)?.getTime() ?? 0;

                return fechaB - fechaA;
            })
            .slice(0, 5);

        // Limpiar las filas anteriores sin crear otro tbody.
        cuerpoTabla.replaceChildren();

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

        comandasRecientes.forEach(comanda => {
            const fila = document.createElement("tr");

            // 1. COMANDA
            const celdaComanda = document.createElement("td");
            celdaComanda.classList.add("ps-4", "fw-semibold");
            celdaComanda.textContent = `#${comanda.idComanda ?? "—"}`;
            fila.appendChild(celdaComanda);

            // 2. MESA
            const celdaMesa = document.createElement("td");
            celdaMesa.textContent = comanda.numeroMesa != null
                ? `Mesa ${comanda.numeroMesa}`
                : "—";
            fila.appendChild(celdaMesa);

            // 3. MESERO
            const celdaMesero = document.createElement("td");
            celdaMesero.textContent = comanda.nombreMesero || "No asignado";
            fila.appendChild(celdaMesero);

            // 4. HORA
            const celdaHora = document.createElement("td");
            celdaHora.classList.add("text-nowrap");
            celdaHora.textContent = formatearFechaHora(comanda.fechaHora);
            fila.appendChild(celdaHora);

            // 5. ESTADO
            const celdaEstado = document.createElement("td");

            const estado = estadosVisuales[comanda.estado] || {
                etiqueta: comanda.estado || "Sin estado",
                clase: "text-bg-secondary"
            };

            const insignia = document.createElement("span");
            insignia.className = `badge rounded-pill ${estado.clase}`;
            insignia.textContent = estado.etiqueta;

            celdaEstado.appendChild(insignia);
            fila.appendChild(celdaEstado);

            // 6. ACCIÓN
            const celdaAccion = document.createElement("td");
            celdaAccion.classList.add("text-end", "pe-4");

            const enlace = document.createElement("a");
            enlace.href = "/comandas";
            enlace.className = "btn btn-sm btn-outline-warning";
            enlace.textContent = "Ver listado";
            enlace.setAttribute(
                "aria-label",
                `Abrir el listado de comandas. Comanda ${comanda.idComanda ?? ""}`
            );

            celdaAccion.appendChild(enlace);
            fila.appendChild(celdaAccion);

            // Añadir la fila completa a la tabla.
            cuerpoTabla.appendChild(fila);
        });

        // Actualizar los estados de carga y de tabla vacía.
        if (cargando) {
            cargando.classList.add("d-none");
        }

        const hayComandas = comandasRecientes.length > 0;

        if (mensajeVacio) {
            mensajeVacio.classList.toggle("d-none", hayComandas);
        }

        if (contenedor) {
            contenedor.classList.toggle("d-none", !hayComandas);
        }
    }


    // ==========================================
    // 12. CARGAR DATOS DEL DASHBOARD
    // ==========================================

    async function cargarDashboard() {
        ocultarMensaje();

        if (btnActualizarDashboard) {
            btnActualizarDashboard.disabled = true;
        }

        try {
            // Las tres consultas se ejecutan al mismo tiempo.
            const resultados = await Promise.allSettled([
                obtenerDatos("/api/mesas"),
                obtenerDatos("/api/comandas"),
                obtenerDatos("/api/pagos")
            ]);

            const errores = [];

            // Guardar las mesas obtenidas.
            if (resultados[0].status === "fulfilled") {
                mesas = resultados[0].value;
            } else {
                errores.push("No se pudieron cargar las mesas.");
            }

            // Guardar las comandas obtenidas.
            if (resultados[1].status === "fulfilled") {
                comandas = resultados[1].value;
            } else {
                errores.push("No se pudieron cargar las comandas.");
            }

            // Guardar los pagos obtenidos.
            if (resultados[2].status === "fulfilled") {
                pagos = resultados[2].value;
            } else {
                errores.push("No se pudieron cargar los pagos.");
            }

            actualizarIndicadores();

            actualizarGraficoComandas();
            actualizarGraficoRecaudacion();
            actualizarActividadReciente();

            actualizarFechaDashboard();
            actualizarUltimaActualizacion();

            if (errores.length > 0) {
                mostrarMensaje(errores.join(" "));
            }

            // En el siguiente bloque conectaremos aquí los gráficos
            // y la tabla de actividad reciente.

        } catch (error) {
            console.error("Error al cargar el dashboard:", error);

            mostrarMensaje(
                "Ocurrió un error al actualizar el dashboard."
            );

        } finally {
            if (btnActualizarDashboard) {
                btnActualizarDashboard.disabled = false;
            }
        }
    }


    // ==========================================
    // 10. EVENTOS
    // ==========================================

    btnActualizarDashboard?.addEventListener("click", cargarDashboard);

    btnCerrarMensajeDashboard?.addEventListener("click", ocultarMensaje);

    // Carga inicial al abrir la página.
    cargarDashboard();

});