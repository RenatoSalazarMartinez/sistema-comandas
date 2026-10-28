
package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.dto.PlatoRequestDTO;
import com.comandas.sistema_comandas.dto.PlatoResponseDTO;
import com.comandas.sistema_comandas.service.PlatoService;

@RestController
@RequestMapping("/api/platos")
public class PlatoController {

    private final PlatoService platoService;

    public PlatoController(PlatoService platoService) {
        this.platoService = platoService;
    }

    // Consultar los platos disponibles para nuevas comandas.
    @GetMapping("/disponibles")
    public List<PlatoResponseDTO> obtenerPlatosDisponibles() {
        return platoService.obtenerPlatosDisponibles();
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

}
