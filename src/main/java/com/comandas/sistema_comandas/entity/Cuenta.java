package com.comandas.sistema_comandas.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (name = "cuenta")
@Getter 
@Setter
@NoArgsConstructor  
public class Cuenta {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_cuenta")
    private Long idCuenta;

    @Column (name = "fecha_apertura", nullable = false)
    private OffsetDateTime fechaApertura;

     @Column (name = "fecha_cierre")
    private OffsetDateTime fechaCierre;

    @Column(
        name = "descuento",
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal descuento;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false, length = 20)
    private EstadoCuenta estado;

    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (
        name = "id_mesa", 
        nullable = false, 
        foreignKey = @ForeignKey(name = "fk_cuenta_mesa")
    )
    private Mesa mesa;
}
