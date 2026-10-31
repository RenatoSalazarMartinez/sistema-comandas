package com.comandas.sistema_comandas.controller;

import com.comandas.sistema_comandas.dto.AbrirCuentaDTO;
import com.comandas.sistema_comandas.dto.ComandaResponseDTO;
import com.comandas.sistema_comandas.dto.CuentaResponseDTO;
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
    private final PagoService pagoService;
    private final CuentaService cuentaService;

    public CuentaController(CuentaService cuentaService, PagoService pagoService) {
        this.cuentaService = cuentaService;
        this.pagoService = pagoService;
    }

    
    @GetMapping("/listado")
    public List<CuentaResponseDTO> obtenerCuentas(
            @RequestParam(name = "estado", required = false) EstadoCuenta estado) {

        if (estado == null) {
            return cuentaService.obtenerTodasLasCuentas();
        }

        return cuentaService.obtenerCuentasPorEstado(estado);
    }

    @GetMapping
    public Optional<Cuenta> buscarCuentaporMesaYEstado(@RequestParam(name = "mesaId") Long mesaId,
            @RequestParam(name = "estado") EstadoCuenta estadoCuenta) {
        return cuentaService.buscarCuentaPorMesaYEstado(mesaId, estadoCuenta);
    }

    @GetMapping("/{idCuenta}/comandas")
    public List<ComandaResponseDTO> obtenerComandasDeCuenta(@PathVariable Long idCuenta) {
        return cuentaService.obtenerComandasDeCuenta(idCuenta);
    }

    @GetMapping("/{idCuenta}/total")
    public BigDecimal calcularTotalCuenta(@PathVariable Long idCuenta) {
        return cuentaService.calcularTotalCuenta(idCuenta);
    }

    @GetMapping("/{idCuenta}/total-pagar")
    public BigDecimal calcularTotalPagar(@PathVariable Long idCuenta) {
        return cuentaService.calcularTotalPagar(idCuenta);
    }

    @GetMapping("/{idCuenta}/total-pagado")
    public BigDecimal calcularTotalPagado(@PathVariable Long idCuenta) {
        return pagoService.calcularTotalPagado(idCuenta);
    }

    @GetMapping("/{idCuenta}/saldo-pendiente")
    public BigDecimal calcularSaldoPendiente(@PathVariable Long idCuenta) {
        return pagoService.calcularSaldoPendiente(idCuenta);
    }

    @PostMapping
    public ResponseEntity<Cuenta> abrirCuenta(@RequestBody AbrirCuentaDTO abrirCuentaDTO) {
        Cuenta cuenta = cuentaService.abrirCuenta(abrirCuentaDTO.getIdMesa());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(cuenta);
    }

    @PatchMapping("/{idCuenta}/cerrar")
    public Cuenta cerrarCuenta(@PathVariable Long idCuenta) {
        return cuentaService.cerrarCuenta(idCuenta);
    }
}
