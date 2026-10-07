package com.comandas.sistema_comandas.entity;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import lombok.*;

@Entity 
@Table (name = "comanda")
@Getter 
@Setter 
@NoArgsConstructor 
public class Comanda {
    
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    @Column (name = "id_comanda") 
    private Long idComanda;


    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (name = "id_cuenta", nullable = false, foreignKey = @ForeignKey (name = "fk_comanda_cuenta"))
    private Cuenta cuenta;


    @ManyToOne (fetch = FetchType.LAZY, optional = false)
    @JoinColumn (name = "id_mesero", nullable = false, foreignKey = @ForeignKey (name = "fk_comanda_usuario"))
    private Usuario mesero;


    @Column (name = "fecha_hora", nullable = false)
    private OffsetDateTime fechaHora;


    @Enumerated (EnumType.STRING)
    @Column (name = "estado", nullable = false, length = 25)
    private EstadoComanda estado;

    
    @Column (name = "observaciones", length = 255)
    private String observaciones;

    @OneToMany (mappedBy = "comanda")
    private List<DetalleComanda> detalles = new ArrayList<>();;
}
