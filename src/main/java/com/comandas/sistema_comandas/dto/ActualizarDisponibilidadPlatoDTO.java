package com.comandas.sistema_comandas.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ActualizarDisponibilidadPlatoDTO {

    @NotNull(message = "Debes indicar la disponibilidad del plato")
    private Boolean disponible;
}