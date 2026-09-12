package com.comandas.sistema_comandas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.Comanda;
import com.comandas.sistema_comandas.entity.EstadoComanda;
import com.comandas.sistema_comandas.repository.ComandaRepository;

@Service 
public class ComandaService {
    
    private final ComandaRepository comandaRepository;

    public ComandaService(ComandaRepository comandaRepository) {
        this.comandaRepository = comandaRepository;
    }

    public List<Comanda> obtenerComandasPorEstado(EstadoComanda estado){
        return comandaRepository.findByEstado(estado);
    }
}
