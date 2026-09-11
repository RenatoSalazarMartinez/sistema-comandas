package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.DetalleComanda;

public interface DetalleComandaRepository extends JpaRepository<DetalleComanda, Long>{
    
}
