package com.comandas.sistema_comandas.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.entity.Comanda;
import com.comandas.sistema_comandas.entity.Cuenta;
import com.comandas.sistema_comandas.entity.DetalleComanda;
import com.comandas.sistema_comandas.entity.EstadoCuenta;
import com.comandas.sistema_comandas.entity.EstadoMesa;
import com.comandas.sistema_comandas.entity.Mesa;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.ComandaRepository;
import com.comandas.sistema_comandas.repository.CuentaRepository;

@Service 
public class CuentaService {
    
    private final CuentaRepository cuentaRepository;
    private final MesaService mesaService;
    private final ComandaRepository comandaRepository;

    public CuentaService(CuentaRepository cuentaRepository, MesaService mesaService, ComandaRepository comandaRepository) {
        this.cuentaRepository = cuentaRepository;
        this.mesaService = mesaService;
        this.comandaRepository = comandaRepository;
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

    public List<Comanda> obtenerComandasDeCuenta(Long idCuenta) {

        Cuenta cuenta = cuentaRepository.findById(idCuenta)
            .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        return comandaRepository.findByCuenta(cuenta);
    }

    public BigDecimal calcularTotalCuenta(Long idCuenta) {

        Cuenta cuenta = cuentaRepository.findById(idCuenta)
            .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));
        List<Comanda> comandas = comandaRepository.findByCuenta(cuenta);
        BigDecimal total = BigDecimal.ZERO;

        for (Comanda comanda : comandas) {
            for (DetalleComanda detalle : comanda.getDetalles()) {
                total = total.add(detalle.getPrecioUnitario().multiply(BigDecimal.valueOf(detalle.getCantidad())));
            }
        }
        return total;
    }

    public BigDecimal calcularTotalPagar(Long idCuenta) {

        Cuenta cuenta = cuentaRepository.findById(idCuenta)
            .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        BigDecimal totalConsumos = calcularTotalCuenta(idCuenta);
        BigDecimal descuento = cuenta.getDescuento();

        return totalConsumos.subtract(descuento);
    }
}
