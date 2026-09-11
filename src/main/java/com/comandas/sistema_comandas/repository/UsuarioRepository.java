package com.comandas.sistema_comandas.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.comandas.sistema_comandas.entity.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    
}
