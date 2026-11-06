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


    // REFERENCIAS DEL MODAL DE EDICIÓN
    const modalEditarUsuarioElement =
        document.getElementById("modalEditarUsuario");

    const modalEditarUsuario =
        new bootstrap.Modal(modalEditarUsuarioElement);


    // Formulario.
    const formEditarUsuario =
        document.getElementById("formEditarUsuario");


    // Campos.
    const editarNombreUsuario =
        document.getElementById("editarNombreUsuario");

    const editarApellidoUsuario =
        document.getElementById("editarApellidoUsuario");

    const editarUsernameUsuario =
        document.getElementById("editarUsernameUsuario");

    const editarRolUsuario =
        document.getElementById("editarRolUsuario");


    // Mensajes.
    const mensajeEditarUsuario =
        document.getElementById("mensajeEditarUsuario");


    // Botón de actualización.
    const btnActualizarUsuario =
        document.getElementById("btnActualizarUsuario");


    // ALMACENAMIENTO DE INFORMACIÓN
    let todosLosUsuarios = [];
    let rolesDisponibles = [];
    let usuarioEditandoId = null;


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



            // ACCIONES DEL USUARIO
            const celdaAcciones = document.createElement("td");

            celdaAcciones.className = "text-end pe-4";

            const contenedorAcciones = document.createElement("div");

            contenedorAcciones.className =
                "d-inline-flex align-items-center gap-2";


            // Botón editar.
            const btnEditar = document.createElement("button");

            btnEditar.type = "button";
            btnEditar.className = "btn btn-sm btn-outline-light";

            btnEditar.dataset.accion = "editar";
            btnEditar.dataset.usuarioId = usuario.idUsuario;

            btnEditar.title = "Editar trabajador";

            const iconoEditar = document.createElement("i");

            iconoEditar.className = "bi bi-pencil-square me-1";

            iconoEditar.setAttribute("aria-hidden", "true");

            btnEditar.append(
                iconoEditar,
                document.createTextNode("Editar")
            );


            // Botón activar / desactivar.
            const btnEstado = document.createElement("button");

            btnEstado.type = "button";

            btnEstado.dataset.accion = "cambiar-estado";
            btnEstado.dataset.usuarioId = usuario.idUsuario;

            if (usuario.activo) {

                btnEstado.className = "btn btn-sm btn-outline-danger";
                btnEstado.title = "Desactivar trabajador";

                btnEstado.innerHTML =
                    '<i class="bi bi-person-x me-1" aria-hidden="true"></i>Desactivar';

            } else {

                btnEstado.className = "btn btn-sm btn-outline-success";
                btnEstado.title = "Activar trabajador";

                btnEstado.innerHTML =
                    '<i class="bi bi-person-check me-1" aria-hidden="true"></i>Activar';
            }


            contenedorAcciones.append(btnEditar, btnEstado);

            celdaAcciones.appendChild(contenedorAcciones);

            fila.appendChild(celdaAcciones);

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


    // ABRIR MODAL DE EDICIÓN
    async function abrirModalEdicion(idUsuario) {

        // Limpiar el formulario y mensajes anteriores.
        formEditarUsuario.reset();

        mensajeEditarUsuario.textContent = "";
        mensajeEditarUsuario.className = "mt-3";

        try {

            // 1. Consultar los datos del trabajador.
            const respuesta = await fetch(`${URL_USUARIOS}/${idUsuario}`);

            if (!respuesta.ok) {
                throw new Error("No se pudo obtener la información del usuario.");
            }

            const usuario = await respuesta.json();


            // 2. Comprobar que tengamos los roles disponibles.
            if (rolesDisponibles.length === 0) {
                await cargarRoles();
            }

            if (rolesDisponibles.length === 0) {
                throw new Error("No hay roles disponibles para seleccionar.");
            }


            // 3. Cargar los roles en el selector de edición.
            editarRolUsuario.replaceChildren();

            const opcionInicial = document.createElement("option");

            opcionInicial.value = "";
            opcionInicial.textContent = "Selecciona un rol";
            opcionInicial.disabled = true;

            editarRolUsuario.appendChild(opcionInicial);

            rolesDisponibles.forEach(rol => {

                const opcion = document.createElement("option");

                opcion.value = rol.idRol;
                opcion.textContent = rol.nombre;

                editarRolUsuario.appendChild(opcion);
            });


            // 4. Guardar el identificador del trabajador.
            usuarioEditandoId = usuario.idUsuario;


            // 5. Colocar los datos actuales en el formulario.
            editarNombreUsuario.value = usuario.nombre;
            editarApellidoUsuario.value = usuario.apellido;
            editarUsernameUsuario.value = usuario.usuario;

            editarRolUsuario.value = String(usuario.idRol);


            // 6. Abrir el modal.
            modalEditarUsuario.show();

        } catch (error) {

            console.error("Error al cargar el usuario:", error);

            mensajeEditarUsuario.textContent = error.message;

            mensajeEditarUsuario.className =
                "alert alert-danger mt-3";

            modalEditarUsuario.show();
        }
    }


    // ACTUALIZAR USUARIO
    async function actualizarUsuario(evento) {

        evento.preventDefault();

        // Comprobar que exista un usuario seleccionado.
        if (usuarioEditandoId === null) {
            return;
        }

        // Validar los campos del formulario.
        if (!formEditarUsuario.reportValidity()) {
            return;
        }

        // Preparar los datos que enviaremos al backend.
        const usuarioActualizado = {
            nombre: editarNombreUsuario.value.trim(),
            apellido: editarApellidoUsuario.value.trim(),
            usuario: editarUsernameUsuario.value.trim(),
            idRol: Number(editarRolUsuario.value)
        };

        const contenidoOriginal = btnActualizarUsuario.innerHTML;

        btnActualizarUsuario.disabled = true;

        btnActualizarUsuario.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2"
                aria-hidden="true"></span>
            Guardando...
        `;

        mensajeEditarUsuario.textContent = "";
        mensajeEditarUsuario.className = "mt-3";

        try {

            // Enviar la actualización al backend.
            const respuesta = await fetch(
                `${URL_USUARIOS}/${usuarioEditandoId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(usuarioActualizado)
                }
            );

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.mensaje ||
                    "No se pudo actualizar el usuario."
                );
            }

            // Cerrar el modal.
            modalEditarUsuario.hide();

            // Limpiar el identificador seleccionado.
            usuarioEditandoId = null;

            // Actualizar tabla e indicadores.
            await cargarUsuarios();

            // Mostrar confirmación.
            textoMensajeUsuarios.textContent =
                "Los datos del trabajador se actualizaron correctamente.";

            mensajeUsuarios.classList.remove("d-none", "alert-danger");
            mensajeUsuarios.classList.add("alert-success");

        } catch (error) {

            console.error("Error al actualizar usuario:", error);

            mensajeEditarUsuario.textContent = error.message;

            mensajeEditarUsuario.className =
                "alert alert-danger mt-3";

        } finally {

            btnActualizarUsuario.disabled = false;
            btnActualizarUsuario.innerHTML = contenidoOriginal;
        }
    }


    // CAMBIAR ESTADO DEL USUARIO
    async function cambiarEstadoUsuario(idUsuario, boton) {

        // Buscar el trabajador seleccionado.
        const usuario = todosLosUsuarios.find(
            usuario => Number(usuario.idUsuario) === Number(idUsuario)
        );

        if (!usuario) {
            return;
        }

        // Determinar el nuevo estado.
        const nuevoEstado = !usuario.activo;

        const accion = nuevoEstado ? "activar" : "desactivar";

        // Confirmar la operación.
        const confirmado = window.confirm(
            `¿Estás seguro de que deseas ${accion} a ${usuario.nombre} ${usuario.apellido}?`
        );

        if (!confirmado) {
            return;
        }

        const contenidoOriginal = boton.innerHTML;

        boton.disabled = true;

        boton.innerHTML = `
            <span class="spinner-border spinner-border-sm"
                aria-hidden="true"></span>
        `;

        try {

            //Enviar el cambio de estado al backend.
            const respuesta = await fetch(
                `${URL_USUARIOS}/${idUsuario}/estado`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        activo: nuevoEstado
                    })
                }
            );

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.mensaje ||
                    "No se pudo cambiar el estado del usuario."
                );
            }

            // Actualizar el listado y los indicadores.
            await cargarUsuarios();

            // Mostrar confirmación.
            textoMensajeUsuarios.textContent =
                `El trabajador fue ${nuevoEstado ? "activado" : "desactivado"} correctamente.`;

            mensajeUsuarios.classList.remove(
                "d-none",
                "alert-danger"
            );

            mensajeUsuarios.classList.add("alert-success");

        } catch (error) {

            console.error("Error al cambiar el estado:", error);

            textoMensajeUsuarios.textContent = error.message;

            mensajeUsuarios.classList.remove("d-none", "alert-success");

            mensajeUsuarios.classList.add("alert-danger");

        } finally {

            boton.disabled = false;
            boton.innerHTML = contenidoOriginal;
        }
    }


    // REGISTRAR NUEVO USUARIO
    async function registrarUsuario(evento) {

        evento.preventDefault();

        // Evitar solicitudes repetidas.
        if (!formUsuario.reportValidity()) {
            return;
        }

        // Preparar los datos del formulario.
        const nuevoUsuario = {
            nombre: nombreUsuario.value.trim(),
            apellido: apellidoUsuario.value.trim(),
            usuario: usernameUsuario.value.trim(),
            password: passwordUsuario.value,
            idRol: Number(rolUsuario.value)
        };

        const contenidoOriginal = btnGuardarUsuario.innerHTML;

        btnGuardarUsuario.disabled = true;

        btnGuardarUsuario.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2"
                aria-hidden="true"></span>
            Registrando...
        `;

        mensajeFormularioUsuario.textContent = "";
        mensajeFormularioUsuario.className = "mt-3";

        try {

            const respuesta = await fetch(URL_USUARIOS, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(nuevoUsuario)

            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.mensaje ||
                    "No se pudo registrar el usuario."
                );
            }

            // Limpiar el formulario.
            formUsuario.reset();

            // Cerrar el modal.
            modalNuevoUsuario.hide();

            // Actualizar el listado e indicadores.
            await cargarUsuarios();

            // Mostrar confirmación.
            textoMensajeUsuarios.textContent =
                "El trabajador fue registrado correctamente.";

            mensajeUsuarios.classList.remove("d-none", "alert-danger");
            mensajeUsuarios.classList.add("alert-success");

        } catch (error) {

            console.error("Error al registrar usuario:", error);

            mensajeFormularioUsuario.textContent = error.message;

            mensajeFormularioUsuario.className =
                "alert alert-danger mt-3";

        } finally {

            btnGuardarUsuario.disabled = false;
            btnGuardarUsuario.innerHTML = contenidoOriginal;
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

    // REGISTRAR USUARIO
    formUsuario.addEventListener(
        "submit",
        registrarUsuario
    );


    // EVENTO: EDITAR USUARIO
    tablaUsuarios.addEventListener("click", async (evento) => {

        // Identificar el botón seleccionado.
        const boton = evento.target.closest(
            'button[data-accion="editar"]'
        );

        if (!boton) {
            return;
        }

        // Obtener el ID del trabajador.
        const idUsuario = boton.dataset.usuarioId;

        // Abrir el modal con sus datos.
        await abrirModalEdicion(idUsuario);

    });


    // EVENTO: ACTUALIZAR USUARIO
    formEditarUsuario.addEventListener(
        "submit",
        actualizarUsuario
    );

    
    // EVENTO: CAMBIAR ESTADO DEL USUARIO
    tablaUsuarios.addEventListener("click", async (evento) => {

        // Identificar el botón seleccionado.
        const boton = evento.target.closest(
            'button[data-accion="cambiar-estado"]'
        );

        if (!boton) {
            return;
        }

        // Recuperar el ID del trabajador.
        const idUsuario = boton.dataset.usuarioId;

        // Ejecutar el cambio de estado.
        await cambiarEstadoUsuario(idUsuario, boton);

    });

    // CARGA INICIAL
    cargarUsuarios();
    cargarRoles();

});