package com.comandas.sistema_comandas.dto;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Component;

import com.comandas.sistema_comandas.entity.Comanda;
import com.comandas.sistema_comandas.entity.DetalleComanda;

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
        List<DetalleComandaResponseDTO> detalles = comanda.getDetalles().stream().map(detalle -> convertirDetalleAResponse(detalle)).toList();
        response.setDetalles(detalles);
        return response;
    }


    public DetalleComandaResponseDTO convertirDetalleAResponse(DetalleComanda detalle) {
        DetalleComandaResponseDTO response = new DetalleComandaResponseDTO();
        response.setIdDetalleComanda(detalle.getIdDetalleComanda());
        response.setIdPlato(detalle.getPlato().getIdPlato());
        response.setNombrePlato(detalle.getPlato().getNombre());
        response.setCantidad(detalle.getCantidad());
        response.setPrecioUnitario(detalle.getPrecioUnitario());
        response.setSubtotal(detalle.getPrecioUnitario().multiply(BigDecimal.valueOf(detalle.getCantidad())));
        response.setObservacion(detalle.getObservacion());
        return response;
    }
}
