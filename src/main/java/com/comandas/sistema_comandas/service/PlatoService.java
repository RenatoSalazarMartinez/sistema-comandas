
package com.comandas.sistema_comandas.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comandas.sistema_comandas.dto.PlatoRequestDTO;
import com.comandas.sistema_comandas.dto.PlatoResponseDTO;
import com.comandas.sistema_comandas.entity.Categoria;
import com.comandas.sistema_comandas.entity.Plato;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.errors.ReglaNegocioException;
import com.comandas.sistema_comandas.repository.CategoriaRepository;
import com.comandas.sistema_comandas.repository.PlatoRepository;

@Service
public class PlatoService {

	private final PlatoRepository platoRepository;
	private final CategoriaRepository categoriaRepository;

	public PlatoService(PlatoRepository platoRepository, CategoriaRepository categoriaRepository) {
		this.platoRepository = platoRepository;
		this.categoriaRepository = categoriaRepository;
	}

	// Consultar platos disponibles para nuevas comandas.
	@Transactional(readOnly = true)
	public List<PlatoResponseDTO> obtenerPlatosDisponibles() {

		return platoRepository
				.findByActivoTrueAndDisponibleTrueAndCategoria_ActivoTrue()
				.stream()
				.map(this::convertirAResponse)
				.toList();
	}

	// Consultar platos activos, incluyendo los que están agotados.
	@Transactional(readOnly = true)
	public List<PlatoResponseDTO> obtenerPlatosActivos() {

		return platoRepository
				.findByActivoTrueAndCategoria_ActivoTrue()
				.stream()
				.map(this::convertirAResponse)
				.toList();
	}

	// Consultar todos los platos para su administración.
	@Transactional(readOnly = true)
	public List<PlatoResponseDTO> obtenerTodosLosPlatos() {

		return platoRepository.findAll()
				.stream()
				.map(this::convertirAResponse)
				.toList();
	}

	// Registrar un nuevo plato.
	@Transactional
	public PlatoResponseDTO registrarPlato(PlatoRequestDTO platoDTO) {

		validarDatosPlato(platoDTO);

		Categoria categoria = obtenerCategoriaActiva(
				platoDTO.getIdCategoria());

		Plato plato = new Plato();

		plato.setNombre(platoDTO.getNombre().trim());
		plato.setDescripcion(
				limpiarTextoOpcional(platoDTO.getDescripcion()));
		plato.setPrecio(platoDTO.getPrecio());
		plato.setImagen(
				limpiarTextoOpcional(platoDTO.getImagen()));
		plato.setDisponible(platoDTO.getDisponible());
		plato.setActivo(true);
		plato.setCategoria(categoria);

		Plato platoGuardado = platoRepository.save(plato);

		return convertirAResponse(platoGuardado);
	}

	// Editar un plato existente.
	@Transactional
	public PlatoResponseDTO actualizarPlato(
			Long idPlato,
			PlatoRequestDTO platoDTO) {

		Plato plato = platoRepository.findById(idPlato)
				.orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

		validarDatosPlato(platoDTO);

		Categoria categoria = obtenerCategoriaActiva(
				platoDTO.getIdCategoria());

		plato.setNombre(platoDTO.getNombre().trim());
		plato.setDescripcion(
				limpiarTextoOpcional(platoDTO.getDescripcion()));
		plato.setPrecio(platoDTO.getPrecio());
		plato.setImagen(
				limpiarTextoOpcional(platoDTO.getImagen()));
		plato.setDisponible(platoDTO.getDisponible());
		plato.setCategoria(categoria);

		// Conservamos el valor actual de plato.activo.
		Plato platoActualizado = platoRepository.save(plato);

		return convertirAResponse(platoActualizado);
	}

	// Desactivar un plato sin eliminarlo de la base de datos.
	@Transactional
	public PlatoResponseDTO desactivarPlato(Long idPlato) {

		Plato plato = platoRepository.findById(idPlato)
				.orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

		if (Boolean.FALSE.equals(plato.getActivo())) {
			throw new ReglaNegocioException(
					"El plato ya está inactivo");
		}

		plato.setActivo(false);

		Plato platoActualizado = platoRepository.save(plato);

		return convertirAResponse(platoActualizado);
	}

	// Reactivar un plato existente.
	@Transactional
	public PlatoResponseDTO activarPlato(Long idPlato) {

		Plato plato = platoRepository.findById(idPlato)
				.orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

		if (Boolean.TRUE.equals(plato.getActivo())) {
			throw new ReglaNegocioException(
					"El plato ya está activo");
		}

		// No permitimos activar un plato cuya categoría esté inactiva.
		if (!Boolean.TRUE.equals(plato.getCategoria().getActivo())) {
			throw new ReglaNegocioException(
					"No puedes activar el plato porque su categoría está inactiva");
		}

		plato.setActivo(true);

		Plato platoActualizado = platoRepository.save(plato);

		return convertirAResponse(platoActualizado);
	}

	// Actualizar disponibilidad de un plato
	@Transactional
	public PlatoResponseDTO actualizarDisponibilidad(Long idPlato,Boolean disponible) {

		if (disponible == null) {
			throw new ReglaNegocioException("Debes indicar la disponibilidad del plato");
		}

		Plato plato = platoRepository.findById(idPlato)
				.orElseThrow(() -> new RecursoNoEncontradoException("El plato no existe"));

		if (!Boolean.TRUE.equals(plato.getActivo())) {
			throw new ReglaNegocioException("No puedes modificar la disponibilidad de un plato inactivo");
		}

		if (!Boolean.TRUE.equals(plato.getCategoria().getActivo())) {
			throw new ReglaNegocioException("No puedes modificar la disponibilidad porque su categoría está inactiva");
		}

		if (disponible.equals(plato.getDisponible())) {
			return convertirAResponse(plato);
		}

		plato.setDisponible(disponible);

		Plato platoActualizado = platoRepository.save(plato);

		return convertirAResponse(platoActualizado);
	}

	// Convertir la entidad en un DTO de respuesta.
	private PlatoResponseDTO convertirAResponse(Plato plato) {

		PlatoResponseDTO respuesta = new PlatoResponseDTO();

		respuesta.setIdPlato(plato.getIdPlato());
		respuesta.setNombre(plato.getNombre());
		respuesta.setDescripcion(plato.getDescripcion());
		respuesta.setPrecio(plato.getPrecio());
		respuesta.setImagen(plato.getImagen());
		respuesta.setDisponible(plato.getDisponible());
		respuesta.setActivo(plato.getActivo());

		respuesta.setIdCategoria(
				plato.getCategoria().getIdCategoria());

		respuesta.setNombreCategoria(
				plato.getCategoria().getNombre());

		return respuesta;
	}

	// Validar los datos del plato.
	private void validarDatosPlato(PlatoRequestDTO platoDTO) {

		if (platoDTO == null) {
			throw new ReglaNegocioException(
					"Los datos del plato son obligatorios");
		}

		String nombre = platoDTO.getNombre();

		if (nombre == null || nombre.trim().isEmpty()) {
			throw new ReglaNegocioException(
					"El nombre del plato es obligatorio");
		}

		if (nombre.trim().length() > 120) {
			throw new ReglaNegocioException(
					"El nombre no puede superar los 120 caracteres");
		}

		String descripcion = platoDTO.getDescripcion();

		if (descripcion != null
				&& descripcion.trim().length() > 255) {

			throw new ReglaNegocioException(
					"La descripción no puede superar los 255 caracteres");
		}

		BigDecimal precio = platoDTO.getPrecio();

		if (precio == null
				|| precio.compareTo(BigDecimal.ZERO) <= 0) {

			throw new ReglaNegocioException(
					"El precio debe ser mayor que cero");
		}

		String imagen = platoDTO.getImagen();

		if (imagen != null && imagen.trim().length() > 500) {
			throw new ReglaNegocioException(
					"La dirección de la imagen no puede superar los 500 caracteres");
		}

		if (platoDTO.getDisponible() == null) {
			throw new ReglaNegocioException(
					"Debes indicar si el plato está disponible");
		}

		if (platoDTO.getIdCategoria() == null) {
			throw new ReglaNegocioException(
					"Debes seleccionar una categoría");
		}
	}

	// Obtener la categoría seleccionada y validar que esté activa.
	private Categoria obtenerCategoriaActiva(Long idCategoria) {

		Categoria categoria = categoriaRepository.findById(idCategoria)
				.orElseThrow(() -> new RecursoNoEncontradoException(
						"La categoría seleccionada no existe"));

		if (!Boolean.TRUE.equals(categoria.getActivo())) {
			throw new ReglaNegocioException(
					"No puedes asignar un plato a una categoría inactiva");
		}

		return categoria;
	}

	// Normalizar textos opcionales.
	private String limpiarTextoOpcional(String texto) {

		if (texto == null || texto.trim().isEmpty()) {
			return null;
		}

		return texto.trim();
	}
}
