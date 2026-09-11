package com.comandas.sistema_comandas.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.MetodoPago;

public interface MetodoPagoRepository extends JpaRepository<MetodoPago, Long>{
    List<MetodoPago> findByActivoTrue();
}
