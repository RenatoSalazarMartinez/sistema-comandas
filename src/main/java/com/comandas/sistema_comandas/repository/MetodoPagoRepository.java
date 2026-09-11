package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.MetodoPago;

public interface MetodoPagoRepository extends JpaRepository<MetodoPago, Long>{
    
}
