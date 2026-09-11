package com.comandas.sistema_comandas.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (
    name = "categoria",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_categoria_nombre",
            columnNames = "nombre"
        )
    }
)
@Getter 
@Setter
@NoArgsConstructor
public class Categoria {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_categoria")
    private Long idCategoria;

    @Column (name = "nombre", nullable = false, length = 100)
    private String nombre;

    @Column (name = "descripcion", length = 150)
    private String descripcion;

    @Column (name = "activo", nullable = false)
    private Boolean activo;
}
