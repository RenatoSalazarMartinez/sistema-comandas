package com.comandas.sistema_comandas.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.comandas.sistema_comandas.entity.EstadoMesa;
import com.comandas.sistema_comandas.entity.Mesa;
import com.comandas.sistema_comandas.service.MesaService;
import java.util.List;
import java.util.Optional;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@PreAuthorize("hasAnyRole('ADMIN', 'MESERO')")
@RestController 
@RequestMapping("/api/mesas")
public class MesaController {
    private final MesaService mesaService;

    public MesaController(MesaService mesaService) {
        this.mesaService = mesaService;
    }

    @GetMapping
    public List<Mesa> obtenerMesasPorEstado(@RequestParam(name = "estado", required = false) EstadoMesa estadoMesa) {
        if (estadoMesa == null) {
            return mesaService.obtenerTodasLasMesas();
        }

        return mesaService.obtenerMesasPorEstado(estadoMesa);
    }

    @GetMapping("/buscar")
    public Optional<Mesa> obtenerMesaPorId(@RequestParam(name = "mesaId") Long id) {
        return mesaService.obtenerMesaPorId(id);
    }

    @PatchMapping("/{idMesa}/liberar")
    public Mesa liberarMesa(@PathVariable Long idMesa) {
        return mesaService.liberarMesa(idMesa);
    }
}
