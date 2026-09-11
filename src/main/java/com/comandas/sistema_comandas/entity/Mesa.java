package com.comandas.sistema_comandas.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table (
    name = "mesa",
    uniqueConstraints = {
        @UniqueConstraint(
        name = "uk_mesa_numero",
        columnNames = "numero"
)
    }
)
@Getter  
@Setter 
@NoArgsConstructor 
public class Mesa {
    
    @Id
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_mesa")
    private Long idMesa; 

    @Column (name = "numero", nullable = false)
    private Integer numero;

    @Column (name = "capacidad", nullable = false)
    private Integer capacidad;

    @Enumerated (EnumType.STRING)
    @Column (name = "estado", nullable = false, length = 25)
    private EstadoMesa estado;
}
