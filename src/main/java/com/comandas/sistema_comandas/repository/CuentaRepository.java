package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Cuenta;

public interface CuentaRepository extends JpaRepository<Cuenta, Long> {
    
}
