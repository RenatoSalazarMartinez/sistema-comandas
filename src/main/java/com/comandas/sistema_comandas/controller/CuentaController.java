package com.comandas.sistema_comandas.controller;


import com.comandas.sistema_comandas.dto.AbrirCuentaDTO;
import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.service.CuentaService;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;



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

    @PostMapping
    public ResponseEntity<Cuenta> abrirCuenta(@RequestBody AbrirCuentaDTO abrirCuentaDTO){
        Cuenta cuenta = cuentaService.abrirCuenta(abrirCuentaDTO.getIdMesa());
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(cuenta);
    }
    
}
