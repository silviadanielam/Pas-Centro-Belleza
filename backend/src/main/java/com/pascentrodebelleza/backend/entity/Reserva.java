package com.pascentrodebelleza.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "reservas")
public class Reserva {

    public enum Estado {
        CONFIRMADA,
        CANCELADA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "servicio_id", nullable = false)
    private Servicio servicio;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "estilista_id", nullable = false)
    private Estilista estilista;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(name = "hora_inicio", nullable = false)
    private int horaInicio;

    @Column(name = "hora_fin", nullable = false)
    private int horaFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Estado estado = Estado.CONFIRMADA;

    @Column(name = "creada_en", nullable = false)
    private Instant creadaEn;

    @Column(name = "cancelada_en")
    private Instant canceladaEn;

    public Reserva() {
    }

    public Reserva(String codigo, Cliente cliente,
                   Servicio servicio, Estilista estilista,
                   LocalDate fecha, int horaInicio) {
        this.codigo = codigo;
        this.cliente = cliente;
        this.servicio = servicio;
        this.estilista = estilista;
        this.fecha = fecha;
        this.horaInicio = horaInicio;
        this.horaFin = horaInicio
                + servicio.getDuracionMinutos() / 60;
        this.estado = Estado.CONFIRMADA;
    }

    @PrePersist
    public void antesDeGuardar() {
        if (creadaEn == null) {
            creadaEn = Instant.now();
        }
    }

    public void cancelar(Instant instante) {
        if (estado == Estado.CANCELADA) {
            throw new IllegalStateException(
                "La reserva ya está cancelada."
            );
        }
        this.estado = Estado.CANCELADA;
        this.canceladaEn = instante;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public Cliente getCliente() { return cliente; }
    public Servicio getServicio() { return servicio; }
    public Estilista getEstilista() { return estilista; }
    public LocalDate getFecha() { return fecha; }
    public int getHoraInicio() { return horaInicio; }
    public int getHoraFin() { return horaFin; }
    public Estado getEstado() { return estado; }
    public Instant getCreadaEn() { return creadaEn; }
    public Instant getCanceladaEn() { return canceladaEn; }
}

