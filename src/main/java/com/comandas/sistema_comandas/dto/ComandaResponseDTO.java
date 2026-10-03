package com.comandas.sistema_comandas.dto;

import java.time.OffsetDateTime;
import java.util.List;

import com.comandas.sistema_comandas.entity.EstadoComanda;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class ComandaResponseDTO {
    private Long idComanda;
    private Long idCuenta;
    private Long idMesa;
    private Integer numeroMesa;
    private Long idMesero;
    private String nombreMesero;
    private OffsetDateTime fechaHora;
    private EstadoComanda estado;
    private String observaciones;
    private List<DetalleComandaResponseDTO> detalles;
}
