package com.comandas.sistema_comandas.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.dto.PagoResponseDTO;
import com.comandas.sistema_comandas.dto.RegistrarPagoDTO;
import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.*;

@Service
public class PagoService {
    private final PagoRepository pagoRepository;
    private final CuentaRepository cuentaRepository;
    private final MetodoPagoRepository metodoPagoRepository;
    private final CuentaService cuentaService;

    public PagoService(PagoRepository pagoRepository, CuentaRepository cuentaRepository,
            MetodoPagoRepository metodoPagoRepository, CuentaService cuentaService) {
        this.pagoRepository = pagoRepository;
        this.cuentaRepository = cuentaRepository;
        this.metodoPagoRepository = metodoPagoRepository;
        this.cuentaService = cuentaService;
    }

    public List<Pago> obtenerPagosPorCuenta(Cuenta cuenta) {
        return pagoRepository.findByCuenta(cuenta);
    }

    // =========================================
    // CONSULTAR PAGOS DE UNA CUENTA
    // =========================================

    public List<PagoResponseDTO> obtenerPagosPorCuenta(Long idCuenta) {

        Cuenta cuenta = cuentaRepository.findById(idCuenta)
                .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        return pagoRepository.findByCuenta(cuenta)
                .stream()
                .sorted(
                        Comparator.comparing(Pago::getFechaHora).reversed())
                .map(pago -> new PagoResponseDTO(
                        pago.getIdPago(),
                        pago.getCuenta().getIdCuenta(),
                        pago.getCuenta().getEstado().name(),
                        pago.getMetodoPago().getNombre(),
                        pago.getMonto(),
                        pago.getFechaHora()))
                .toList();
    }

    public List<PagoResponseDTO> obtenerTodosLosPagos() {

        return pagoRepository.findAllByOrderByFechaHoraDesc()
                .stream()
                .map(pago -> new PagoResponseDTO(
                        pago.getIdPago(),
                        pago.getCuenta().getIdCuenta(),
                        pago.getCuenta().getEstado().name(),
                        pago.getMetodoPago().getNombre(),
                        pago.getMonto(),
                        pago.getFechaHora()))
                .toList();
    }

    public Pago registrarPago(RegistrarPagoDTO pagoDTO) {
        Cuenta cuenta = cuentaRepository.findById(pagoDTO.getIdCuenta())
                .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        if (cuenta.getEstado() != EstadoCuenta.ABIERTA) {
            throw new ReglaNegocioException("La cuenta no está abierta");
        }

        MetodoPago metodoPago = metodoPagoRepository.findById(pagoDTO.getIdMetodoPago())
                .orElseThrow(() -> new RecursoNoEncontradoException("El método de pago no existe"));

        if (!metodoPago.getActivo()) {
            throw new ReglaNegocioException("El método de pago no se encuentra activo");
        }

        if (pagoDTO.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ReglaNegocioException("El monto del pago debe ser mayor a cero");
        }

        if (pagoDTO.getMonto().compareTo(calcularSaldoPendiente(cuenta.getIdCuenta())) > 0) {
            throw new ReglaNegocioException(
                    "El monto de un nuevo pago no puede ser mayor que el saldo pendiente de la cuenta");
        }

        Pago pago = new Pago();
        pago.setCuenta(cuenta);
        pago.setMetodoPago(metodoPago);
        pago.setMonto(pagoDTO.getMonto());
        pago.setFechaHora(OffsetDateTime.now());

        return pagoRepository.save(pago);
    }

    public BigDecimal calcularTotalPagado(Long idCuenta) {
        Cuenta cuenta = cuentaRepository.findById(idCuenta)
                .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));
        List<Pago> pagos = pagoRepository.findByCuenta(cuenta);
        BigDecimal total = BigDecimal.ZERO;

        for (Pago pago : pagos) {
            total = total.add(pago.getMonto());
        }

        return total;
    }

    public BigDecimal calcularSaldoPendiente(Long idCuenta) {
        BigDecimal totalPagar = cuentaService.calcularTotalPagar(idCuenta);
        BigDecimal totalPagado = calcularTotalPagado(idCuenta);

        return totalPagar.subtract(totalPagado);
    }

}
