package com.comandas.sistema_comandas.security;

import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;
    private final long jwtExpirationSeconds;

    public JwtService(JwtEncoder jwtEncoder, @Value("${jwt.expiration}") long jwtExpirationSeconds) {

        this.jwtEncoder = jwtEncoder;
        this.jwtExpirationSeconds = jwtExpirationSeconds;
    }


    // GENERAR TOKEN JWT
    public String generarToken(Authentication authentication) {

        // Obtener la fecha y hora actual.
        Instant ahora = Instant.now();

        // Calcular la fecha y hora de expiración.
        Instant expiracion = ahora.plusSeconds(jwtExpirationSeconds);

        // Obtener los roles del usuario autenticado.
        List<String> roles = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .toList();

        // Construir la información que contendrá el JWT.
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(authentication.getName())
                .issuedAt(ahora)
                .expiresAt(expiracion)
                .claim("roles", roles)
                .build();

        // Configurar el encabezado del JWT.
        JwsHeader encabezado = JwsHeader.with(MacAlgorithm.HS256).build();

        // Preparar los parámetros para generar el token.
        JwtEncoderParameters parametros = JwtEncoderParameters.from(encabezado, claims);

        // Generar y devolver el token firmado.
        return jwtEncoder.encode(parametros).getTokenValue();
    }

}