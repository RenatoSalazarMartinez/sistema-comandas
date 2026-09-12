package com.comandas.sistema_comandas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.Categoria;
import com.comandas.sistema_comandas.repository.CategoriaRepository;

@Service 
public class CategoriaService {
    
    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<Categoria> obtenerTodasLasCategorias(){
        return categoriaRepository.findAll();
    }
}
