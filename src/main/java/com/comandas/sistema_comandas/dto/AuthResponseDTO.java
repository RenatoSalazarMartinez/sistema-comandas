package com.comandas.sistema_comandas.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter 
@AllArgsConstructor 
public class AuthResponseDTO {
    private final String accessToken;
    private final String tokenType;
    private final long expiresIn; 
}
