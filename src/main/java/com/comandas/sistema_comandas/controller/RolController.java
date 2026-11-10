package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.comandas.sistema_comandas.dto.RolResponseDTO;
import com.comandas.sistema_comandas.service.RolService;

@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping("/api/roles")
public class RolController {

    private final RolService rolService;

    public RolController(RolService rolService) {
        this.rolService = rolService;
    }

    // OBTENER TODOS LOS ROLES
    @GetMapping
    public List<RolResponseDTO> obtenerTodosLosRoles() {

        return rolService.obtenerTodosLosRoles();
    }
}