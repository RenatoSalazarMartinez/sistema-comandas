package com.comandas.sistema_comandas.service;

import java.time.OffsetDateTime;
import java.util.*;

import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.dto.*;
import com.comandas.sistema_comandas.entity.*;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.*;

import jakarta.transaction.Transactional;

@Service 
public class ComandaService {
    
    private final ComandaRepository comandaRepository;
    private final CuentaRepository cuentaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PlatoRepository platoRepository;
    private final DetalleComandaRepository detalleComandaRepository;
    private final ComandaMapper comandaMapper;
    private final MesaService mesaService;

    public ComandaService(ComandaRepository comandaRepository, CuentaRepository cuentaRepository,
            UsuarioRepository usuarioRepository, PlatoRepository platoRepository,
            DetalleComandaRepository detalleComandaRepository, ComandaMapper comandaMapper, MesaService mesaService) {
        this.comandaRepository = comandaRepository;
        this.cuentaRepository = cuentaRepository;
        this.usuarioRepository = usuarioRepository;
        this.platoRepository = platoRepository;
        this.detalleComandaRepository = detalleComandaRepository;
        this.comandaMapper = comandaMapper;
        this.mesaService = mesaService;
    }

    public List<ComandaResponseDTO> obtenerComandasPorEstado(EstadoComanda estado){
        List<Comanda> comandas = comandaRepository.findByEstado(estado);
        return comandas.stream().map(comanda -> comandaMapper.convertirAResponse(comanda)).toList();
    }

    
    // Consultar todas las comandas, de la más reciente a la más antigua.
    public List<ComandaResponseDTO> obtenerTodasLasComandas() {

        return comandaRepository.findAll()
            .stream()
            .sorted(
                Comparator.comparing(Comanda::getFechaHora).reversed()
            )
            .map(comandaMapper::convertirAResponse)
            .toList();
    }


    public Optional<ComandaResponseDTO> obtenerComandaPorId(Long id){
        return comandaRepository.findById(id).map(comandaMapper::convertirAResponse);
    }

    @Transactional 
    public ComandaResponseDTO registrarComanda(RegistrarComandaDTO comandaDTO){

        Long idCuenta = comandaDTO.getIdCuenta();
        Long idMesero = comandaDTO.getIdMesero();
        List<DetalleComandaDTO> detalles = comandaDTO.getDetalles();
        
        //primero buscamos la cuenta
        Cuenta cuenta  = cuentaRepository.findById(idCuenta)
            .orElseThrow(() -> new RecursoNoEncontradoException("La cuenta no existe"));

        //comprobamos que la cuenta este abierta
        if (cuenta.getEstado() != EstadoCuenta.ABIERTA) {
            throw new ReglaNegocioException("La cuenta no está abierta");
        }

        // Buscamos al usuario mesero
        Usuario usuario = usuarioRepository.findById(idMesero)
            .orElseThrow(() -> new RecursoNoEncontradoException("El mesero no existe"));
        
        // Comprobamos que el usuario tenga el rol MESERO
        if (!"MESERO".equals(usuario.getRol().getNombre().toUpperCase())) {
            throw new ReglaNegocioException("El usuario no corresponde al rol MESERO");
        }

        // Comprobamos que la comanda al menos tenga un detalle
        if (detalles == null || detalles.isEmpty()) {
            throw new ReglaNegocioException("La comanda debe tener al menos un detalle");
        }

        // Recorremos uno por uno todos los objetos que tenemos dentro de detalles
        for (DetalleComandaDTO detalleComandaDTO : detalles) {
            Long idPlato = detalleComandaDTO.getIdPlato();

            // buscamos el plato
            Plato plato = platoRepository.findById(idPlato)
                .orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

            if (!plato.getActivo() || !plato.getDisponible()) {
                throw new ReglaNegocioException("El plato no esta activo o no esta disponible");
            }

            Integer cantidad = detalleComandaDTO.getCantidad();

            if (cantidad == null || cantidad <= 0) {
                throw new ReglaNegocioException("La cantidad debe ser mayor que cero");
            }
        }

        Comanda comanda = new Comanda();
        comanda.setCuenta(cuenta);
        comanda.setMesero(usuario);
        comanda.setFechaHora(OffsetDateTime.now());
        comanda.setEstado(EstadoComanda.REGISTRADA);
        comanda.setObservaciones(comandaDTO.getObservaciones());

        Comanda comandaGuardada = comandaRepository.save(comanda);
        Mesa mesa = cuenta.getMesa();

        if (mesa.getEstado() == EstadoMesa.OCUPADA || mesa.getEstado() == EstadoMesa.SERVIDA) {
            mesaService.cambiarEstadoMesa(mesa.getIdMesa(),EstadoMesa.ESPERANDO_COMIDA);
        }

        for (DetalleComandaDTO detalleComandaDTO : detalles) {
            Long idPlato = detalleComandaDTO.getIdPlato();
            Plato plato = platoRepository.findById(idPlato)
                .orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

            DetalleComanda detalleComanda = new DetalleComanda();
            detalleComanda.setComanda(comandaGuardada);
            detalleComanda.setPlato(plato);
            detalleComanda.setCantidad(detalleComandaDTO.getCantidad());
            detalleComanda.setPrecioUnitario(plato.getPrecio());
            detalleComanda.setObservacion(detalleComandaDTO.getObservacion());

            detalleComandaRepository.save(detalleComanda);
            comandaGuardada.getDetalles().add(detalleComanda);
        }
        return comandaMapper.convertirAResponse(comandaGuardada);
    }

    @Transactional 
    public ComandaResponseDTO actualizarEstado(Long idComanda, ActualizarEstadoComandaDTO estadoDTO){
        Comanda comanda = comandaRepository.findById(idComanda)
            .orElseThrow(() -> new RecursoNoEncontradoException("La comanda no existe"));

        if (estadoDTO.getEstado() == null) {
            throw new ReglaNegocioException("El nuevo estado es obligatorio");
        }

        if (comanda.getEstado() == EstadoComanda.REGISTRADA 
            && estadoDTO.getEstado() != EstadoComanda.EN_PREPARACION) {
            throw new ReglaNegocioException("La comanda debe pasar primero a EN_PREPARACION");
        }

        if (comanda.getEstado() == EstadoComanda.EN_PREPARACION 
            && estadoDTO.getEstado() != EstadoComanda.LISTA_PARA_SERVIR) {
            throw new ReglaNegocioException("La comanda debe pasar a LISTA_PARA_SERVIR");
        }

        if (comanda.getEstado() == EstadoComanda.LISTA_PARA_SERVIR) {
            throw new ReglaNegocioException("La comanda ya está lista para servir");
        }

        comanda.setEstado(estadoDTO.getEstado());

        Comanda comandaActualizada = comandaRepository.save(comanda);
        List<Comanda> comandasDeCuenta = comandaRepository.findByCuenta(comanda.getCuenta());

        // Comprobamos si todas las comandas están listas para servir
        boolean todasListas = true;

        for (Comanda comandaCuenta : comandasDeCuenta) {
            if (comandaCuenta.getEstado() != EstadoComanda.LISTA_PARA_SERVIR) {
                todasListas = false;
                break;
            }
        }

        // Si todas las comandas están listas, la mesa pasa a SERVIDA
        if (todasListas) {
            Mesa mesa = comanda.getCuenta().getMesa();

            if (mesa.getEstado() == EstadoMesa.ESPERANDO_COMIDA) {
                mesaService.cambiarEstadoMesa(
                    mesa.getIdMesa(),
                    EstadoMesa.SERVIDA
                );
            }
        }

        return comandaMapper.convertirAResponse(comandaActualizada);
    }
}
