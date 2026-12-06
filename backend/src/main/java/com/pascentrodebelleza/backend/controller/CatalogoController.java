package com.pascentrodebelleza.backend.controller;

import com.pascentrodebelleza.backend.entity.Servicio;
import com.pascentrodebelleza.backend.entity.Estilista;
import com.pascentrodebelleza.backend.repository.ServicioRepository;
import com.pascentrodebelleza.backend.repository.EstilistaRepository;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final ServicioRepository servicioRepository;
    private final EstilistaRepository estilistaRepository;

    public CatalogoController(
            ServicioRepository servicioRepository,
            EstilistaRepository estilistaRepository) {

        this.servicioRepository = servicioRepository;
        this.estilistaRepository = estilistaRepository;
    }

    @GetMapping("/servicios")
    public List<Servicio> listarServicios() {
        return servicioRepository.findAll();
    }

    @GetMapping("/estilistas")
    public List<Estilista> listarEstilistas() {
        return estilistaRepository.findAll();
    }
}

