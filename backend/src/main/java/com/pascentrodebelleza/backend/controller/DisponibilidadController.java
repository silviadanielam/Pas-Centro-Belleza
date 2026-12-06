package com.pascentrodebelleza.backend.controller;

import com.pascentrodebelleza.backend.service.ReservaService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8081",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8081",
    "${FRONTEND_URL:http://localhost:8081}"
    })
public class DisponibilidadController {

    private final ReservaService reservaService;

    public DisponibilidadController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @GetMapping("/disponibilidad")
    public List<Integer> consultarDisponibilidad(
            @RequestParam String servicioId,
            @RequestParam String estilistaId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fecha) {

        return reservaService.consultarHorariosDisponibles(
                servicioId,
                estilistaId,
                fecha
        );
    }

    
@GetMapping("/disponibilidad/mes")
public Map<String, List<Integer>> consultarDisponibilidadMes(
        @RequestParam String servicioId,
        @RequestParam String estilistaId,
        @RequestParam int anio,
        @RequestParam int mes) {

    return reservaService.consultarDisponibilidadMes(
            servicioId,
            estilistaId,
            anio,
            mes
    );
}

}

