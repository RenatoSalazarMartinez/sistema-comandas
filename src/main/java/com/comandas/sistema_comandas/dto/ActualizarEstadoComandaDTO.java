package com.comandas.sistema_comandas.dto;

import com.comandas.sistema_comandas.entity.EstadoComanda;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class ActualizarEstadoComandaDTO {
    private EstadoComanda estado;
}
