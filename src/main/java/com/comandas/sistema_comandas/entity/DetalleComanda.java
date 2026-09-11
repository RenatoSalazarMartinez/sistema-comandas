package com.comandas.sistema_comandas.entity;

import java.math.BigDecimal;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (name = "detalle_comanda")
@Getter 
@Setter 
@NoArgsConstructor 
public class DetalleComanda {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_detalle_comanda")
    private Long idDetalleComanda;


    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (
        name = "id_comanda",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_detalle_comanda_comanda")
    )
    private Comanda comanda;

    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (
        name = "id_plato",
        nullable = false,
        foreignKey = @ForeignKey (name = "fk_detalle_comanda_plato")
    )
    private Plato plato;

    @Column (name = "cantidad", nullable = false)
    private Integer cantidad;

    @Column (name = "precio_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioUnitario;

    @Column (name = "observacion", length = 250)
    private String observacion;
}
