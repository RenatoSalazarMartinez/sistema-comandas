package com.comandas.sistema_comandas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.comandas.sistema_comandas.entity.Mesa;
import com.comandas.sistema_comandas.errors.RecursoNoEncontradoException;
import com.comandas.sistema_comandas.service.MesaService;

@Controller
public class VistaController {

    private final MesaService mesaService;

    public VistaController(MesaService mesaService) {
        this.mesaService = mesaService;
    }

    // Página principal del sistema.
    @GetMapping({"/", "/dashboard"})
    public String mostrarDashboard(Model model) {

        model.addAttribute("paginaActiva", "dashboard");

        return "dashboard";
    }


    @GetMapping("/mesas")
    public String mostrarMesas(Model model) {
        model.addAttribute("paginaActiva", "mesas");
        return "mesas";
    }

    @GetMapping("/pagos")
    public String mostrarPagos(Model model) {
        model.addAttribute("paginaActiva", "pagos");
        return "pagos";
    }

    @GetMapping("/cuentas")
    public String mostrarCuentas(Model model) {
        model.addAttribute("paginaActiva", "cuentas");
        return "cuentas";
    }

    @GetMapping("/usuarios")
    public String mostrarUsuarios(Model model) {
        model.addAttribute("paginaActiva", "usuarios");
        return "usuarios";
    }

    @GetMapping("/platos")
    public String mostrarPlatos(Model model) {
        model.addAttribute("paginaActiva", "platos");
        return "platos";
    }

    @GetMapping("/comandas")
    public String mostrarComandas(Model model) {
        model.addAttribute("paginaActiva", "comandas");
        return "comandas";
    }

    @GetMapping("/categorias")
    public String mostrarCategorias(Model model) {
        model.addAttribute("paginaActiva", "categorias");
        return "categorias";
    }

    @GetMapping("/mesas/{idMesa}")
    public String gestionarMesa(@PathVariable Long idMesa, Model model) {

        Mesa mesa = mesaService.obtenerMesaPorId(idMesa)
                .orElseThrow(() -> new RecursoNoEncontradoException("La mesa no existe"));

        model.addAttribute("mesa", mesa);
        model.addAttribute("paginaActiva", "mesas");

        return "gestionar-mesa";
    }

    
    @GetMapping("/cocina")
    public String mostrarCocina(Model model) {
        model.addAttribute("paginaActiva", "cocina");
        return "cocina";
    }


}
