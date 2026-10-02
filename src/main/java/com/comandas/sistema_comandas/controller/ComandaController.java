package com.comandas.sistema_comandas.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.comandas.sistema_comandas.dto.ComandaResponseDTO;
import com.comandas.sistema_comandas.dto.RegistrarComandaDTO;
import com.comandas.sistema_comandas.entity.Comanda;
import com.comandas.sistema_comandas.entity.EstadoComanda;
import com.comandas.sistema_comandas.service.ComandaService;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;



@RestController 
@RequestMapping ("/api/comandas")
public class ComandaController {
    private final ComandaService comandaService;

    public ComandaController(ComandaService comandaService) {
        this.comandaService = comandaService;
    }

    @GetMapping
    public List<Comanda> obtenerComandasPorEstado(@RequestParam (name = "estado")EstadoComanda estado) {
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
}
