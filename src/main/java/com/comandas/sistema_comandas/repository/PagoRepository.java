package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Pago;

public interface PagoRepository extends JpaRepository<Pago, Long> {
    
}
