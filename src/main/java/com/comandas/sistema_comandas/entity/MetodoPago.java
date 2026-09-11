package com.comandas.sistema_comandas.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (
    name = "metodo_pago",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_metodo_pago_nombre",
            columnNames = "nombre"
        )
    }
)
@Getter 
@Setter 
@NoArgsConstructor 
public class MetodoPago {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_metodo_pago")
    private Long idMetodoPago;

    @Column (name = "nombre", nullable = false, length = 50)
    private String nombre;

    @Column (name = "activo", nullable = false)
    private Boolean activo;
}
