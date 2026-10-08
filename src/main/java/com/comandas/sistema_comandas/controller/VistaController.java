package com.comandas.sistema_comandas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller 
public class VistaController {
    @GetMapping("/mesas")
    public String mostrarMesas() {
        return "mesas";
    }

    @GetMapping("/mesas/{idMesa}")
    public String gestionarMesa(@PathVariable Long idMesa, Model model) {
        model.addAttribute("idMesa", idMesa);
        return "gestionar-mesa";
    }
}
