package com.comandas.sistema_comandas.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.comandas.sistema_comandas.dto.AuthResponseDTO;
import com.comandas.sistema_comandas.dto.IniciarSesionDTO;
import com.comandas.sistema_comandas.security.JwtService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final long jwtExpirationSeconds;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            @Value("${jwt.expiration}") long jwtExpirationSeconds) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.jwtExpirationSeconds = jwtExpirationSeconds;
    }

    // INICIAR SESION
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> iniciarSesion(@Valid @RequestBody IniciarSesionDTO inicioSesionDTO) {

        // Preparar las credenciales para autenticarlas.
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(
                        inicioSesionDTO.getUsuario().trim(),
                        inicioSesionDTO.getPassword()));

        // Generar el token JWT del usuario autenticado.
        String token = jwtService.generarToken(authentication);

        // Construir la respuesta de autenticación.
        AuthResponseDTO respuesta = new AuthResponseDTO(
                token,
                "Bearer",
                jwtExpirationSeconds);

        return ResponseEntity.ok(respuesta);
    }

}
