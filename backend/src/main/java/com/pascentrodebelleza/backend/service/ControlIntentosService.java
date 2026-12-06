package com.pascentrodebelleza.backend.service;

import com.pascentrodebelleza.backend.dto.ConsultaReservaResponse;
import com.pascentrodebelleza.backend.entity.ControlIntentos;
import com.pascentrodebelleza.backend.entity.Reserva;
import com.pascentrodebelleza.backend.repository.ControlIntentosRepository;
import com.pascentrodebelleza.backend.repository.ReservaRepository;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ControlIntentosService {

    private static final int MAX_INTENTOS = 5;

    private static final Duration DURACION_BLOQUEO =
            Duration.ofMinutes(30);

    private final ControlIntentosRepository controlRepository;
    private final ReservaRepository reservaRepository;

    public ControlIntentosService(
            ControlIntentosRepository controlRepository,
            ReservaRepository reservaRepository) {

        this.controlRepository = controlRepository;
        this.reservaRepository = reservaRepository;
    }

    public enum EstadoConsulta {
        ENCONTRADA,
        NO_ENCONTRADA,
        BLOQUEADA,
        BLOQUEADA_AHORA,
        VACIA
    }

    public record ResultadoConsulta(
            EstadoConsulta estado,
            ConsultaReservaResponse reserva,
            int intentosRestantes,
            Instant bloqueadoHasta
    ) {
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ResultadoConsulta consultar(
            String codigoIngresado,
            String identificadorCliente) {

        String codigo = normalizarCodigo(codigoIngresado);

        // HU-07: el campo vacío no cuenta como intento.
        if (codigo.isEmpty()) {
            return new ResultadoConsulta(
                    EstadoConsulta.VACIA, null, 0, null);
        }

        // Crear el control si no existe y bloquear
        // su registro durante la consulta.
        controlRepository.crearSiNoExiste(identificadorCliente);

        ControlIntentos control = controlRepository
                .bloquearRegistro(identificadorCliente)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "No se encontró el control de intentos."));

        Instant ahora = Instant.now();
        Instant bloqueadoHasta = control.getBloqueadoHasta();

        // Comprobar si todavía está bloqueado.
        if (bloqueadoHasta != null) {

            if (ahora.isBefore(bloqueadoHasta)) {
                return new ResultadoConsulta(
                        EstadoConsulta.BLOQUEADA,
                        null, 0, bloqueadoHasta);
            }

            // Los 30 minutos ya transcurrieron.
            control.setIntentosFallidos(0);
            control.setBloqueadoHasta(null);
        }

        // Buscar la reserva en MySQL.
        Optional<Reserva> encontrada =
                reservaRepository.findByCodigo(codigo);

        if (encontrada.isPresent()) {

            Reserva reserva = encontrada.get();

            // Una consulta correcta reinicia el contador.
            control.setIntentosFallidos(0);
            control.setBloqueadoHasta(null);

            ConsultaReservaResponse respuesta =
                    new ConsultaReservaResponse(
                            reserva.getCodigo(),
                            reserva.getEstado().name()
                                    .toLowerCase(Locale.ROOT),
                            reserva.getServicio().getId(),
                            reserva.getEstilista().getId(),
                            reserva.getFecha(),
                            reserva.getHoraInicio(),
                            reserva.getHoraFin()
                    );

            return new ResultadoConsulta(
                    EstadoConsulta.ENCONTRADA,
                    respuesta, MAX_INTENTOS, null);
        }

        // Registrar consulta incorrecta.
        int intentos = control.getIntentosFallidos() + 1;
        control.setIntentosFallidos(intentos);

        if (intentos >= MAX_INTENTOS) {

            Instant finBloqueo =
                    ahora.plus(DURACION_BLOQUEO);

            control.setBloqueadoHasta(finBloqueo);

            return new ResultadoConsulta(
                    EstadoConsulta.BLOQUEADA_AHORA,
                    null, 0, finBloqueo);
        }

        return new ResultadoConsulta(
                EstadoConsulta.NO_ENCONTRADA,
                null, MAX_INTENTOS - intentos, null);
    }

    private String normalizarCodigo(String codigo) {

        if (codigo == null) {
            return "";
        }

        String normalizado = codigo.trim()
                .toUpperCase(Locale.ROOT)
                .replaceAll("\\s+", "");

        if (normalizado.matches("[A-Z0-9]{8}")) {
            return "PAS-" + normalizado;
        }

        if (normalizado.matches("PAS[A-Z0-9]{8}")) {
            return "PAS-" + normalizado.substring(3);
        }

        return normalizado;
    }
}

