package com.comandas.sistema_comandas.dto;

import java.util.List;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class RegistrarComandaDTO {
    private Long idCuenta;
    private Long idMesero;
    private String observaciones;
    private List<DetalleComandaDTO> detalles;
}
