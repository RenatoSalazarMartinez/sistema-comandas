package com.comandas.sistema_comandas.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.comandas.sistema_comandas.entity.EstadoMesa;
import com.comandas.sistema_comandas.entity.Mesa;

public interface MesaRepository extends JpaRepository<Mesa, Long>{
    List<Mesa> findByEstadoOrderByNumeroAsc(EstadoMesa estado);
    List<Mesa> findAllByOrderByNumeroAsc();
}
