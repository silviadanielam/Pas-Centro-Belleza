package com.pascentrodebelleza.backend.service;

import com.pascentrodebelleza.backend.dto.CrearReservaRequest;
import com.pascentrodebelleza.backend.entity.Cliente;
import com.pascentrodebelleza.backend.entity.Estilista;
import com.pascentrodebelleza.backend.entity.Reserva;
import com.pascentrodebelleza.backend.entity.Servicio;
import com.pascentrodebelleza.backend.repository.ClienteRepository;
import com.pascentrodebelleza.backend.repository.EstilistaRepository;
import com.pascentrodebelleza.backend.repository.ReservaRepository;
import com.pascentrodebelleza.backend.repository.ServicioRepository;
import com.pascentrodebelleza.backend.dto.ConsultaReservaResponse;

import java.security.SecureRandom;
import java.time.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.LinkedHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReservaService {

    private static final ZoneId ZONA =
            ZoneId.of("America/Bogota");

    private static final List<Integer> HORAS_INICIO =
            List.of(8, 9, 10, 11, 14, 15, 16, 17);

    private static final String CARACTERES =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final SecureRandom RANDOM =
            new SecureRandom();

    private final ReservaRepository reservaRepository;
    private final ServicioRepository servicioRepository;
    private final EstilistaRepository estilistaRepository;
    private final ClienteRepository clienteRepository;

    public ReservaService(
            ReservaRepository reservaRepository,
            ServicioRepository servicioRepository,
            EstilistaRepository estilistaRepository,
            ClienteRepository clienteRepository) {

        this.reservaRepository = reservaRepository;
        this.servicioRepository = servicioRepository;
        this.estilistaRepository = estilistaRepository;
        this.clienteRepository = clienteRepository;
    }

    // Consultar horarios disponibles
    public List<Integer> consultarHorariosDisponibles(
            String servicioId,
            String estilistaId,
            LocalDate fecha) {

        Servicio servicio = servicioRepository
                .findById(servicioId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "El servicio no existe."));

        if (!estilistaRepository.existsById(estilistaId)) {
            throw new IllegalArgumentException(
                    "El estilista no existe.");
        }

        if (fecha == null
                || fecha.getDayOfWeek() == DayOfWeek.SUNDAY
                || fecha.isBefore(LocalDate.now(ZONA))) {
            return List.of();
        }

        List<Reserva> reservas = reservaRepository
                .findByEstilista_IdAndFechaAndEstado(
                        estilistaId,
                        fecha,
                        Reserva.Estado.CONFIRMADA);

        List<Integer> disponibles = new ArrayList<>();
        Instant ahora = Instant.now();

        for (int inicio : HORAS_INICIO) {

            int fin = inicio
                    + servicio.getDuracionMinutos() / 60;

            boolean dentroDeJornada =
                    (inicio >= 8 && fin <= 12)
                    || (inicio >= 14 && fin <= 18);

            if (!dentroDeJornada) {
                continue;
            }

            Instant instanteInicio = fecha
                    .atTime(inicio, 0)
                    .atZone(ZONA)
                    .toInstant();

            if (instanteInicio.isBefore(
                    ahora.plus(Duration.ofHours(2)))) {
                continue;
            }

            boolean ocupado = reservas.stream()
                    .anyMatch(r ->
                            inicio < r.getHoraFin()
                            && r.getHoraInicio() < fin);

            if (!ocupado) {
                disponibles.add(inicio);
            }
        }

        return disponibles;
    }

    // Registrar una nueva reserva
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Reserva registrarReserva(CrearReservaRequest datos) {

        if (datos == null
                || datos.serviceId() == null
                || datos.stylistId() == null
                || datos.date() == null
                || datos.startHour() == null
                || datos.name() == null
                || datos.phone() == null
                || datos.email() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Faltan datos obligatorios.");
        }

        String nombre = datos.name().trim()
                .replaceAll("\\s+", " ");

        String telefono = datos.phone().trim()
                .replaceAll("\\s+", "");

        String correo = datos.email().trim()
                .toLowerCase(Locale.ROOT);

        if (nombre.length() < 3 || nombre.length() > 80
                || !telefono.matches("\\+?\\d{7,15}")
                || correo.length() > 120
                || !correo.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Los datos del cliente no son válidos.");
        }

        // Comprobar que el servicio existe
        Servicio servicio = servicioRepository
                .findById(datos.serviceId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "El servicio no existe."));

        // Bloquear el registro del estilista durante
        // la transacción para proteger el agendamiento.
        Estilista estilista = estilistaRepository
                .bloquearParaReserva(datos.stylistId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "El estilista no existe."));

        // Revalidar la disponibilidad antes de guardar.
        List<Integer> disponibles =
                consultarHorariosDisponibles(
                        datos.serviceId(),
                        datos.stylistId(),
                        datos.date());

        if (!disponibles.contains(datos.startHour())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El horario ya no está disponible "
                    + "o no cumple las condiciones de reserva.");
        }

        // Guardar los datos del cliente.
        Cliente cliente = clienteRepository.save(
                new Cliente(nombre, telefono, correo));

        // Generar el código único.
        String codigo = generarCodigoUnico();

        // Crear y guardar la reserva confirmada.
        Reserva reserva = new Reserva(
                codigo,
                cliente,
                servicio,
                estilista,
                datos.date(),
                datos.startHour());

        return reservaRepository.save(reserva);
    }

    private String generarCodigoUnico() {

        for (int intento = 0; intento < 100; intento++) {

            StringBuilder codigo = new StringBuilder("PAS-");

            for (int i = 0; i < 8; i++) {
                int posicion = RANDOM.nextInt(
                        CARACTERES.length());

                codigo.append(CARACTERES.charAt(posicion));
            }

            String resultado = codigo.toString();

            if (!reservaRepository.existsByCodigo(resultado)) {
                return resultado;
            }
        }

        throw new IllegalStateException(
                "No fue posible generar un código único.");
    }


@Transactional(readOnly = true)
public ConsultaReservaResponse consultarReserva(String codigo) {

    String codigoNormalizado = codigo.trim()
            .toUpperCase(Locale.ROOT)
            .replaceAll("\\s+", "");

    // Permite consultar el código sin escribir el prefijo PAS-
    if (codigoNormalizado.matches("[A-Z0-9]{8}")) {
        codigoNormalizado = "PAS-" + codigoNormalizado;
    }

    Reserva reserva = reservaRepository
            .findByCodigo(codigoNormalizado)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "No se encontró una reserva con ese código."
                    ));

    return new ConsultaReservaResponse(
            reserva.getCodigo(),
            reserva.getEstado().name().toLowerCase(Locale.ROOT),
            reserva.getServicio().getId(),
            reserva.getEstilista().getId(),
            reserva.getFecha(),
            reserva.getHoraInicio(),
            reserva.getHoraFin()
    );
}


@Transactional(isolation = Isolation.READ_COMMITTED)
public Reserva cancelarReserva(String codigoIngresado) {

    if (codigoIngresado == null
            || codigoIngresado.isBlank()) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debes ingresar un código de reserva.");
    }

    String codigo = codigoIngresado.trim()
            .toUpperCase(Locale.ROOT)
            .replaceAll("\\s+", "");

    if (codigo.matches("[A-Z0-9]{8}")) {
        codigo = "PAS-" + codigo;
    } else if (codigo.matches("PAS[A-Z0-9]{8}")) {
        codigo = "PAS-" + codigo.substring(3);
    }

    // Buscar la reserva y bloquear su registro.
    Reserva reserva = reservaRepository
            .buscarParaCancelar(codigo)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "No se encontró la reserva."));

    // No permitir cancelar dos veces.
    if (reserva.getEstado() == Reserva.Estado.CANCELADA) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "La reserva ya está cancelada.");
    }

    Instant ahora = Instant.now();

    // Convertir la fecha y hora de la cita
    // a un instante en la zona horaria de Colombia.
    Instant inicioCita = reserva.getFecha()
            .atTime(reserva.getHoraInicio(), 0)
            .atZone(ZONA)
            .toInstant();

    // Exigir al menos dos horas de anticipación.
    if (inicioCita.isBefore(
            ahora.plus(Duration.ofHours(2)))) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Faltan menos de dos horas para la cita. "
                + "Comunícate con la recepción.");
    }

    // Actualizar el estado y la fecha de cancelación.
    reserva.cancelar(ahora);

    return reserva;
}


public Map<String, List<Integer>> consultarDisponibilidadMes(
        String servicioId,
        String estilistaId,
        int anio,
        int mes) {

    YearMonth periodo = YearMonth.of(anio, mes);

    Map<String, List<Integer>> disponibilidad =
            new LinkedHashMap<>();

    for (int dia = 1; dia <= periodo.lengthOfMonth(); dia++) {

        LocalDate fecha = periodo.atDay(dia);

        List<Integer> horarios =
                consultarHorariosDisponibles(
                        servicioId,
                        estilistaId,
                        fecha
                );

        disponibilidad.put(fecha.toString(), horarios);
    }

    return disponibilidad;
}


}


