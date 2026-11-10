
package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.dto.ActualizarDisponibilidadPlatoDTO;
import com.comandas.sistema_comandas.dto.PlatoRequestDTO;
import com.comandas.sistema_comandas.dto.PlatoResponseDTO;
import com.comandas.sistema_comandas.service.PlatoService;

import jakarta.validation.Valid;

@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping("/api/platos")
public class PlatoController {

    private final PlatoService platoService;

    public PlatoController(PlatoService platoService) {
        this.platoService = platoService;
    }

    // Consultar los platos disponibles para nuevas comandas.
    @PreAuthorize("hasAnyRole('ADMIN', 'MESERO', 'COCINERO')")
    @GetMapping("/disponibles")
    public List<PlatoResponseDTO> obtenerPlatosDisponibles() {
        return platoService.obtenerPlatosDisponibles();
    }

    // Consultar platos activos, incluyendo los que están agotados.
    @PreAuthorize("hasAnyRole('ADMIN', 'COCINERO')")
    @GetMapping("/activos")
    public List<PlatoResponseDTO> obtenerPlatosActivos() {
        return platoService.obtenerPlatosActivos();
    }

    // Consultar todos los platos para su administración.
    @GetMapping
    public List<PlatoResponseDTO> obtenerTodosLosPlatos() {
        return platoService.obtenerTodosLosPlatos();
    }

    // Registrar un nuevo plato.
    @PostMapping
    public ResponseEntity<PlatoResponseDTO> registrarPlato(
            @RequestBody PlatoRequestDTO platoDTO) {

        PlatoResponseDTO plato = platoService.registrarPlato(platoDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(plato);
    }

    // Editar un plato existente.
    @PutMapping("/{idPlato}")
    public ResponseEntity<PlatoResponseDTO> actualizarPlato(
            @PathVariable Long idPlato,
            @RequestBody PlatoRequestDTO platoDTO) {

        PlatoResponseDTO plato = platoService.actualizarPlato(idPlato, platoDTO);

        return ResponseEntity.ok(plato);
    }

    
    // Desactivar un plato sin eliminarlo de la base de datos.
    @PatchMapping("/{idPlato}/desactivar")
    public ResponseEntity<PlatoResponseDTO> desactivarPlato(
            @PathVariable Long idPlato) {

        PlatoResponseDTO plato =
            platoService.desactivarPlato(idPlato);

        return ResponseEntity.ok(plato);
    }

    // Reactivar un plato existente.
    @PatchMapping("/{idPlato}/activar")
    public ResponseEntity<PlatoResponseDTO> activarPlato(
            @PathVariable Long idPlato) {

        PlatoResponseDTO plato =
            platoService.activarPlato(idPlato);

        return ResponseEntity.ok(plato);
    }

    // ACTUALIZAR DISPONIBILIDAD DE UN PLATO
    @PreAuthorize("hasAnyRole('ADMIN', 'COCINERO')")
    @PatchMapping("/{idPlato}/disponibilidad")
    public ResponseEntity<PlatoResponseDTO> actualizarDisponibilidad(
            @PathVariable Long idPlato,
            @Valid @RequestBody ActualizarDisponibilidadPlatoDTO disponibilidadDTO) {

        PlatoResponseDTO platoActualizado = platoService.actualizarDisponibilidad(
                idPlato,
                disponibilidadDTO.getDisponible()
        );

        return ResponseEntity.ok(platoActualizado);
    }

}
