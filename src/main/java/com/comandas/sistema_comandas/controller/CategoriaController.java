
package com.comandas.sistema_comandas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.comandas.sistema_comandas.dto.CategoriaRequestDTO;
import com.comandas.sistema_comandas.entity.Categoria;
import com.comandas.sistema_comandas.service.CategoriaService;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    // Consultar todas las categorías.
    @GetMapping
    public List<Categoria> obtenerTodasLasCategorias() {
        return categoriaService.obtenerTodasLasCategorias();
    }

    // Consultar solamente las categorías activas.
    @GetMapping("/activas")
    public List<Categoria> obtenerCategoriasActivas() {
        return categoriaService.obtenerCategoriasActivas();
    }

    // Registrar una categoría.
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
    @PatchMapping("/{idCategoria}/desactivar")
    public ResponseEntity<Categoria> desactivarCategoria(
            @PathVariable Long idCategoria) {

        Categoria categoria = categoriaService.desactivarCategoria(idCategoria);

        return ResponseEntity.ok(categoria);
    }

    // Reactivar una categoría.
    @PatchMapping("/{idCategoria}/activar")
    public ResponseEntity<Categoria> activarCategoria(
            @PathVariable Long idCategoria) {

        Categoria categoria = categoriaService.activarCategoria(idCategoria);

        return ResponseEntity.ok(categoria);
    }
}
