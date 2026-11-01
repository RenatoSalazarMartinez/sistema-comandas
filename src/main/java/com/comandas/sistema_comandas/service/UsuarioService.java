package com.comandas.sistema_comandas.service;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.dto.ActualizarEstadoUsuarioDTO;
import com.comandas.sistema_comandas.dto.ActualizarUsuarioDTO;
import com.comandas.sistema_comandas.dto.RegistrarUsuarioDTO;
import com.comandas.sistema_comandas.dto.UsuarioResponseDTO;
import com.comandas.sistema_comandas.entity.Rol;
import com.comandas.sistema_comandas.entity.Usuario;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.RolRepository;
import com.comandas.sistema_comandas.repository.UsuarioRepository;

import jakarta.transaction.Transactional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, RolRepository rolRepository,
            PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // REGISTRAR NUEVO USUARIO
    @Transactional
    public UsuarioResponseDTO registrarUsuario(RegistrarUsuarioDTO usuarioDTO) {

        // Comprobar que el nombre de usuario no esté registrado.
        String nombreUsuario = usuarioDTO.getUsuario().trim();

        if (usuarioRepository.findByUsuario(nombreUsuario).isPresent()) {
            throw new ReglaNegocioException(
                    "El nombre de usuario ya está registrado");
        }

        // Comprobar el límite de BCrypt.
        String password = usuarioDTO.getPassword();

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ReglaNegocioException(
                    "La contraseña supera el límite de 72 bytes permitido por BCrypt");
        }

        // Buscar el rol seleccionado.
        Rol rol = rolRepository.findById(usuarioDTO.getIdRol())
                .orElseThrow(() -> new RecursoNoEncontradoException("El rol seleccionado no existe"));

        // Crear el nuevo usuario.
        Usuario usuario = new Usuario();

        usuario.setNombre(usuarioDTO.getNombre().trim());
        usuario.setApellido(usuarioDTO.getApellido().trim());
        usuario.setUsuario(nombreUsuario);

        // Generar el hash de la contraseña mediante BCrypt.
        usuario.setPassword(passwordEncoder.encode(password));

        // Establecer el estado y el rol.
        usuario.setActivo(true);
        usuario.setRol(rol);

        // Guardar el usuario en la base de datos.
        Usuario usuarioGuardado = usuarioRepository.save(usuario);

        // Devolver la información sin la contraseña.
        return convertirAResponse(usuarioGuardado);
    }

    // ACTUALIZAR USUARIO
    @Transactional
    public UsuarioResponseDTO actualizarUsuario(Long idUsuario, ActualizarUsuarioDTO usuarioDTO) {

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RecursoNoEncontradoException("El usuario no existe"));

        String nombreUsuario = usuarioDTO.getUsuario().trim();

        Optional<Usuario> usuarioExistente = usuarioRepository.findByUsuario(nombreUsuario);

        if (usuarioExistente.isPresent()
                && !usuarioExistente.get().getIdUsuario().equals(idUsuario)) {

            throw new ReglaNegocioException(
                    "El nombre de usuario ya está registrado");
        }


        Rol rol = rolRepository.findById(usuarioDTO.getIdRol())
                .orElseThrow(() -> new RecursoNoEncontradoException("El rol seleccionado no existe"));


        usuario.setNombre(usuarioDTO.getNombre().trim());
        usuario.setApellido(usuarioDTO.getApellido().trim());
        usuario.setUsuario(nombreUsuario);

        usuario.setRol(rol);

        Usuario usuarioActualizado = usuarioRepository.save(usuario);

        // Devolver la respuesta sin contraseña.
        return convertirAResponse(usuarioActualizado);
    }


    // CAMBIAR ESTADO DEL USUARIO
    @Transactional
    public UsuarioResponseDTO cambiarEstadoUsuario(Long idUsuario, ActualizarEstadoUsuarioDTO estadoDTO) {

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RecursoNoEncontradoException("El usuario no existe"));

        usuario.setActivo(estadoDTO.getActivo());

        Usuario usuarioActualizado = usuarioRepository.save(usuario);
        return convertirAResponse(usuarioActualizado);
    }


    public Optional<Usuario> buscarUsuarioPorNombre(String usuario) {
        return usuarioRepository.findByUsuario(usuario);
    }

    // OBTENER TODOS LOS USUARIOS
    @Transactional
    public List<UsuarioResponseDTO> obtenerTodosLosUsuarios() {

        return usuarioRepository.findAll()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    // OBTENER USUARIO POR ID
    @Transactional
    public UsuarioResponseDTO obtenerUsuarioPorId(Long idUsuario) {

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RecursoNoEncontradoException("El usuario no existe"));

        return convertirAResponse(usuario);
    }

    // CONVERTIR USUARIO A RESPONSE DTO
    private UsuarioResponseDTO convertirAResponse(Usuario usuario) {

        Rol rol = usuario.getRol();

        return new UsuarioResponseDTO(
                usuario.getIdUsuario(),
                usuario.getNombre(),
                usuario.getApellido(),
                usuario.getUsuario(),
                usuario.getActivo(),
                rol.getIdRol(),
                rol.getNombre(),
                rol.getDescripcion());
    }
}
