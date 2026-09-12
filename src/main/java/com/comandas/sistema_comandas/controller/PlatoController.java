package com.comandas.sistema_comandas.controller;

import java.util.List;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.comandas.sistema_comandas.entity.Plato;
import com.comandas.sistema_comandas.service.PlatoService;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping ("/api/platos")
public class PlatoController {
    
    private final PlatoService platoService;

    public PlatoController(PlatoService platoService) {
        this.platoService = platoService;
    }

    @GetMapping("/disponibles")
    public List<Plato> obtenerPlatosDisponibles() {
        return platoService.obtenerPlatosDisponibles();
    }
}
