package com.comandas.sistema_comandas.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.dto.RolResponseDTO;
import com.comandas.sistema_comandas.entity.Rol;
import com.comandas.sistema_comandas.repository.RolRepository;

@Service
public class RolService {

    private final RolRepository rolRepository;

    public RolService(RolRepository rolRepository) {
        this.rolRepository = rolRepository;
    }

    // OBTENER TODOS LOS ROLES
    @Transactional(readOnly = true)
    public List<RolResponseDTO> obtenerTodosLosRoles() {

        return rolRepository.findAll()
            .stream()
            .map(this::convertirAResponse)
            .toList();
    }



    // CONVERTIR ROL A RESPONSE DTO
    private RolResponseDTO convertirAResponse(Rol rol) {

        return new RolResponseDTO(
            rol.getIdRol(),
            rol.getNombre(),
            rol.getDescripcion()
        );
    }
}