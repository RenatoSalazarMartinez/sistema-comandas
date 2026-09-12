package com.comandas.sistema_comandas.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.entity.Usuario;
import com.comandas.sistema_comandas.repository.UsuarioRepository;

@Service 
public class UsuarioService {
    
    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Optional<Usuario> buscarUsuarioPorNombre(String usuario){
        return usuarioRepository.findByUsuario(usuario);
    }
}
