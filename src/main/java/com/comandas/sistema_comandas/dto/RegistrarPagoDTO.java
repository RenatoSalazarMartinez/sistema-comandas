package com.comandas.sistema_comandas.dto;

import java.math.*;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class RegistrarPagoDTO {
    private Long idCuenta;
    private Long idMetodoPago;
    private BigDecimal monto;
}
