package com.comandas.sistema_comandas.errors;

public class ReglaNegocioException extends RuntimeException{
    public ReglaNegocioException(String mensaje){
        super(mensaje);
    }
}
