package com.comandas.sistema_comandas.dto;

import org.springframework.stereotype.Component;

import com.comandas.sistema_comandas.entity.Comanda;

@Component 
public class ComandaMapper {
    
    public ComandaResponseDTO convertirAResponse(Comanda comanda){
        ComandaResponseDTO response = new ComandaResponseDTO();
        response.setIdComanda(comanda.getIdComanda());
        response.setIdCuenta(comanda.getCuenta().getIdCuenta());
        response.setIdMesa(comanda.getCuenta().getMesa().getIdMesa());
        response.setNumeroMesa(comanda.getCuenta().getMesa().getNumero());
        response.setIdMesero(comanda.getMesero().getIdUsuario());
        response.setNombreMesero(comanda.getMesero().getNombre()+ " "+comanda.getMesero().getApellido());
        response.setFechaHora(comanda.getFechaHora());
        response.setEstado(comanda.getEstado());
        response.setObservaciones(comanda.getObservaciones());
        return response;
    }
}
