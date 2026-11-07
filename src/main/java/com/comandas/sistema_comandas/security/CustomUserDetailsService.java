package com.comandas.sistema_comandas.security;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.entity.Usuario;
import com.comandas.sistema_comandas.service.UsuarioService;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UsuarioService usuarioService;

    public CustomUserDetailsService(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) {

        // Buscar al usuario por su nombre de usuario.
        Usuario usuario = usuarioService.buscarUsuarioPorNombre(username)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Usuario o contraseña incorrectos"));

        // Convertir nuestra entidad Usuario a UserDetails.
        return User.withUsername(usuario.getUsuario())
                .password(usuario.getPassword())
                .roles(usuario.getRol().getNombre())
                .disabled(!usuario.getActivo())
                .build();
    }
}