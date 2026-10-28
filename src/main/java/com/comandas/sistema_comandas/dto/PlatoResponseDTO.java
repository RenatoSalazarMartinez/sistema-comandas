package com.comandas.sistema_comandas.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class PlatoResponseDTO {

    private Long idPlato;
    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private String imagen;
    private Boolean disponible;
    private Boolean activo;
    private Long idCategoria;
    private String nombreCategoria;
}