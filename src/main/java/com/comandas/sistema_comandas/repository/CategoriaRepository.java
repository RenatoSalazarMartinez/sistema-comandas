package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.comandas.sistema_comandas.entity.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long>{
    
}
