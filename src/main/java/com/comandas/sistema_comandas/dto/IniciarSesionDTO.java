package com.comandas.sistema_comandas.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter 
@Setter 
@NoArgsConstructor 
public class IniciarSesionDTO {
    @NotBlank
    @Size (max = 50, message = "El nombre de usuario sólo puede tener un máximo de 50 caracteres")
    private String usuario;

    @NotBlank 
    private String password;
}
