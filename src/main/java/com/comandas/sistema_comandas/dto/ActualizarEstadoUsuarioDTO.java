package com.comandas.sistema_comandas.dto;

import jakarta.validation.constraints.NotNull;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ActualizarEstadoUsuarioDTO {

    @NotNull(message = "El estado del usuario es obligatorio")
    private Boolean activo;
}