package com.comandas.sistema_comandas.service;

import java.util.Optional;
import org.springframework.stereotype.Service;
import com.comandas.sistema_comandas.entity.Cuenta;
import com.comandas.sistema_comandas.entity.EstadoCuenta;
import com.comandas.sistema_comandas.entity.Mesa;
import com.comandas.sistema_comandas.repository.CuentaRepository;

@Service 
public class CuentaService {
    
    private final CuentaRepository cuentaRepository;

    public CuentaService(CuentaRepository cuentaRepository) {
        this.cuentaRepository = cuentaRepository;
    }

    public Optional<Cuenta> buscarCuentaPorMesaYEstado(Mesa mesa, EstadoCuenta estado ){
        return cuentaRepository.findByMesaAndEstado(mesa, estado);
    }
}
