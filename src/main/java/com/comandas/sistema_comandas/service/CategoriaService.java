
package com.comandas.sistema_comandas.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.entity.Categoria;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.CategoriaRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    // Consultar todas las categorías.
    public List<Categoria> obtenerTodasLasCategorias() {
        return categoriaRepository.findAll();
    }

    // Consultar solamente las categorías activas.
    public List<Categoria> obtenerCategoriasActivas() {
        return categoriaRepository.findByActivoTrueOrderByNombreAsc();
    }

    // Registrar una nueva categoría.
    public Categoria registrarCategoria(String nombre, String descripcion) {

        String nombreValidado = validarNombre(nombre);
        String descripcionValidada = validarDescripcion(descripcion);

        if (categoriaRepository.existsByNombreIgnoreCase(nombreValidado)) {
            throw new ReglaNegocioException(
                "Ya existe una categoría con ese nombre"
            );
        }

        Categoria categoria = new Categoria();

        categoria.setNombre(nombreValidado);
        categoria.setDescripcion(descripcionValidada);
        categoria.setActivo(true);

        return categoriaRepository.save(categoria);
    }

    // Actualizar una categoría existente.
    public Categoria actualizarCategoria(
            Long idCategoria,
            String nombre,
            String descripcion) {

        Categoria categoria = categoriaRepository.findById(idCategoria)
            .orElseThrow(() ->
                new RecursoNoEncontradoException("La categoría no existe")
            );

        String nombreValidado = validarNombre(nombre);
        String descripcionValidada = validarDescripcion(descripcion);

        if (categoriaRepository.existsByNombreIgnoreCaseAndIdCategoriaNot(
                nombreValidado, idCategoria)) {

            throw new ReglaNegocioException(
                "Ya existe otra categoría con ese nombre"
            );
        }

        categoria.setNombre(nombreValidado);
        categoria.setDescripcion(descripcionValidada);

        return categoriaRepository.save(categoria);
    }

    // Desactivar una categoría sin eliminarla de la base de datos.
    public Categoria desactivarCategoria(Long idCategoria) {

        Categoria categoria = categoriaRepository.findById(idCategoria)
            .orElseThrow(() ->
                new RecursoNoEncontradoException("La categoría no existe")
            );

        if (!Boolean.TRUE.equals(categoria.getActivo())) {
            throw new ReglaNegocioException(
                "La categoría ya está desactivada"
            );
        }

        categoria.setActivo(false);

        return categoriaRepository.save(categoria);
    }

    // Reactivar una categoría previamente desactivada.
    public Categoria activarCategoria(Long idCategoria) {

        Categoria categoria = categoriaRepository.findById(idCategoria)
            .orElseThrow(() ->
                new RecursoNoEncontradoException("La categoría no existe")
            );

        if (Boolean.TRUE.equals(categoria.getActivo())) {
            throw new ReglaNegocioException(
                "La categoría ya está activa"
            );
        }

        categoria.setActivo(true);

        return categoriaRepository.save(categoria);
    }

    // Validar el nombre y eliminar espacios innecesarios.
    private String validarNombre(String nombre) {

        if (nombre == null || nombre.trim().isEmpty()) {
            throw new ReglaNegocioException(
                "El nombre de la categoría es obligatorio"
            );
        }

        String nombreLimpio = nombre.trim();

        if (nombreLimpio.length() > 100) {
            throw new ReglaNegocioException(
                "El nombre no puede superar los 100 caracteres"
            );
        }

        return nombreLimpio;
    }

    // Normalizar y validar la descripción opcional.
    private String validarDescripcion(String descripcion) {

        if (descripcion == null || descripcion.trim().isEmpty()) {
            return null;
        }

        String descripcionLimpia = descripcion.trim();

        if (descripcionLimpia.length() > 150) {
            throw new ReglaNegocioException(
                "La descripción no puede superar los 150 caracteres"
            );
        }

        return descripcionLimpia;
    }
}
