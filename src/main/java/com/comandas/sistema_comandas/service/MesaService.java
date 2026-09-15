package com.comandas.sistema_comandas.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.EstadoMesa;
import com.comandas.sistema_comandas.entity.Mesa;
import com.comandas.sistema_comandas.repository.MesaRepository;

@Service 
public class MesaService {
    
    private final MesaRepository mesaRepository;

    public MesaService(MesaRepository mesaRepository) {
        this.mesaRepository = mesaRepository;
    }

    public List<Mesa> obtenerMesasPorEstado(EstadoMesa estadoMesa){
        return mesaRepository.findByEstado(estadoMesa);
    }

    public Optional<Mesa> obtenerMesaPorId(Long id){
        return mesaRepository.findById(id);
    }
}
