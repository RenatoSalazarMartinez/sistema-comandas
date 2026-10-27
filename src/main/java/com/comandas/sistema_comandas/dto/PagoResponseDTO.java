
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
public class PagoResponseDTO {

    private Long idPago;
    private Long idCuenta;
    private String estadoCuenta;
    private String metodoPago;
    private BigDecimal monto;
    private OffsetDateTime fechaHora;
}
