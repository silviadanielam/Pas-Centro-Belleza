package com.pascentrodebelleza.backend.controller;

import com.pascentrodebelleza.backend.dto.CrearReservaRequest;
import com.pascentrodebelleza.backend.dto.CrearReservaResponse;
import com.pascentrodebelleza.backend.dto.ConsultarReservaRequest;
import com.pascentrodebelleza.backend.entity.Reserva;
import com.pascentrodebelleza.backend.service.ReservaService;
import com.pascentrodebelleza.backend.service.ControlIntentosService;
import com.pascentrodebelleza.backend.dto.ConsultaReservaResponse;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import java.time.Instant;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reservas")
@CrossOrigin(origins = {
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8081",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8081",
    "${FRONTEND_URL:http://localhost:8081}"
    })
public class ReservaController {


    private final ReservaService reservaService;
    private final ControlIntentosService controlIntentosService;

    public ReservaController(
            ReservaService reservaService,
            ControlIntentosService controlIntentosService) {

        this.reservaService = reservaService;
        this.controlIntentosService = controlIntentosService;
    }

    @PostMapping
    public ResponseEntity<CrearReservaResponse> crear(
            @Valid @RequestBody CrearReservaRequest datos) {

        Reserva reserva = reservaService.registrarReserva(datos);

        CrearReservaResponse respuesta = new CrearReservaResponse(
                reserva.getCodigo(),
                reserva.getEstado().name().toLowerCase(Locale.ROOT),
                datos.serviceId(),
                datos.stylistId(),
                reserva.getFecha(),
                reserva.getHoraInicio(),
                reserva.getHoraFin()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(respuesta);
    }

    @PostMapping("/consulta")
    public ResponseEntity<?> consultar(
            @Valid @RequestBody ConsultarReservaRequest datos,
            HttpServletRequest peticion) {

        String identificador = identificarCliente(peticion);

        var resultado = controlIntentosService.consultar(
                datos.code(), identificador);

        return switch (resultado.estado()) {

            case ENCONTRADA ->
                ResponseEntity.ok(resultado.reserva());

            case NO_ENCONTRADA ->
                ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorConsulta(
                        "No se encontró una reserva con ese código.",
                        resultado.intentosRestantes(),
                        null
                    ));

            case BLOQUEADA_AHORA, BLOQUEADA ->
                ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(new ErrorConsulta(
                        "Se alcanzó el límite de intentos. "
                        + "Inténtalo nuevamente después del bloqueo.",
                        0,
                        resultado.bloqueadoHasta()
                    ));

            case VACIA ->
                ResponseEntity.badRequest()
                    .body(new ErrorConsulta(
                        "Debes ingresar un código de reserva.",
                        null,
                        null
                    ));
        };
    }

    public record ErrorConsulta(
            String mensaje,
            Integer intentosRestantes,
            Instant bloqueadoHasta
    ) {
    }


@PostMapping("/cancelar")
public ResponseEntity<?> cancelar(
        @Valid @RequestBody ConsultarReservaRequest datos,
        HttpServletRequest peticion) {

    // Verificar primero el código y el bloqueo de consultas.
    var resultado = controlIntentosService.consultar(
            datos.code(),
            identificarCliente(peticion)
    );

    return switch (resultado.estado()) {

        case ENCONTRADA -> {
            // Cancelar la reserva si cumple las condiciones.
            Reserva reserva =
                    reservaService.cancelarReserva(datos.code());

            ConsultaReservaResponse informacion =
                    resultado.reserva();

            ConsultaReservaResponse respuesta =
                    new ConsultaReservaResponse(
                            reserva.getCodigo(),
                            reserva.getEstado().name()
                                    .toLowerCase(Locale.ROOT),
                            informacion.serviceId(),
                            informacion.stylistId(),
                            reserva.getFecha(),
                            reserva.getHoraInicio(),
                            reserva.getHoraFin()
                    );

            yield ResponseEntity.ok(respuesta);
        }

        case NO_ENCONTRADA ->
            ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorConsulta(
                        "No se encontró una reserva con ese código.",
                        resultado.intentosRestantes(),
                        null
                ));

        case BLOQUEADA, BLOQUEADA_AHORA ->
            ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(new ErrorConsulta(
                        "Las consultas están temporalmente bloqueadas.",
                        0,
                        resultado.bloqueadoHasta()
                ));

        case VACIA ->
            ResponseEntity.badRequest()
                .body(new ErrorConsulta(
                        "Debes ingresar un código de reserva.",
                        null,
                        null
                ));
    };
}

private String identificarCliente(HttpServletRequest peticion) {
    String ipReal = peticion.getHeader("X-Real-IP");

    if (ipReal != null && !ipReal.isBlank()) {
        return ipReal.trim();
    }

    return peticion.getRemoteAddr();
}

}


