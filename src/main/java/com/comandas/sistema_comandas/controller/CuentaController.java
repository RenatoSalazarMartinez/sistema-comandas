package com.comandas.sistema_comandas.controller;


import com.comandas.sistema_comandas.dto.AbrirCuentaDTO;
import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.service.*;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;





@RestController 
@RequestMapping("/api/cuentas")
public class CuentaController {
    private final CuentaService cuentaService;

    public CuentaController(CuentaService cuentaService, ComandaService comandaService) {
        this.cuentaService = cuentaService;
    }

    @GetMapping
    public Optional<Cuenta> buscarCuentaporMesaYEstado(@RequestParam(name = "mesaId") Long mesaId, @RequestParam(name = "estado") EstadoCuenta estadoCuenta) {
        return cuentaService.buscarCuentaPorMesaYEstado(mesaId, estadoCuenta);
    }

    @GetMapping("/{idCuenta}/comandas")
    public List<Comanda> obtenerComandasDeCuenta(@PathVariable Long idCuenta) {
        return cuentaService.obtenerComandasDeCuenta(idCuenta);
    }
    
    @GetMapping("/{idCuenta}/total")
    public BigDecimal calcularTotalCuenta(@PathVariable Long idCuenta){
        return cuentaService.calcularTotalCuenta(idCuenta);
    }
    
    @GetMapping("/{idCuenta}/total-pagar")
    public BigDecimal calcularTotalPagar(@PathVariable Long idCuenta) {
        return cuentaService.calcularTotalPagar(idCuenta);
    }


    @PostMapping
    public ResponseEntity<Cuenta> abrirCuenta(@RequestBody AbrirCuentaDTO abrirCuentaDTO){
        Cuenta cuenta = cuentaService.abrirCuenta(abrirCuentaDTO.getIdMesa());
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(cuenta);
    }
    
}
