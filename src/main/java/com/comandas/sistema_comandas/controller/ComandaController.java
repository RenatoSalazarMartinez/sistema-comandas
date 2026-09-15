package com.comandas.sistema_comandas.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.comandas.sistema_comandas.entity.Comanda;
import com.comandas.sistema_comandas.entity.EstadoComanda;
import com.comandas.sistema_comandas.service.ComandaService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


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
    
}
