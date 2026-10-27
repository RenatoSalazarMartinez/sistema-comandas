package com.comandas.sistema_comandas.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.Pago;
import com.comandas.sistema_comandas.entity.Cuenta;


public interface PagoRepository extends JpaRepository<Pago, Long> {
    List<Pago> findByCuenta(Cuenta cuenta);

    List<Pago> findAllByOrderByFechaHoraDesc();
}
