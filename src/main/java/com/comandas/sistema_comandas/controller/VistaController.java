package com.comandas.sistema_comandas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller 
public class VistaController {
    @GetMapping("/mesas")
    public String mostrarMesas() {
        return "mesas";
    }
}
