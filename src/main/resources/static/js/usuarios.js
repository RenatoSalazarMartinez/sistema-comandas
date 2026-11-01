document.addEventListener("DOMContentLoaded", () => {

    // REFERENCIAS A LOS ELEMENTOS DEL HTML
    const paginaUsuarios = document.getElementById("paginaUsuarios");

    const URL_USUARIOS = paginaUsuarios.dataset.urlUsuarios;
    const URL_ROLES = paginaUsuarios.dataset.urlRoles;

    const tablaUsuarios = document.getElementById("tablaUsuarios");
    const cantidadUsuarios = document.getElementById("cantidadUsuarios");

    const busquedaUsuarios = document.getElementById("busquedaUsuarios");
    const filtroEstadoUsuarios = document.getElementById("filtroEstadoUsuarios");

    const cargandoUsuarios = document.getElementById("cargandoUsuarios");

    const contenedorTablaUsuarios = document.getElementById("contenedorTablaUsuarios");

    const usuariosVacios = document.getElementById("usuariosVacios");

    const mensajeUsuarios = document.getElementById("mensajeUsuarios");

    const textoMensajeUsuarios = document.getElementById("textoMensajeUsuarios");

    const resumenUsuarios = document.getElementById("resumenUsuarios");

    const textoResumenUsuarios = document.getElementById("textoResumenUsuarios");

    const tituloUsuariosVacios = document.getElementById("tituloUsuariosVacios");

    const textoUsuariosVacios = document.getElementById("textoUsuariosVacios");


    // REFERENCIAS DEL MODAL DE USUARIOS
    const btnNuevoUsuario = document.getElementById("btnNuevoUsuario");

    const modalNuevoUsuarioElement = document.getElementById("modalNuevoUsuario");

    const modalNuevoUsuario = new bootstrap.Modal(modalNuevoUsuarioElement);

    const formUsuario = document.getElementById("formUsuario");

    const rolUsuario = document.getElementById("rolUsuario");

    const mensajeFormularioUsuario = document.getElementById("mensajeFormularioUsuario");


    // ALMACENAMIENTO DE INFORMACIÓN
    let todosLosUsuarios = [];
    let rolesDisponibles = [];


    // ACTUALIZAR INDICADORES
    function actualizarIndicadores(usuarios) {

        const activos = usuarios.filter(
            usuario => usuario.activo === true
        );

        const inactivos = usuarios.filter(
            usuario => usuario.activo === false
        );

        document.getElementById("kpiTotalUsuarios").textContent =
            usuarios.length;

        document.getElementById("kpiUsuariosActivos").textContent =
            activos.length;

        document.getElementById("kpiUsuariosInactivos").textContent =
            inactivos.length;
    }


    // CREAR CELDAS DE LA TABLA
    function crearCelda(texto, clase = "") {

        const celda = document.createElement("td");

        celda.textContent = texto;

        if (clase) {
            celda.className = clase;
        }

        return celda;
    }


    // RENDERIZAR USUARIOS
    function renderizarUsuarios(usuarios) {

        tablaUsuarios.replaceChildren();

        usuarios.forEach(usuario => {

            const fila = document.createElement("tr");

            // Identificador.
            fila.appendChild(
                crearCelda(`#${usuario.idUsuario}`, "ps-4 fw-semibold")
            );

            // Nombre completo.
            fila.appendChild(
                crearCelda(`${usuario.nombre} ${usuario.apellido}`)
            );

            // Nombre de usuario.
            fila.appendChild(
                crearCelda(usuario.usuario)
            );

            // Rol.
            fila.appendChild(
                crearCelda(usuario.nombreRol)
            );


            // Estado.
            const celdaEstado = document.createElement("td");

            const insignia = document.createElement("span");

            insignia.classList.add("badge", "rounded-pill");

            if (usuario.activo) {

                insignia.classList.add("text-bg-success");
                insignia.textContent = "Activo";

            } else {

                insignia.classList.add("text-bg-secondary");
                insignia.textContent = "Inactivo";
            }

            celdaEstado.appendChild(insignia);
            fila.appendChild(celdaEstado);


            // Acciones (las implementaremos posteriormente).
            fila.appendChild(
                crearCelda("—", "text-end pe-4")
            );

            tablaUsuarios.appendChild(fila);
        });
    }


    // APLICAR BÚSQUEDA Y FILTROS
    function aplicarFiltros() {

        const texto = busquedaUsuarios.value
            .trim()
            .toLocaleLowerCase("es-PE");

        const estadoSeleccionado = filtroEstadoUsuarios.value;

        const usuariosFiltrados = todosLosUsuarios.filter(usuario => {

            const informacionUsuario = `
                ${usuario.nombre}
                ${usuario.apellido}
                ${usuario.usuario}
                ${usuario.nombreRol}
            `.toLocaleLowerCase("es-PE");

            const coincideBusqueda =
                informacionUsuario.includes(texto);

            const coincideEstado =
                estadoSeleccionado === "" ||
                String(usuario.activo) === estadoSeleccionado;

            return coincideBusqueda && coincideEstado;
        });


        // Actualizar tabla.
        renderizarUsuarios(usuariosFiltrados);


        // Actualizar contador.
        cantidadUsuarios.textContent =
            `${usuariosFiltrados.length} ${usuariosFiltrados.length === 1 ? "usuario" : "usuarios"
            }`;


        // Actualizar resumen.
        textoResumenUsuarios.textContent =
            `Mostrando ${usuariosFiltrados.length} de ${todosLosUsuarios.length} usuarios`;

        resumenUsuarios.classList.toggle(
            "d-none",
            todosLosUsuarios.length === 0
        );


        // Controlar tabla y estado vacío.
        const hayResultados = usuariosFiltrados.length > 0;

        contenedorTablaUsuarios.classList.toggle(
            "d-none",
            !hayResultados
        );

        usuariosVacios.classList.toggle(
            "d-none",
            hayResultados
        );


        if (!hayResultados) {

            if (todosLosUsuarios.length === 0) {

                tituloUsuariosVacios.textContent =
                    "No hay usuarios registrados";

                textoUsuariosVacios.textContent =
                    "Cuando registres trabajadores, aparecerán aquí.";

            } else {

                tituloUsuariosVacios.textContent =
                    "No se encontraron usuarios";

                textoUsuariosVacios.textContent =
                    "Prueba modificando la búsqueda o el estado seleccionado.";
            }
        }
    }



    // CARGAR USUARIOS DESDE EL BACKEND
    async function cargarUsuarios() {

        cargandoUsuarios.classList.remove("d-none");

        contenedorTablaUsuarios.classList.add("d-none");
        usuariosVacios.classList.add("d-none");
        mensajeUsuarios.classList.add("d-none");
        resumenUsuarios.classList.add("d-none");

        try {

            const respuesta = await fetch(URL_USUARIOS);

            if (!respuesta.ok) {
                throw new Error(
                    "No se pudieron cargar los usuarios."
                );
            }

            const usuarios = await respuesta.json();

            if (!Array.isArray(usuarios)) {
                throw new Error(
                    "El servidor devolvió un formato inesperado."
                );
            }

            todosLosUsuarios = usuarios;

            actualizarIndicadores(todosLosUsuarios);
            aplicarFiltros();

        } catch (error) {

            console.error("Error al cargar usuarios:", error);

            textoMensajeUsuarios.textContent = error.message;

            mensajeUsuarios.classList.remove("d-none");

            contenedorTablaUsuarios.classList.add("d-none");
            usuariosVacios.classList.add("d-none");

        } finally {

            cargandoUsuarios.classList.add("d-none");
        }
    }


    // CARGAR ROLES DESDE EL BACKEND
    async function cargarRoles() {

        try {

            const respuesta = await fetch(URL_ROLES);

            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar los roles.");
            }

            const roles = await respuesta.json();

            if (!Array.isArray(roles)) {
                throw new Error("El servidor devolvió roles inválidos.");
            }

            rolesDisponibles = roles;

            // Mostrar los roles en el selector.
            poblarSelectRoles();

        } catch (error) {

            console.error("Error al cargar roles:", error);

            rolesDisponibles = [];

            poblarSelectRoles();
        }
    }


    // MOSTRAR ROLES EN EL SELECTOR

    function poblarSelectRoles() {

        rolUsuario.replaceChildren();

        const opcionInicial = document.createElement("option");

        opcionInicial.value = "";

        opcionInicial.textContent = rolesDisponibles.length > 0
            ? "Selecciona un rol"
            : "No hay roles disponibles";

        opcionInicial.disabled = true;
        opcionInicial.selected = true;

        rolUsuario.appendChild(opcionInicial);


        rolesDisponibles.forEach(rol => {

            const opcion = document.createElement("option");

            opcion.value = rol.idRol;
            opcion.textContent = rol.nombre;

            rolUsuario.appendChild(opcion);
        });

        rolUsuario.disabled = rolesDisponibles.length === 0;
    }


    // EVENTOS
    busquedaUsuarios.addEventListener(
        "input",
        aplicarFiltros
    );

    filtroEstadoUsuarios.addEventListener(
        "change",
        aplicarFiltros
    );

    // ABRIR MODAL DE NUEVO USUARIO
    btnNuevoUsuario.addEventListener("click", () => {

        // Limpiar el formulario.
        formUsuario.reset();

        // Limpiar mensajes anteriores.
        mensajeFormularioUsuario.textContent = "";
        mensajeFormularioUsuario.className = "mt-3";

        // Abrir el modal.
        modalNuevoUsuario.show();

    });


    // CARGA INICIAL
    cargarUsuarios();
    cargarRoles();

});