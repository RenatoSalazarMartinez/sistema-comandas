package com.comandas.sistema_comandas.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.*;

public interface ComandaRepository extends JpaRepository<Comanda, Long> {
    List<Comanda> findByEstado(EstadoComanda estado);
    List<Comanda> findByCuenta(Cuenta cuenta);
}
