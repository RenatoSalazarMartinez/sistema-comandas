package com.comandas.sistema_comandas.dto;

import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class DetalleComandaDTO {
    private Long idPlato;
    private Integer cantidad;
    private String observacion;
}
