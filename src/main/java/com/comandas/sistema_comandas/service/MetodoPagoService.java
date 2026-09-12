package com.comandas.sistema_comandas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.MetodoPago;
import com.comandas.sistema_comandas.repository.MetodoPagoRepository;

@Service 
public class MetodoPagoService {
    
    private final MetodoPagoRepository metodoPagoRepository;

    public MetodoPagoService(MetodoPagoRepository metodoPagoRepository) {
        this.metodoPagoRepository = metodoPagoRepository;
    }

    public List<MetodoPago> obtenerMetodosPagoActivo(){
        return metodoPagoRepository.findByActivoTrue();
    }
}
