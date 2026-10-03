package com.comandas.sistema_comandas.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.*;

@Service 
public class CuentaService {
    
    private final CuentaRepository cuentaRepository;
    private final MesaService mesaService;

    public CuentaService(CuentaRepository cuentaRepository, MesaService mesaService) {
        this.cuentaRepository = cuentaRepository;
        this.mesaService = mesaService;
    }

    public Optional<Cuenta> buscarCuentaPorMesaYEstado(Long mesaId, EstadoCuenta estado ){
        return cuentaRepository.findByMesa_IdMesa(mesaId, estado);
    }

    @Transactional 
    public Cuenta abrirCuenta(Long idMesa){
        Mesa mesa = mesaService.obtenerMesaPorId(idMesa)
            .orElseThrow(() -> new RecursoNoEncontradoException("La mesa no existe"));
        
        if (mesa.getEstado() != EstadoMesa.LIBRE) {
            throw new ReglaNegocioException("La mesa se encuentra ocupada");
        }

        Optional<Cuenta> cuentaAbierta = cuentaRepository.findByMesa_IdMesa(idMesa, EstadoCuenta.ABIERTA);
        
        if (cuentaAbierta.isPresent()) {
            throw new ReglaNegocioException("La mesa ya tiene una cuenta abierta");
        }

        Cuenta cuenta = new Cuenta();
        cuenta.setMesa(mesa);
        cuenta.setFechaApertura(OffsetDateTime.now());
        cuenta.setDescuento(BigDecimal.ZERO);
        cuenta.setEstado(EstadoCuenta.ABIERTA);

        Cuenta cuentaGuardada = cuentaRepository.save(cuenta);
        mesaService.cambiarEstadoMesa(idMesa, EstadoMesa.OCUPADA);

        return cuentaGuardada;
    }
}
