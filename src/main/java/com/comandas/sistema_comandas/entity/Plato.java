package com.comandas.sistema_comandas.entity;

import java.math.BigDecimal;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (name = "plato")
@Getter 
@Setter 
@NoArgsConstructor 
public class Plato {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_plato")
    private Long idPlato;

    @Column (name = "nombre", nullable = false, length = 120)
    private String nombre;

    @Column (name = "descripcion", length = 255)
    private String descripcion;

    @Column (name = "precio", nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column (name = "imagen", length = 500)
    private String imagen;

    @Column (name = "disponible", nullable = false)
    private Boolean disponible;

    @Column (name = "activo", nullable = false)
    private Boolean activo;

    @ManyToOne (fetch = FetchType.LAZY)
    @JoinColumn (
        name = "id_categoria", 
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_plato_categoria"))
    private Categoria categoria;
}
