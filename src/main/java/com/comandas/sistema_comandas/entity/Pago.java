package com.comandas.sistema_comandas.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (name = "pago")
@Getter 
@Setter 
@NoArgsConstructor 
public class Pago {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_pago")
    private Long idPago;


    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (
        name = "id_cuenta",
        nullable = false,
        foreignKey = @ForeignKey (name = "fk_pago_cuenta")
    )
    private Cuenta cuenta;


    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (
        name = "id_metodo_pago",
        nullable = false,
        foreignKey = @ForeignKey (name = "fk_pago_metodo_pago")
    )
    private MetodoPago metodoPago;

    
    @Column (
        name = "monto", 
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal monto;


    @Column (name = "fecha_hora", nullable = false)
    private OffsetDateTime fechaHora;
}
