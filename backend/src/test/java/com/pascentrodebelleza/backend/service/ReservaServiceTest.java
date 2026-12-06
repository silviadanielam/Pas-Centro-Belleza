package com.pascentrodebelleza.backend.service;

import com.pascentrodebelleza.backend.entity.Servicio;
import com.pascentrodebelleza.backend.repository.ClienteRepository;
import com.pascentrodebelleza.backend.repository.EstilistaRepository;
import com.pascentrodebelleza.backend.repository.ReservaRepository;
import com.pascentrodebelleza.backend.repository.ServicioRepository;
import com.pascentrodebelleza.backend.entity.Reserva;
import com.pascentrodebelleza.backend.dto.CrearReservaRequest;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Optional;
import java.time.ZonedDateTime;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@ExtendWith(MockitoExtension.class)
class ReservaServiceTest {

    @Mock
    private ReservaRepository reservaRepository;

    @Mock
    private ServicioRepository servicioRepository;

    @Mock
    private EstilistaRepository estilistaRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private ReservaService reservaService;

    @Test
    void noDebeOfrecerHorariosLosDomingos() {

        // Buscar el próximo domingo en Colombia.
        LocalDate domingo = LocalDate
                .now(ZoneId.of("America/Bogota"))
                .with(TemporalAdjusters.next(DayOfWeek.SUNDAY));

        // Simular que el servicio existe.
        Servicio servicio = mock(Servicio.class);

        when(servicioRepository.findById("corte"))
                .thenReturn(Optional.of(servicio));

        // Simular que el estilista existe.
        when(estilistaRepository.existsById("estilista-1"))
                .thenReturn(true);

        // Ejecutar el método real que queremos probar.
        List<Integer> horarios =
                reservaService.consultarHorariosDisponibles(
                        "corte",
                        "estilista-1",
                        domingo
                );

        // Verificar que NO haya horarios disponibles.
        assertTrue(
                horarios.isEmpty(),
                "Los domingos no deben ofrecer horarios."
        );

        // No debería necesitar consultar reservas en MySQL.
        verifyNoInteractions(reservaRepository);
    }


@Test
void servicioDeCuatroHorasDebeRespetarLaJornada() {

    // Buscar el próximo lunes en Colombia.
    LocalDate lunes = LocalDate
            .now(ZoneId.of("America/Bogota"))
            .with(TemporalAdjusters.next(DayOfWeek.MONDAY));

    // Simular un servicio de cuatro horas.
    Servicio servicio = mock(Servicio.class);

    when(servicio.getDuracionMinutos())
            .thenReturn(240);

    when(servicioRepository.findById("mechas"))
            .thenReturn(Optional.of(servicio));

    // Simular que el estilista existe.
    when(estilistaRepository.existsById("estilista-1"))
            .thenReturn(true);

    // Simular que todavía no hay citas ese día.
    when(reservaRepository.findByEstilista_IdAndFechaAndEstado(
            "estilista-1",
            lunes,
            Reserva.Estado.CONFIRMADA
    )).thenReturn(List.of());

    // Consultar los horarios del servicio.
    List<Integer> horarios =
            reservaService.consultarHorariosDisponibles(
                    "mechas",
                    "estilista-1",
                    lunes
            );

    // Solo deben permitirse las 8:00 y las 14:00.
    assertEquals(List.of(8, 14), horarios);
}


@Test
void noDebeOfrecerHorariosQueSeSuperponen() {

    // Buscar el próximo lunes.
    LocalDate lunes = LocalDate
            .now(ZoneId.of("America/Bogota"))
            .with(TemporalAdjusters.next(DayOfWeek.MONDAY));

    // Simular un servicio de mechas de 4 horas.
    Servicio servicio = mock(Servicio.class);

    when(servicio.getDuracionMinutos())
            .thenReturn(240);

    when(servicioRepository.findById("mechas"))
            .thenReturn(Optional.of(servicio));

    // Simular que el estilista existe.
    when(estilistaRepository.existsById("estilista-1"))
            .thenReturn(true);

    // Simular una cita confirmada de 9:00 a 10:00.
    Reserva reservaExistente = mock(Reserva.class);

    when(reservaExistente.getHoraInicio())
            .thenReturn(9);

    when(reservaExistente.getHoraFin())
            .thenReturn(10);

    // Simular que esa reserva ya está ocupando el horario.
    when(reservaRepository.findByEstilista_IdAndFechaAndEstado(
            "estilista-1",
            lunes,
            Reserva.Estado.CONFIRMADA
    )).thenReturn(List.of(reservaExistente));

    // Consultar los horarios para las mechas.
    List<Integer> horarios =
            reservaService.consultarHorariosDisponibles(
                    "mechas",
                    "estilista-1",
                    lunes
            );

    // Solo debe quedar disponible la jornada de la tarde.
    assertEquals(List.of(14), horarios);
}


@Test
void noDebeCancelarConMenosDeDosHorasDeAnticipacion() {

    // Simular una cita que empieza dentro de menos de una hora.
    ZonedDateTime inicioCita = ZonedDateTime
            .now(ZoneId.of("America/Bogota"))
            .plusHours(1)
            .withMinute(0)
            .withSecond(0)
            .withNano(0);

    // Crear una reserva simulada que está confirmada.
    Reserva reserva = mock(Reserva.class);

    when(reserva.getEstado())
            .thenReturn(Reserva.Estado.CONFIRMADA);

    when(reserva.getFecha())
            .thenReturn(inicioCita.toLocalDate());

    when(reserva.getHoraInicio())
            .thenReturn(inicioCita.getHour());

    // Simular que encontramos la reserva mediante su código.
    when(reservaRepository.buscarParaCancelar("PAS-TEST1234"))
            .thenReturn(Optional.of(reserva));

    // Verificar que el sistema rechaza la cancelación.
    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> reservaService.cancelarReserva("PAS-TEST1234")
    );

    // El error esperado es HTTP 409: conflicto.
    assertEquals(HttpStatus.CONFLICT, error.getStatusCode());

    // Verificar que la reserva NO fue cancelada.
    verify(reserva, never()).cancelar(any(Instant.class));
}


@Test
void debePermitirCancelarConMasDeDosHorasDeAnticipacion() {

    // Buscar el próximo lunes para asegurar
    // que la cita esté suficientemente lejos.
    LocalDate lunes = LocalDate
            .now(ZoneId.of("America/Bogota"))
            .with(TemporalAdjusters.next(DayOfWeek.MONDAY));

    // Simular una reserva confirmada.
    Reserva reserva = mock(Reserva.class);

    when(reserva.getEstado())
            .thenReturn(Reserva.Estado.CONFIRMADA);

    when(reserva.getFecha())
            .thenReturn(lunes);

    when(reserva.getHoraInicio())
            .thenReturn(9);

    // Simular que el repositorio encuentra la reserva.
    when(reservaRepository.buscarParaCancelar("PAS-PRUEBA12"))
            .thenReturn(Optional.of(reserva));

    // Ejecutar la cancelación.
    Reserva resultado =
            reservaService.cancelarReserva("PAS-PRUEBA12");

    // Verificar que se devuelve la reserva encontrada.
    assertEquals(reserva, resultado);

    // Comprobar que se llamó al método cancelar().
    verify(reserva).cancelar(any(Instant.class));
}


@Test
void noDebeRegistrarUnaCitaEnHorarioOcupado() {

    // Buscar el próximo lunes para usar una fecha futura.
    LocalDate lunes = LocalDate
            .now(ZoneId.of("America/Bogota"))
            .with(TemporalAdjusters.next(DayOfWeek.MONDAY));

    // Simular el servicio de corte de cabello (1 hora).
    Servicio servicio = mock(Servicio.class);

    when(servicio.getDuracionMinutos())
            .thenReturn(60);

    when(servicioRepository.findById("corte"))
            .thenReturn(Optional.of(servicio));

    // Simular el estilista y su bloqueo para reservar.
    var estilista = mock(
            com.pascentrodebelleza.backend.entity.Estilista.class
    );

    when(estilistaRepository.bloquearParaReserva("estilista-1"))
            .thenReturn(Optional.of(estilista));

    when(estilistaRepository.existsById("estilista-1"))
            .thenReturn(true);

    // Ya existe una cita de 9:00 a 10:00.
    Reserva reservaExistente = mock(Reserva.class);

    when(reservaExistente.getHoraInicio())
            .thenReturn(9);

    when(reservaExistente.getHoraFin())
            .thenReturn(10);

    when(reservaRepository.findByEstilista_IdAndFechaAndEstado(
            "estilista-1",
            lunes,
            Reserva.Estado.CONFIRMADA
    )).thenReturn(List.of(reservaExistente));

    // Otro cliente intenta reservar el mismo horario.
    CrearReservaRequest solicitud = new CrearReservaRequest(
            "corte",
            "estilista-1",
            lunes,
            9,
            "Cliente de Prueba",
            "3001234567",
            "prueba@example.com"
    );

    // Debe rechazar el registro con HTTP 409.
    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> reservaService.registrarReserva(solicitud)
    );

    assertEquals(HttpStatus.CONFLICT, error.getStatusCode());

    // No debe guardar un cliente ni una nueva reserva.
    verifyNoInteractions(clienteRepository);

    verify(reservaRepository, never())
            .save(any(Reserva.class));
}


}


