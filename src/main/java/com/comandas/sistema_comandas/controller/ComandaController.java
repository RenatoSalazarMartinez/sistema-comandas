package com.comandas.sistema_comandas.controller;

import com.comandas.sistema_comandas.dto.*;
import com.comandas.sistema_comandas.entity.EstadoComanda;
import com.comandas.sistema_comandas.service.ComandaService;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;



@RestController 
@RequestMapping ("/api/comandas")
public class ComandaController {
    private final ComandaService comandaService;

    public ComandaController(ComandaService comandaService) {
        this.comandaService = comandaService;
    }

    
    @GetMapping
    public List<ComandaResponseDTO> obtenerComandas(
            @RequestParam(name = "estado", required = false) EstadoComanda estado) {

        if (estado == null) {
            return comandaService.obtenerTodasLasComandas();
        }

        return comandaService.obtenerComandasPorEstado(estado);
    }


    @GetMapping("/{id}")
    public ResponseEntity<ComandaResponseDTO> obtenerComandaPorId(@PathVariable Long id){
        Optional<ComandaResponseDTO> resultado = comandaService.obtenerComandaPorId(id);

        if (resultado.isPresent()) {
            return ResponseEntity.ok(resultado.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping
    public ResponseEntity<ComandaResponseDTO> registrarComanda(@RequestBody RegistrarComandaDTO comandaDTO) {
        ComandaResponseDTO respuesta = comandaService.registrarComanda(comandaDTO);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(respuesta);   
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<ComandaResponseDTO> actualizarEstadoComanda(@PathVariable Long id, 
        @RequestBody ActualizarEstadoComandaDTO estadoDTO){
            ComandaResponseDTO respuesta = comandaService.actualizarEstado(id, estadoDTO);
            return ResponseEntity.ok(respuesta);
    }
}
