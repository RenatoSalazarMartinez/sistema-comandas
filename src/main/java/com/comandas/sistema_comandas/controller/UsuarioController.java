package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.dto.ActualizarEstadoUsuarioDTO;
import com.comandas.sistema_comandas.dto.ActualizarUsuarioDTO;
import com.comandas.sistema_comandas.dto.RegistrarUsuarioDTO;
import com.comandas.sistema_comandas.dto.UsuarioResponseDTO;
import com.comandas.sistema_comandas.service.UsuarioService;

import jakarta.validation.Valid;

@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // OBTENER TODOS LOS USUARIOS
    @GetMapping
    public List<UsuarioResponseDTO> obtenerTodosLosUsuarios() {
        return usuarioService.obtenerTodosLosUsuarios();
    }

    // OBTENER USUARIO POR ID
    @GetMapping("/{idUsuario}")
    public UsuarioResponseDTO obtenerUsuarioPorId(@PathVariable Long idUsuario) {
        return usuarioService.obtenerUsuarioPorId(idUsuario);
    }

    // REGISTRAR NUEVO USUARIO
    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> registrarUsuario(
            @Valid @RequestBody RegistrarUsuarioDTO usuarioDTO) {

        UsuarioResponseDTO usuarioRegistrado = usuarioService.registrarUsuario(usuarioDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(usuarioRegistrado);
    }


    // ACTUALIZAR USUARIO
    @PutMapping("/{idUsuario}")
    public ResponseEntity<UsuarioResponseDTO> actualizarUsuario(
            @PathVariable Long idUsuario,
            @Valid @RequestBody ActualizarUsuarioDTO usuarioDTO) {

        UsuarioResponseDTO usuarioActualizado = usuarioService.actualizarUsuario(idUsuario, usuarioDTO);

        return ResponseEntity.ok(usuarioActualizado);
    }

    
    // CAMBIAR ESTADO DEL USUARIO
    @PatchMapping("/{idUsuario}/estado")
    public ResponseEntity<UsuarioResponseDTO> cambiarEstadoUsuario(
            @PathVariable Long idUsuario,
            @Valid @RequestBody ActualizarEstadoUsuarioDTO estadoDTO) {

        UsuarioResponseDTO usuarioActualizado = usuarioService.cambiarEstadoUsuario(idUsuario, estadoDTO);

        return ResponseEntity.ok(usuarioActualizado);
    }
}