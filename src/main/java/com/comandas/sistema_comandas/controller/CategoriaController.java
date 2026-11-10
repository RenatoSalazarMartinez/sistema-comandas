
package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.dto.CategoriaRequestDTO;
import com.comandas.sistema_comandas.entity.Categoria;
import com.comandas.sistema_comandas.service.CategoriaService;

@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    // Consultar todas las categorías.
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Categoria> obtenerTodasLasCategorias() {
        return categoriaService.obtenerTodasLasCategorias();
    }

    // Consultar solamente las categorías activas.
    @PreAuthorize("hasAnyRole('ADMIN', 'MESERO')")
    @GetMapping("/activas")
    public List<Categoria> obtenerCategoriasActivas() {
        return categoriaService.obtenerCategoriasActivas();
    }

    // Registrar una categoría.
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Categoria> registrarCategoria(
            @RequestBody CategoriaRequestDTO categoriaDTO) {

        Categoria categoria = categoriaService.registrarCategoria(
                categoriaDTO.getNombre(),
                categoriaDTO.getDescripcion());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categoria);
    }

    // Editar una categoría.
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{idCategoria}")
    public ResponseEntity<Categoria> actualizarCategoria(
            @PathVariable Long idCategoria,
            @RequestBody CategoriaRequestDTO categoriaDTO) {

        Categoria categoria = categoriaService.actualizarCategoria(
                idCategoria,
                categoriaDTO.getNombre(),
                categoriaDTO.getDescripcion());

        return ResponseEntity.ok(categoria);
    }

    // Desactivar una categoría.
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{idCategoria}/desactivar")
    public ResponseEntity<Categoria> desactivarCategoria(
            @PathVariable Long idCategoria) {

        Categoria categoria = categoriaService.desactivarCategoria(idCategoria);

        return ResponseEntity.ok(categoria);
    }

    // Reactivar una categoría.
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{idCategoria}/activar")
    public ResponseEntity<Categoria> activarCategoria(
            @PathVariable Long idCategoria) {

        Categoria categoria = categoriaService.activarCategoria(idCategoria);

        return ResponseEntity.ok(categoria);
    }
}
