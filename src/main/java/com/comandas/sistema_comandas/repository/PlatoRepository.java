
package com.comandas.sistema_comandas.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.comandas.sistema_comandas.entity.Plato;

public interface PlatoRepository extends JpaRepository<Plato, Long> {

    // Platos activos, disponibles y pertenecientes a categorías activas.
    List<Plato> findByActivoTrueAndDisponibleTrueAndCategoria_ActivoTrue();
}
