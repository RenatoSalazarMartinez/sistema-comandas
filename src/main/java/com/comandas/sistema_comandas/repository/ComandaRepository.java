package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Comanda;

public interface ComandaRepository extends JpaRepository<Comanda, Long> {
    
}
