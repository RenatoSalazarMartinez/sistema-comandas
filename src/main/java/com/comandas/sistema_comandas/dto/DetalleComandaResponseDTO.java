package com.comandas.sistema_comandas.dto;

import java.math.BigDecimal;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class DetalleComandaResponseDTO {
    private Long idDetalleComanda;
    private Long idPlato;
    private String nombrePlato;
    private Integer cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal subtotal;
    private String observacion;
}
