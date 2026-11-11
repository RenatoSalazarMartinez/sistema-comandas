package com.comandas.sistema_comandas.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.errors.*;
import com.comandas.sistema_comandas.repository.CuentaRepository;
import com.comandas.sistema_comandas.repository.MesaRepository;

@Service 
public class MesaService {
    
    private final MesaRepository mesaRepository;
    private final CuentaRepository cuentaRepository;

    public MesaService(MesaRepository mesaRepository, CuentaRepository cuentaRepository) {
        this.mesaRepository = mesaRepository;
        this.cuentaRepository = cuentaRepository;
    }

    public List<Mesa> obtenerTodasLasMesas() {
        return mesaRepository.findAllByOrderByNumeroAsc();
    }

    public List<Mesa> obtenerMesasPorEstado(EstadoMesa estadoMesa){
        return mesaRepository.findByEstadoOrderByNumeroAsc(estadoMesa);
    }

    public Optional<Mesa> obtenerMesaPorId(Long id){
        return mesaRepository.findById(id);
    }

    public Mesa cambiarEstadoMesa(Long idMesa, EstadoMesa nuevoEstado){

        Mesa mesa = mesaRepository.findById(idMesa)
            .orElseThrow(() -> new RecursoNoEncontradoException("La mesa no existe"));

        if (nuevoEstado == null) {
            throw new ReglaNegocioException("El nuevo estado de la mesa es obligatorio");
        }

        if (mesa.getEstado() == EstadoMesa.LIBRE && nuevoEstado != EstadoMesa.OCUPADA) {
            throw new ReglaNegocioException("La mesa LIBRE solo puede pasar a OCUPADA");
        }

        if (mesa.getEstado() == EstadoMesa.OCUPADA && nuevoEstado != EstadoMesa.ESPERANDO_COMIDA) {
            throw new ReglaNegocioException("La mesa OCUPADA solo puede pasar a ESPERANDO_COMIDA");
        }

        if (mesa.getEstado() == EstadoMesa.ESPERANDO_COMIDA && nuevoEstado != EstadoMesa.SERVIDA) {
            throw new ReglaNegocioException("La mesa ESPERANDO_COMIDA solo puede pasar a SERVIDA");
        }

        if (mesa.getEstado() == EstadoMesa.SERVIDA && nuevoEstado != EstadoMesa.LIBRE && nuevoEstado != EstadoMesa.ESPERANDO_COMIDA) {
            throw new ReglaNegocioException( "La mesa SERVIDA solo puede pasar a LIBRE o ESPERANDO_COMIDA");
        }

        mesa.setEstado(nuevoEstado);
        return mesaRepository.save(mesa);
    }


    @Transactional 
    public Mesa liberarMesa(Long idMesa) {
    
        Mesa mesa = mesaRepository.findById(idMesa)
            .orElseThrow(() -> new RecursoNoEncontradoException("La mesa no existe"));

        // Verificar que no tenga una cuenta abierta.
        Optional<Cuenta> cuentaAbierta =
                cuentaRepository.findByMesa_IdMesaAndEstado(
                        idMesa,
                        EstadoCuenta.ABIERTA);

        if (cuentaAbierta.isPresent()) {
            throw new ReglaNegocioException(
                    "No puedes liberar la mesa porque todavía tiene una cuenta abierta");
        }

        // Comprobar que la mesa pueda liberarse.
        if (mesa.getEstado() != EstadoMesa.OCUPADA
                && mesa.getEstado() != EstadoMesa.SERVIDA) {

            throw new ReglaNegocioException("La mesa solo puede liberarse si está OCUPADA o SERVIDA");
        }

        mesa.setEstado(EstadoMesa.LIBRE);
        return mesaRepository.save(mesa);
    }
}
