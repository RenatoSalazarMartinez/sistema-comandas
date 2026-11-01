package com.comandas.sistema_comandas.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RolResponseDTO {

    private Long idRol;
    private String nombre;
    private String descripcion;
}