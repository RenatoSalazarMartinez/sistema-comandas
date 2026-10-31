package com.comandas.sistema_comandas.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.*;


public interface CuentaRepository extends JpaRepository<Cuenta, Long> {
    Optional<Cuenta> findByMesa_IdMesaAndEstado(Long mesaId, EstadoCuenta estadoCuenta);

    List<Cuenta> findAllByOrderByFechaAperturaDesc();

    List<Cuenta> findAllByEstadoOrderByFechaAperturaDesc(EstadoCuenta estado);
}
