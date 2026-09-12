package com.comandas.sistema_comandas.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.comandas.sistema_comandas.entity.Cuenta;
import com.comandas.sistema_comandas.entity.Pago;
import com.comandas.sistema_comandas.repository.PagoRepository;

@Service 
public class PagoService {
    private final PagoRepository pagoRepository;

    public PagoService(PagoRepository pagoRepository) {
        this.pagoRepository = pagoRepository;
    }

    public List<Pago> obtenerPagosPorCuenta(Cuenta cuenta){
        return pagoRepository.findByCuenta(cuenta);
    }
}
