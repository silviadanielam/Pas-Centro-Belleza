package com.pascentrodebelleza.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "estilistas")
public class Estilista {

    @Id
    @Column(length = 30)
    private String id;

    @Column(nullable = false, length = 100)
    private String nombre;

    public Estilista() {
    }

    public Estilista(String id, String nombre) {
        this.id = id;
        this.nombre = nombre;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }
}
