package com.comandas.sistema_comandas.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.dto.ComandaMapper;
import com.comandas.sistema_comandas.dto.ComandaResponseDTO;
import com.comandas.sistema_comandas.dto.CuentaResponseDTO;
import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.errors.*;
import com.comandas.sistema_comandas.repository.*;

@Service
public class CuentaService {

    private final CuentaRepository cuentaRepository;
    private final MesaService mesaService;
    private final ComandaRepository comandaRepository;
    private final PagoRepository pagoRepository;
    private final ComandaMapper comandaMapper;

    public CuentaService(CuentaRepository cuentaRepository, MesaService mesaService,
            ComandaRepository comandaRepository, PagoRepository pagoRepository, ComandaMapper comandaMapper) {
        this.cuentaRepository = cuentaRepository;
        this.mesaService = mesaService;
        this.comandaRepository = comandaRepository;
        this.pagoRepository = pagoRepository;
        this.comandaMapper = comandaMapper;
    }

    // =========================================
    // CONSULTAR TODAS LAS CUENTAS
    // =========================================

    @Transactional
    public List<CuentaResponseDTO> obtenerTodasLasCuentas() {

        return cuentaRepository.findAllByOrderByFechaAperturaDesc()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    // =========================================
    // CONSULTAR CUENTAS POR ESTADO
    // =========================================

    @Transactional
    public List<CuentaResponseDTO> obtenerCuentasPorEstado(
            EstadoCuenta estado) {

        return cuentaRepository.findAllByEstadoOrderByFechaAperturaDesc(estado)
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    public Optional<Cuenta> buscarCuentaPorMesaYEstado(Long mesaId, EstadoCuenta estado) {
        return cuentaRepository.findByMesa_IdMesaAndEstado(mesaId, estado);
    }

    @Transactional
    public Cuenta abrirCuenta(Long idMesa) {
        Mesa mesa = mesaService.obtenerMesaPorId(idMesa)
                .orElseThrow(() -> new RecursoNoEncontradoException("La mesa no existe"));

        if (mesa.getEstado() != EstadoMesa.LIBRE) {
            throw new ReglaNegocioException("La mesa se encuentra ocupada");
        }

        Optional<Cuenta> cuentaAbierta = cuentaRepository.findByMesa_IdMesaAndEstado(idMesa, EstadoCuenta.ABIERTA);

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

    public List<ComandaResponseDTO> obtenerComandasDeCuenta(Long idCuenta) {

        Cuenta cuenta = cuentaRepository.findById(idCuenta)
                .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        List<Comanda> comandas = comandaRepository.findByCuenta(cuenta);

        return comandas.stream().map(comandaMapper::convertirAResponse).toList();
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

    public Cuenta cerrarCuenta(Long idCuenta) {
        Cuenta cuenta = cuentaRepository.findById(idCuenta)
                .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        if (cuenta.getEstado() != EstadoCuenta.ABIERTA) {
            throw new ReglaNegocioException("La cuenta no se encuentra abierta");
        }

        BigDecimal totalPagar = calcularTotalPagar(idCuenta);
        BigDecimal totalPagado = calcularTotalPagado(cuenta);
        BigDecimal saldoPendiente = totalPagar.subtract(totalPagado);

        if (saldoPendiente.compareTo(BigDecimal.ZERO) > 0) {
            throw new ReglaNegocioException("La cuenta aún tiene saldo pendiente");
        }

        Mesa mesa = cuenta.getMesa();

        if (mesa.getEstado() != EstadoMesa.SERVIDA) {
            throw new ReglaNegocioException(
                    "La mesa debe estar SERVIDA antes de cerrar la cuenta");
        }

        cuenta.setFechaCierre(OffsetDateTime.now());
        cuenta.setEstado(EstadoCuenta.CERRADA);

        Cuenta cuentaCerrada = cuentaRepository.save(cuenta);

        mesaService.cambiarEstadoMesa(
                mesa.getIdMesa(),
                EstadoMesa.LIBRE);

        return cuentaCerrada;
    }

    private BigDecimal calcularTotalPagado(Cuenta cuenta) {
        List<Pago> pagos = pagoRepository.findByCuenta(cuenta);

        BigDecimal totalPagado = BigDecimal.ZERO;

        for (Pago pago : pagos) {
            totalPagado = totalPagado.add(pago.getMonto());
        }

        return totalPagado;
    }

    // =========================================
    // CONVERTIR CUENTA A RESPONSE DTO
    // =========================================

    private CuentaResponseDTO convertirAResponse(Cuenta cuenta) {

        // Calcular los importes de la cuenta.
        BigDecimal totalConsumos = calcularTotalCuenta(cuenta.getIdCuenta());

        BigDecimal totalPagar = totalConsumos.subtract(cuenta.getDescuento());

        BigDecimal totalPagado = calcularTotalPagado(cuenta);

        BigDecimal saldoPendiente = totalPagar.subtract(totalPagado);

        // Construir el DTO de respuesta.
        return new CuentaResponseDTO(
                cuenta.getIdCuenta(),
                cuenta.getMesa().getNumero(),
                cuenta.getFechaApertura(),
                cuenta.getFechaCierre(),
                cuenta.getDescuento(),
                cuenta.getEstado().name(),
                totalConsumos,
                totalPagar,
                totalPagado,
                saldoPendiente);
    }
}
