package com.comandas.sistema_comandas.controller;


import com.comandas.sistema_comandas.dto.RegistrarPagoDTO;
import com.comandas.sistema_comandas.entity.Pago;
import com.comandas.sistema_comandas.service.PagoService;
import org.springframework.web.bind.annotation.*;


@RestController 
@RequestMapping("/api/pagos")
public class PagoController {
    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @PostMapping
    public Pago registrarPago(@RequestBody RegistrarPagoDTO pagoDTO){
        return pagoService.registrarPago(pagoDTO);
    }
    
}
