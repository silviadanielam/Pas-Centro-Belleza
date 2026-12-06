package com.pascentrodebelleza.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "control_intentos")
public class ControlIntentos {

    @Id
    @Column(name = "identificador_cliente", length = 64)
    private String identificadorCliente;

    @Column(name = "intentos_fallidos", nullable = false)
    private int intentosFallidos;

    @Column(name = "bloqueado_hasta")
    private Instant bloqueadoHasta;

    public ControlIntentos() {
    }

    public ControlIntentos(String identificadorCliente) {
        this.identificadorCliente = identificadorCliente;
        this.intentosFallidos = 0;
        this.bloqueadoHasta = null;
    }

    public String getIdentificadorCliente() {
        return identificadorCliente;
    }

    public int getIntentosFallidos() {
        return intentosFallidos;
    }

    public void setIntentosFallidos(int intentosFallidos) {
        this.intentosFallidos = intentosFallidos;
    }

    public Instant getBloqueadoHasta() {
        return bloqueadoHasta;
    }

    public void setBloqueadoHasta(Instant bloqueadoHasta) {
        this.bloqueadoHasta = bloqueadoHasta;
    }
}

