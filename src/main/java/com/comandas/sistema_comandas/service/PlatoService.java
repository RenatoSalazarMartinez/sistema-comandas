package com.comandas.sistema_comandas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.Plato;
import com.comandas.sistema_comandas.repository.PlatoRepository;

@Service 
public class PlatoService {
    
    private final PlatoRepository platoRepository;

    public PlatoService(PlatoRepository platoRepository) {
        this.platoRepository = platoRepository;
    }

    public List<Plato> obtenerPlatosDisponibles(){
        return  platoRepository.findByActivoTrueAndDisponibleTrueAndCategoria_ActivoTrue();
    }
}
