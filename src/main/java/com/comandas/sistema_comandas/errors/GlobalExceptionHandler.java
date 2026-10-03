package com.comandas.sistema_comandas.errors;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice 
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ReglaNegocioException.class) //Cuando aparezca una ReglaNegocioException, utilizamos este metodo para manejarla.
    public ResponseEntity<Map<String, Object>> manejarReglaNegocio(ReglaNegocioException exception){

        Map<String, Object> respuesta = Map.of(
            "status", 400,
            "message", exception.getMessage()
        );

        return ResponseEntity.badRequest().body(respuesta);
    }
}
