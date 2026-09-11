package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Plato;

public interface PlatoRepository extends JpaRepository<Plato, Long>{
    
}
