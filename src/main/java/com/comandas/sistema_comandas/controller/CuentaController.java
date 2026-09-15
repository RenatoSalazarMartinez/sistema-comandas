package com.comandas.sistema_comandas.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.comandas.sistema_comandas.entity.Cuenta;
import com.comandas.sistema_comandas.entity.EstadoCuenta;
import com.comandas.sistema_comandas.service.CuentaService;

import java.util.Optional;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController 
@RequestMapping("/api/cuentas")
public class CuentaController {
    private final CuentaService cuentaService;

    public CuentaController(CuentaService cuentaService) {
        this.cuentaService = cuentaService;
    }

    @GetMapping
    public Optional<Cuenta> buscarCuentaporMesaYEstado(@RequestParam(name = "mesaId") Long mesaId, @RequestParam(name = "estado") EstadoCuenta estadoCuenta) {
        return cuentaService.buscarCuentaPorMesaYEstado(mesaId, estadoCuenta);
    }
}
