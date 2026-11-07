package com.comandas.sistema_comandas.security;

import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

@Configuration
public class JwtConfig {

    // CONFIGURAR LA CLAVE SECRETA JWT
    @Bean
    public SecretKey jwtSecretKey(@Value("${jwt.secret}") String secret) {

        // Decodificar la clave almacenada en Base64.
        byte[] keyBytes = Base64.getDecoder().decode(secret);

        // Comprobar que tenga los 32 bytes esperados.
        if (keyBytes.length != 32) {
            throw new IllegalStateException(
                    "La clave JWT debe contener exactamente 32 bytes");
        }

        // Convertir los bytes en una clave criptográfica.
        return new SecretKeySpec(keyBytes, "HmacSHA256");
    }


    // CONFIGURAR EL GENERADOR DE TOKENS JWT
    @Bean
    public JwtEncoder jwtEncoder(SecretKey jwtSecretKey) {

        return NimbusJwtEncoder.withSecretKey(jwtSecretKey)
                .algorithm(MacAlgorithm.HS256)
                .build();
    }


    // CONFIGURAR EL DECODIFICADOR DE TOKENS JWT
    @Bean
    public JwtDecoder jwtDecoder(SecretKey jwtSecretKey) {

        return NimbusJwtDecoder.withSecretKey(jwtSecretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
    }
}