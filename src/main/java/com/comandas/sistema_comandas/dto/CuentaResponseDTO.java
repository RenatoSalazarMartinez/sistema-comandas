package com.comandas.sistema_comandas.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CuentaResponseDTO {

    private Long idCuenta;
    private Integer numeroMesa;

    private OffsetDateTime fechaApertura;
    private OffsetDateTime fechaCierre;

    private BigDecimal descuento;

    private String estado;

    private BigDecimal totalConsumos;
    private BigDecimal totalPagar;
    private BigDecimal totalPagado;
    private BigDecimal saldoPendiente;
}