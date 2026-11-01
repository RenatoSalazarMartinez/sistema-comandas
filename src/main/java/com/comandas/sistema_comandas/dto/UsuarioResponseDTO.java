package com.comandas.sistema_comandas.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponseDTO {

    private Long idUsuario;

    private String nombre;
    private String apellido;
    private String usuario;

    private Boolean activo;

    private Long idRol;
    private String nombreRol;
    private String descripcionRol;
}