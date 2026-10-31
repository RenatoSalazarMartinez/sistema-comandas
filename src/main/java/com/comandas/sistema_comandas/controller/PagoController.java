package com.comandas.sistema_comandas.controller;


import com.comandas.sistema_comandas.dto.PagoResponseDTO;
import com.comandas.sistema_comandas.dto.RegistrarPagoDTO;
import com.comandas.sistema_comandas.entity.Pago;
import com.comandas.sistema_comandas.service.PagoService;

import java.util.List;

import org.springframework.web.bind.annotation.*;


@RestController 
@RequestMapping("/api/pagos")
public class PagoController {
    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @GetMapping
    public List<PagoResponseDTO> obtenerTodosLosPagos() {
        return pagoService.obtenerTodosLosPagos();
    }

    
    @GetMapping("/cuenta/{idCuenta}")
    public List<PagoResponseDTO> obtenerPagosPorCuenta(
            @PathVariable Long idCuenta) {

        return pagoService.obtenerPagosPorCuenta(idCuenta);
    }

    @PostMapping
    public Pago registrarPago(@RequestBody RegistrarPagoDTO pagoDTO){
        return pagoService.registrarPago(pagoDTO);
    }
    
}
