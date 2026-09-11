package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Mesa;

public interface MesaRepository extends JpaRepository<Mesa, Long>{
    
}
