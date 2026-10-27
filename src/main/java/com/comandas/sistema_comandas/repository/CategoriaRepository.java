package com.comandas.sistema_comandas.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.comandas.sistema_comandas.entity.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long>{

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdCategoriaNot(
        String nombre,
        Long idCategoria
    );

    List<Categoria> findByActivoTrueOrderByNombreAsc();
}
