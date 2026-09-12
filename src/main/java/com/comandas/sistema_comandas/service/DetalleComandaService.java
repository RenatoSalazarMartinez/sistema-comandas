package com.comandas.sistema_comandas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.DetalleComanda;
import com.comandas.sistema_comandas.repository.DetalleComandaRepository;

@Service 
public class DetalleComandaService {
    
    private final DetalleComandaRepository detalleComandaRepository;

    public DetalleComandaService(DetalleComandaRepository detalleComandaRepository) {
        this.detalleComandaRepository = detalleComandaRepository;
    }

    public List<DetalleComanda> obtenerTodosLosDetalles(){
        return detalleComandaRepository.findAll();
    }
    
}
