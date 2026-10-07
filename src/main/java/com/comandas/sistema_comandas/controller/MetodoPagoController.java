package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.entity.MetodoPago;
import com.comandas.sistema_comandas.service.MetodoPagoService;

@RestController 
@RequestMapping("/api/metodos-pago")
public class MetodoPagoController {
    private final MetodoPagoService metodoPagoService;

    public MetodoPagoController(MetodoPagoService metodoPagoService) {
        this.metodoPagoService = metodoPagoService;
    }
    
    @GetMapping
    public List<MetodoPago> obtenerMetodosPago(){
        return metodoPagoService.obtenerMetodosPagoActivo();
    }
}
