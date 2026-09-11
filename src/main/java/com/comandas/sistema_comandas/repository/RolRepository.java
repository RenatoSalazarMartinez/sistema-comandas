package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Rol;

public interface RolRepository extends JpaRepository<Rol, Long>{
    
}
