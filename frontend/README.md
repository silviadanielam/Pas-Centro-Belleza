# Pas Brilla Citas Belleza

## Pas Centro de Belleza — Prototipo funcional de agendamiento de citas

**INSTRUCCIÓN FUNDAMENTAL: IMPLEMENTA TODO EN ESTA MISMA GENERACIÓN.**

Eres un diseñador UX/UI y desarrollador web. Construye una aplicación web interactiva y funcional para la demostración académica de «Pas Centro de Belleza», una peluquería ubicada en Sogamoso, Boyacá, Colombia. **No entregues solo el diseño estático, una propuesta, wireframes o un plan. Genera la aplicación completa y navegable ahora, con los flujos de reserva, consulta y cancelación funcionando.**

El bloque final «Historias de usuario y criterios de aceptación» contiene **9 historias y 60 criterios de aceptación exactos de la estudiante**. Es la referencia funcional de este proyecto: respeta su alcance y sus identificadores, y aplica todos los criterios que puedan demostrarse con un prototipo local. No agregues funcionalidades que no se han solicitado. Cuando haya diferencias entre texto genérico y reglas concretas de este prompt, prioriza estas reglas concretas.

### A. Arquitectura y alcance obligatorio

- **SOLO módulo de clientes.** No crear panel de administrador, autenticación, cuentas de clientes, pagos, tienda, inventario, chatbots, WhatsApp integrado, notificaciones reales, ni funcionalidades administrativas.
- Crear una SPA responsive o sitio multipágina bien enlazado, con **exactamente cuatro apartados visibles en el menú principal:** `Inicio`, `Servicios`, `Agendar cita` y `Mi reserva`. En móvil, menú responsive accesible. La navegación debe funcionar y conservar coherentemente la información de cada formulario.
- Prototipo interactivo en **español de Colombia**, con fechas y formatos de hora fáciles de leer; manejar reglas temporales usando la zona horaria **America/Bogota** de forma consistente. Calcular siempre contra la fecha/hora actual y **no usar una fecha fija** como fecha «de hoy».
- **Para maximizar la funcionalidad en un solo prompt, utiliza datos ficticios y persistencia local en `localStorage`** para reservas, estado y consultas. No conectar servicios de pago, no exigir credenciales, no depender de claves API ni de bases de datos externas. Manejar errores de almacenamiento con mensajes comprensibles. El prototipo debe seguir funcionando después de recargar en el mismo navegador.
- Importante: la persistencia local es **solo para la demostración**; no implica datos compartidos entre dispositivos, autenticación real, ni bloqueo de seguridad a nivel de servidor. No afirmar ni etiquetar estas garantías como implementadas. No usar datos personales auténticos de clientes.
- Diseñar componentes claros y reutilizables, con estado coherente, botones que sí respondan, mensajes de validación accesibles, manejo de vacíos, y navegación usable con teclado y móvil. **Priorizar reglas y funcionamiento sobre adornos**.

### B. Identidad visual y estructura pública

Identidad visual moderna, elegante, cálida y minimalista, pensada para un salón de belleza: fondos crema/marfil, beige, acentos rosa empolvado o taupe, tipografía sofisticada en títulos y texto muy legible en cuerpos, tarjetas suaves, márgenes amplios, botones contrastados y fotografías relevantes de calidad que puedan usarse legalmente. Evita saturación, textos de relleno, plantillas genéricas o información inventada de la peluquería. Si alguna imagen no carga, mostrar una presentación cuidada sin romper el diseño.

**Menú fijo o visible:** Inicio | Servicios | Agendar cita | Mi reserva. La sección «Agendar cita» siempre accesible desde el menú.

**Inicio:**
- Hero/banner con fotografía elegante, título «Pas Centro de Belleza», frase de bienvenida breve y **botón «Agendar cita» dentro del banner**.
- Sección inferior corta sobre el salón y sus servicios, con **SEGUNDO botón «Agendar cita» al final del Inicio**. Los DOS botones dirigen al mismo flujo funcional de la sección Agendar cita; no crear dos flujos distintos.
- Diseño sobrio, sin blog, tienda, reseñas inventadas, precios ni secciones innecesarias.

**Servicios:**
- Cuatro tarjetas claras, con título, descripción breve, imagen relevante y duración estimada (la misma duración fija que se usa para la reserva):
  1. «Corte de cabello»: **1 hora**.
  2. «Retoque de raíces»: **2 horas**.
  3. «Tinte completo (un solo tono)»: **3 horas**.
  4. «Mechas, reflejos o balayage»: **4 horas**.
- Agregar un bloque informativo **«Servicios especiales y cambios personalizados»**: requieren valoración previa; solicitar comunicarse directamente con la peluquería. **NO** incluir este bloque como quinto servicio reservable, ni en opciones del formulario.
- Un botón «Agendar cita» que navegue al flujo real de reserva.

**Agendar cita:** recorrido de **tres pasos**, con indicador de progreso y controles «Anterior/Siguiente» según corresponda:
1. «Servicio y profesional»: mostrar cuatro servicios y cinco estilistas en tarjetas/selectores elegantes; el cliente puede elegir primero el servicio o primero el profesional, **sin dependencia obligatoria del orden**. Mostrar elección vigente y duración. Si cambia uno u otro, borrar cualquier horario previamente seleccionado y recalcular la disponibilidad.
2. «Fecha y horario»: mostrar un **calendario interactivo real**, con domingos y fechas pasadas no reservables. Una vez escogida la fecha, mostrar solo los inicios de citas válidos para ese servicio y estilista. Si no hay cupos, mensaje y opción de elegir otra fecha o profesional. Mostrar franja inicio–fin para cada opción.
3. «Datos y confirmación»: recoger **nombre completo, teléfono y correo electrónico**, obligatorios; **no pedir dirección**. Validar nombre no vacío, formato razonable de teléfono (permitir prefijo `+` opcional y entre 7 y 15 dígitos sin símbolos impropios) y correo con sintaxis válida. Mostrar resumen detallado (nombre, servicio, estilista, fecha, hora inicial/final, duración). Al pulsar «Confirmar cita», **revalidar** reglas de disponibilidad y registrar la reserva únicamente si continúa siendo válida. Mostrar éxito real con estado «Confirmada», **código único alfanumérico**, detalles y control para copiar el código (con alternativa seleccionable si falla copiar). No generar códigos al solo abrir el formulario ni confirmar falsamente sin guardar.

**Mi reserva:**
- Campo para introducir código y botón para consultar; sin iniciar sesión. Buscar únicamente una cita que coincida con el código; jamás mostrar una lista pública de todas las reservas.
- Código correcto: mostrar servicio, estilista, fecha, hora y estado «Confirmada»/«Cancelada».
- Código incorrecto: mensaje neutro sin revelar información ajena. Campo vacío: validación y no contar como intento fallido.
- Si «Confirmada» y la cita comienza **dentro de al menos dos horas**, ofrecer «Cancelar cita», solicitar confirmación y permitir regresar sin cambios. Confirmada la cancelación: guardar estado «Cancelada» y liberar el intervalo para futuras reservas. Si faltan menos de dos horas: deshabilitar cancelación y explicar que debe comunicarse con recepción. Si la reserva ya está «Cancelada»: permitir verla pero no volverla a cancelar. Permitir consulta posterior mediante el mismo código.

**Footer común:** nombre Pas Centro de Belleza, ubicación general «Sogamoso, Boyacá», horario «Lunes a sábado: 8:00 a. m. a 12:00 m. y 2:00 p. m. a 6:00 p. m. / Domingos: cerrado» y mensaje de contacto para consultas presenciales o valoración previa. **No inventar** dirección específica, teléfono, email, precios ni cuentas de redes sociales. Si no se conocen datos de contacto, no inventar enlaces o botones que simulen contacto externo.

### C. Datos y reglas exactas del negocio

- Cinco estilistas independientes: nombres provisionales «Estilista 1» ... «Estilista 5». Todos ofrecen los cuatro servicios y comparten jornada base **lunes a sábado de 08:00–12:00 y 14:00–18:00**; descanso **12:00–14:00**, domingo cerrado. Ocho horas diarias de atención.
- La **duración depende del servicio**, no del estilista. Las duraciones son **60, 120, 180 o 240 minutos**, sin rangos variables dentro de esta versión.
- Las citas **comienzan en horas exactas**, nunca a las y media. Para una fecha determinada, generar inicios candidatos a 08:00, 09:00, 10:00, 11:00, 14:00, 15:00, 16:00 y 17:00, **filtrando** los inicios que no permitan completar la duración entera dentro de una misma franja (fin <= 12:00 o fin <= 18:00 según franja). Ejemplos: servicio de 4 horas puede comenzar solo a 08:00 o 14:00; servicio de 3 horas a 08:00, 09:00, 14:00 o 15:00, si no hay otras reservas.
- Una reserva confirmada ocupa un intervalo semiabierto `[inicio, fin)`. Para el **mismo profesional y misma fecha**, dos reservas se superponen cuando `nueva.inicio < existente.fin && existente.inicio < nueva.fin`. Impedir cualquier solapamiento; permitir citas consecutivas justo donde acaba la anterior. Reservas canceladas **no ocupan** el intervalo. Estilistas distintos tienen agendas independientes.
- **Anticipación mínima de 2 horas** desde el momento real de intentar reservar hasta el inicio. Si es exactamente 2 horas, se permite. Si son menos, se impide. No permitir fechas/horas pasadas.
- **Cancelación** con la misma condición: solo si faltan **2 horas o más** para empezar. Exactamente 2 horas, sí; menos, no.
- Guardar para cada reserva: identificador interno, **código alfanumérico único e impredecible en el contexto del prototipo**, nombre, teléfono, email, servicio, estilista, fecha, hora de inicio, hora de fin, estado, fecha de creación, y fecha de cancelación cuando aplique. Comprobar que el código no existe antes de asignarlo; por ejemplo prefijo `PAS-` + 8 caracteres alfanuméricos aleatorios. En lo posible usar un generador aleatorio seguro del entorno; no presentar esto como seguridad real de servidor.
- Si se valida el formulario y el horario deja de estar libre antes del último clic, **no guardar**, mostrar conflicto y ofrecer volver a elegir. Volver a validar también anticipación mínima y jornada al confirmar.
- Control de consultas fallidas en la simulación **por navegador**: contar códigos no encontrados; al quinto intento fallido consecutivo, impedir consultas durante **30 minutos reales** y mostrar mensaje. El bloqueo persiste al recargar usando almacenamiento local; tras 30 minutos, desbloquear y reiniciar el contador. Un código válido antes del quinto intento reinicia el contador. El formulario vacío no cuenta como intento. Esto es una **simulación de comportamiento UX**, no garantía de protección contra evasión del bloqueo por otros navegadores o borrado de datos.
- Los domingos NO se pueden elegir; los sábados sí; festivos no tienen una regla propia en este prototipo (no inventar bloqueos de festivos). Asegurarse de comparar fechas como fechas en Colombia y no desplazar un día por problemas UTC.
- No enviar correos/SMS/WhatsApp reales. Mostrar el código **en pantalla** para que el usuario lo conserve; permitir copiarlo.

### D. Comportamientos y ejemplos de prueba que deben funcionar

1. Con un horario futuro libre para «Estilista 1», reservar «Retoque de raíces» 09:00–11:00 y luego comprobar que **08:00–09:00** y **11:00–12:00** podrían seguir ofreciéndose para «Corte de cabello» (si no están ocupados y cumplen anticipación); pero no ofrecer una cita de dos horas que toque 09:00–11:00.
2. Una reserva para «Estilista 1» no bloquea esa misma franja a «Estilista 2».
3. Un servicio de 4 horas no puede atravesar el almuerzo ni terminar fuera de la jornada.
4. Si cambio el servicio o el estilista después de elegir horario, el horario se desmarca y se vuelve a calcular; se puede seleccionar ambos en cualquier orden.
5. Si registro una cita correctamente, copiar el código y consultarlo en «Mi reserva» del **mismo navegador** debe mostrarla con estado «Confirmada».
6. Si cancelo con plazo válido, cambia a «Cancelada», aparece así al consultar y el horario se libera para otra reserva.
7. No se pueden reservar domingos, horarios pasados, espacios con menos de 2 horas de anticipación, ni superposiciones.
8. Cinco códigos inexistentes consecutivos activan bloqueo por 30 minutos; no revelar datos de otras citas. Un código correcto antes del quinto intento reinicia el contador.
9. Todo debe funcionar al recargar la página en el mismo navegador gracias a `localStorage`.
10. Incluir estados de carga y error pertinentes, así como mensajes de éxito/fracaso claros, no solo apariencia.

### E. Prioridades, limitaciones y resultado final

**Prioridad 1:** agendar, actualizar disponibilidad, consultar y cancelar correctamente (lo esencial de las historias). **Prioridad 2:** validaciones y protección UX por código. **Prioridad 3:** diseño visual bello, responsive y accesible.

Implementa **todos los flujos anteriores en ESTA respuesta de construcción**, no dejes deliberadamente funciones para próximas iteraciones ni regreses solo un plan. Evita botones muertos, enlaces inventados y formularios sin procesamiento. Se permiten datos de prueba ficticios y una simulación local; si una garantía avanzada no es realizable sin backend (por ejemplo concurrencia entre dispositivos, seguridad real), no afirmes que existe. No inventes testimonios, ubicación exacta ni nombres de trabajadores.

**Importante:** los códigos HU-* que aparecen en la sección siguiente son las referencias para las pruebas académicas. Puedes usarlos en comentarios internos del código; no hace falta imprimir los 60 identificadores en la interfaz del cliente. No crear un módulo administrativo ni un informe académico automático dentro de la web.

**Construye y muestra la aplicación completa en la vista previa.**

---

# HISTORIAS DE USUARIO Y CRITERIOS DE ACEPTACIÓN — DOCUMENTO ÍNTEGRO

Las 9 historias y sus 60 criterios que siguen son el documento original de referencia. No eliminar ni renumerar los códigos de criterios. No interpretar un requisito técnico de producción como «cumplido» cuando únicamente se ha simulado su experiencia visual.

## 1.     Historias de Usuario y Criterios de Aceptación

**Proyecto:** Sistema web de agendamiento de citas — Pas Centro de Belleza

### HU-01. Consulta de servicios

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero consultar los servicios que ofrece la peluquería y conocer su duración estimada, para identificar el procedimiento que necesito antes de agendar una cita.

**Criterios de aceptación**

**HU-01-CA-01. Visualización de servicios.**

Dado que el cliente ingresa a la sección «Servicios», cuando se carga el catálogo, entonces el sistema debe mostrar los cuatro servicios disponibles para agendamiento: corte de cabello, retoque de raíces, tinte completo y mechas, reflejos o balayage.

**HU-01-CA-02. Información de duración.**

Dado que el cliente consulta los servicios, cuando visualiza la información de cada uno, entonces el sistema debe indicar su duración estimada: 1 hora para corte, 2 horas para retoque de raíces, 3 horas para tinte completo y 4 horas para mechas, reflejos o balayage.

**HU-01-CA-03. Servicios especiales.**

Dado que un cliente necesita un procedimiento diferente de los cuatro servicios definidos, cuando consulta la sección de servicios, entonces debe encontrar información que indique que los procedimientos especiales requieren valoración previa y comunicación directa con el establecimiento.

**HU-01-CA-04. Acceso al agendamiento.**

Dado que el cliente se encuentra en la sección «Servicios», cuando selecciona el botón «Agendar cita», entonces el sistema debe dirigirlo a la sección de agendamiento.

**HU-01-CA-05. Restricción de servicios agendables.**

Dado que el cliente ingresa al formulario de agendamiento, cuando consulta las opciones de servicio, entonces únicamente deben aparecer los cuatro servicios habilitados para reserva en línea, sin incluir los procedimientos especiales.

## 2.   HU-02. Selección de servicio y profesional

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero seleccionar el servicio y el profesional de mi preferencia, en el orden que considere más conveniente, para personalizar mi cita antes de consultar los horarios disponibles.

**Requerimientos relacionados:** RF01 y RF02.

**Criterios de aceptación**

**HU-02-CA-01. Visualización de profesionales.** Dado que el cliente ingresa a la sección «Agendar cita», cuando consulta las opciones de profesionales, entonces el sistema debe mostrar los cinco estilistas registrados en el prototipo.

**HU-02-CA-02. Selección inicial del servicio.** Dado que el cliente todavía no ha seleccionado un profesional, cuando elige uno de los cuatro servicios disponibles, entonces el sistema debe conservar esa selección y permitirle escoger posteriormente un estilista.

**HU-02-CA-03. Selección inicial del profesional.** Dado que el cliente todavía no ha seleccionado un servicio, cuando elige uno de los cinco estilistas, entonces el sistema debe conservar esa selección y permitirle escoger posteriormente un servicio.

**HU-02-CA-04. Visualización de las selecciones.** Dado que el cliente ha seleccionado un servicio y un profesional, cuando continúa con el proceso de agendamiento, entonces el sistema debe mostrar ambas selecciones para que pueda comprobar que son correctas.

**HU-02-CA-05. Cambio de servicio.** Dado que el cliente ha seleccionado previamente un servicio, cuando decide cambiarlo, entonces el sistema debe actualizar la duración de la cita y recalcular la disponibilidad correspondiente.

**HU-02-CA-06. Cambio de profesional.** Dado que el cliente ha seleccionado previamente un estilista, cuando decide cambiarlo por otro, entonces el sistema debe consultar la disponibilidad del nuevo profesional.

**HU-02-CA-07. Actualización del horario seleccionado.** Dado que el cliente ya ha seleccionado un horario, cuando modifica el servicio o el profesional, entonces el sistema debe eliminar la selección anterior del horario para evitar confirmar una reserva con información desactualizada.

## 3.   HU-03. Consulta de fechas y horarios disponibles

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero consultar mediante un calendario las fechas y horarios disponibles según el servicio y profesional seleccionados, para elegir un espacio de atención que se ajuste a mis necesidades.

**Requerimientos relacionados:** RF03, RF19, RF20 y RF22.

**Criterios de aceptación**

**HU-03-CA-01. Visualización del calendario.** Dado que el cliente ha seleccionado un servicio y un profesional, cuando accede a la selección de fecha, entonces el sistema debe presentar un calendario interactivo que permita escoger un día habilitado para agendamiento.

**HU-03-CA-02. Consulta de horarios.** Dado que el cliente ha seleccionado una fecha, cuando el sistema consulta la disponibilidad, entonces debe mostrar los horarios en los que el profesional puede atender el servicio completo.

**HU-03-CA-03. Jornada laboral.** Dado que los cinco profesionales tienen una jornada predefinida de ocho horas de atención, cuando el cliente consulta los horarios, entonces el sistema debe considerar las franjas de 8:00 a. m. a 12:00 m. y de 2:00 p. m. a 6:00 p. m.

**HU-03-CA-04. Restricción del descanso.** Dado que el descanso de almuerzo está establecido entre las 12:00 m. y las 2:00 p. m., cuando se calculan los horarios, entonces el sistema no debe permitir reservas que coincidan total o parcialmente con ese período.

**HU-03-CA-05. Duración completa del servicio.** Dado que cada servicio tiene una duración definida, cuando el sistema calcula la disponibilidad, entonces debe permitir únicamente horarios en los que el servicio completo pueda realizarse dentro de una de las franjas de atención.

**HU-03-CA-06. Inicio de citas.** Dado que el prototipo utiliza intervalos de inicio de una hora, cuando muestra las alternativas disponibles, entonces las citas deben comenzar en horas completas, sin ofrecer inicios en fracciones de media hora.

**HU-03-CA-07. Fechas y horas pasadas.** Dado que el cliente consulta el calendario, cuando intenta seleccionar una fecha u hora anterior al momento actual, entonces el sistema debe impedir la reserva.

**HU-03-CA-08. Anticipación mínima.** Dado que las citas deben solicitarse con al menos dos horas de anticipación, cuando el cliente intenta reservar un horario cuyo inicio está a menos de dos horas del momento actual, entonces el sistema debe impedir su selección. Un horario que comienza exactamente dos horas después sí cumple esta condición.

**HU-03-CA-09. Ausencia de horarios disponibles.** Dado que el profesional no tiene espacios suficientes para el servicio en la fecha seleccionada, cuando el cliente consulta la disponibilidad, entonces el sistema debe mostrar un mensaje informativo y permitir cambiar la fecha, el servicio o el profesional.

**HU-03-CA-10. Selección de horario.** Dado que existen horarios disponibles, cuando el cliente selecciona uno, entonces el sistema debe conservar la fecha y la hora elegidas y permitir continuar al registro de la cita.

## 4.     HU-04. Validación de disponibilidad y prevención de conflictos

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero que el sistema verifique la disponibilidad real del profesional antes de confirmar mi reserva, para evitar que mi cita coincida con otra atención previamente programada.

**Requerimientos relacionados:** RF11, RF19 y RF23.

**Criterios de aceptación**

**HU-04-CA-01. Prevención de horarios superpuestos.** Dado que un estilista tiene una cita previamente registrada, cuando otro cliente consulta su disponibilidad, entonces el sistema debe impedir seleccionar horarios cuyo intervalo de atención se superponga con la reserva existente.

**HU-04-CA-02. Validación de citas consecutivas.** Dado que un estilista tiene una cita programada de 9:00 a 11:00 a. m., cuando otro cliente solicita un corte de una hora, entonces el sistema puede ofrecer los espacios de 8:00 a 9:00 a. m. y de 11:00 a 12:00 m., siempre que se encuentren libres y cumplan las demás restricciones.

**HU-04-CA-03. Validación de duración insuficiente.** Dado que un profesional dispone de un espacio libre de una hora, cuando el cliente intenta agendar un servicio de dos, tres o cuatro horas, entonces el sistema debe impedir utilizar ese espacio por no contar con tiempo suficiente.

**HU-04-CA-04. Verificación antes de confirmar.** Dado que el cliente ha seleccionado un horario disponible, cuando solicita confirmar la reserva, entonces el sistema debe comprobar nuevamente que el intervalo seleccionado continúe libre.

**HU-04-CA-05. Horario ocupado durante el proceso.** Dado que el horario seleccionado deja de estar disponible antes de confirmar la reserva, cuando el cliente intenta finalizar el agendamiento, entonces el sistema debe rechazar la solicitud, informar que el horario ya no está disponible y permitir seleccionar otro.

## 5.     HU-05. Registro de información del cliente

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero ingresar mis datos personales y revisar la información de la cita seleccionada, para solicitar una reserva con los datos necesarios para identificarme.

**Requerimiento relacionado:** RF04.

**Criterios de aceptación**

**HU-05-CA-01. Visualización del formulario.** Dado que el cliente ha seleccionado un servicio, profesional, fecha y horario disponible, cuando continúa con el agendamiento, entonces el sistema debe mostrar un formulario con los campos de nombre completo, teléfono y correo electrónico.

**HU-05-CA-02. Campos obligatorios.** Dado que los tres datos personales son obligatorios, cuando el cliente intenta continuar sin completar alguno de ellos, entonces el sistema debe impedir el registro e identificar el campo que falta.

**HU-05-CA-03. Validación del correo electrónico.** Dado que el cliente está ingresando su correo electrónico, cuando proporciona un valor que no cumple un formato de dirección de correo válido, entonces el sistema debe mostrar un mensaje de validación e impedir continuar hasta corregirlo.

**HU-05-CA-04. Validación del teléfono.** Dado que el cliente debe ingresar un número telefónico, cuando introduce caracteres o un formato que no corresponden con las condiciones establecidas para este campo, entonces el sistema debe informar el error y solicitar su corrección.

**HU-05-CA-05. Revisión de los datos de reserva.** Dado que el cliente ha completado correctamente sus datos, cuando llega a la confirmación, entonces el sistema debe mostrar un resumen con el nombre del cliente, servicio, profesional, fecha, hora de inicio y duración de la cita.

**HU-05-CA-06. Prevención de registros incompletos.** Dado que todavía falta algún dato obligatorio o alguna selección necesaria para la cita, cuando el cliente intenta confirmarla, entonces el sistema debe impedir su registro hasta completar la información requerida.

## 6.     HU-06. Confirmación de reserva y generación de código único

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero recibir una confirmación de mi cita y un código único de reserva, para tener constancia del agendamiento y poder consultar o cancelar la cita posteriormente.

**Requerimientos relacionados:** RF04 y RF05.

**Criterios de aceptación**

**HU-06-CA-01. Confirmación de una reserva válida.** Dado que el cliente ha proporcionado todos los datos requeridos y el horario continúa disponible, cuando confirma la reserva, entonces el sistema debe registrar correctamente la cita.

**HU-06-CA-02. Estado inicial.** Dado que la cita se ha registrado correctamente, cuando el sistema muestra su confirmación, entonces la reserva debe tener el estado inicial «Confirmada».

**HU-06-CA-03. Generación del código.** Dado que se ha confirmado una cita, cuando el sistema finaliza el registro, entonces debe generar un código alfanumérico único asociado a la reserva.

**HU-06-CA-04. Unicidad del código.** Dado que existen reservas previamente registradas, cuando se genera una nueva, entonces el código asignado no debe coincidir con el de ninguna otra reserva.

**HU-06-CA-05. Visualización de la confirmación.** Dado que el proceso finalizó correctamente, cuando se presenta la pantalla de confirmación, entonces el cliente debe visualizar el código de reserva y la información principal de la cita.

**HU-06-CA-06. Conservación del código.** Dado que el cliente necesitará el código para consultar o cancelar la cita, cuando se muestra la confirmación, entonces el sistema debe indicarle que conserve el código y ofrecer una forma sencilla de copiarlo.

**HU-06-CA-07. Actualización de disponibilidad.** Dado que la reserva fue confirmada, cuando se consulta nuevamente la agenda del profesional, entonces el intervalo ocupado por esa cita debe dejar de estar disponible para otras reservas superpuestas.

## 7.     HU-07. Consulta de reservas mediante código único

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero consultar los datos y el estado de una cita utilizando mi código de reserva, para verificar la información de mi agendamiento sin necesidad de comunicarme con la recepción.

**Requerimientos relacionados:** RF06 y RF13.

**Criterios de aceptación**

**HU-07-CA-01. Acceso a la consulta.** Dado que el cliente ingresa a la sección «Mi reserva», cuando se carga la página, entonces el sistema debe mostrar un campo para ingresar el código de reserva y una opción para consultar la cita.

**HU-07-CA-02. Consulta con código válido.** Dado que el cliente ingresa un código correspondiente a una cita registrada, cuando solicita la consulta, entonces el sistema debe mostrar la información asociada a esa reserva.

**HU-07-CA-03. Información de la reserva.** Dado que el sistema encuentra una reserva, cuando muestra sus detalles, entonces debe presentar el servicio, profesional, fecha, hora y estado actual de la cita.

**HU-07-CA-04. Consulta de reserva cancelada.** Dado que el código corresponde a una cita cancelada, cuando el cliente realiza la consulta, entonces el sistema debe mostrar la reserva con el estado «Cancelada».

**HU-07-CA-05. Código inexistente.** Dado que el cliente ingresa un código que no corresponde a ninguna reserva, cuando realiza la consulta, entonces el sistema debe mostrar un mensaje indicando que no se encontró la cita, sin revelar información de otras reservas.

**HU-07-CA-06. Campo vacío.** Dado que el cliente intenta consultar una reserva sin ingresar un código, cuando selecciona la opción de búsqueda, entonces el sistema debe solicitar el código antes de continuar.

**HU-07-CA-07. Protección de información.** Dado que el cliente consulta una reserva mediante un código válido, cuando se muestran los resultados, entonces el sistema debe presentar únicamente la información correspondiente a ese código, sin mostrar listados o datos de reservas ajenas.

## 8.     HU-08. Control de intentos fallidos de consulta

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero que el sistema limite los intentos incorrectos de consulta mediante códigos de reserva, para reducir el riesgo de accesos no autorizados a la información de las citas.

**Requerimiento relacionado:** RF12.

**Criterios de aceptación**

**HU-08-CA-01. Registro de intentos incorrectos.** Dado que el cliente ingresa un código inexistente, cuando realiza una consulta fallida, entonces el sistema debe registrar el intento dentro del mecanismo de control establecido.

**HU-08-CA-02. Límite de intentos.** Dado que se permiten como máximo cinco intentos fallidos consecutivos, cuando se produce el quinto intento incorrecto, entonces el sistema debe activar un bloqueo temporal de nuevas consultas.

**HU-08-CA-03. Duración del bloqueo.** Dado que se ha activado el bloqueo, cuando el cliente intenta consultar una reserva durante los siguientes 30 minutos, entonces el sistema debe impedir la consulta y mostrar un mensaje informativo.

**HU-08-CA-04. Restablecimiento del acceso.** Dado que el cliente ha completado los 30 minutos de bloqueo, cuando intenta realizar una nueva consulta, entonces el sistema debe permitir nuevamente el ingreso de códigos.

**HU-08-CA-05. Consulta correcta antes del bloqueo.** Dado que el cliente ha realizado menos de cinco intentos fallidos consecutivos, cuando ingresa un código válido, entonces el sistema debe permitir la consulta y reiniciar el contador de intentos fallidos consecutivos.

## 9.     HU-09. Cancelación de reservas

**Historia de usuario**

Como cliente de Pas Centro de Belleza, quiero cancelar una cita mediante su código de reserva cuando cumpla las condiciones establecidas, para liberar el horario cuando no pueda asistir al establecimiento.

**Requerimientos relacionados:** RF07, RF08, RF21 y RF24.

**Criterios de aceptación**

**HU-09-CA-01. Acceso a la cancelación.** Dado que el cliente consulta correctamente una cita confirmada mediante su código, cuando la reserva cumple las condiciones de cancelación, entonces el sistema debe mostrar la opción «Cancelar cita».

**HU-09-CA-02. Confirmación de la operación.** Dado que el cliente selecciona la opción de cancelar una cita, cuando el sistema presenta una solicitud de confirmación, entonces debe permitir confirmar la cancelación o regresar sin modificar la reserva.

**HU-09-CA-03. Cancelación exitosa.** Dado que la cita tiene estado «Confirmada» y cumple el plazo permitido, cuando el cliente confirma la cancelación, entonces el sistema debe actualizar el estado a «Cancelada» y mostrar un mensaje indicando que la operación se realizó correctamente.

**HU-09-CA-04. Anticipación mínima para cancelar.** Dado que una cita debe cancelarse con al menos dos horas de anticipación, cuando el cliente intenta cancelarla faltando menos de dos horas para su inicio, entonces el sistema debe impedir la cancelación y mostrar un mensaje indicando que debe comunicarse con la recepción.

**HU-09-CA-05. Cancelación en el límite permitido.** Dado que faltan exactamente dos horas para el inicio de una cita confirmada, cuando el cliente solicita la cancelación, entonces el sistema debe permitirla, siempre que se cumplan las demás condiciones.

**HU-09-CA-06. Liberación del horario.** Dado que una reserva ha sido cancelada correctamente, cuando otro cliente consulta la disponibilidad del profesional, entonces el horario correspondiente debe encontrarse nuevamente disponible, siempre que no exista otra condición que impida reservarlo.

**HU-09-CA-07. Prevención de cancelaciones repetidas.** Dado que una reserva tiene estado «Cancelada», cuando el cliente vuelve a consultarla, entonces el sistema debe impedir una segunda cancelación y conservar su estado sin alterar nuevamente la disponibilidad.

**HU-09-CA-08. Conservación de la información.** Dado que la cita fue cancelada, cuando el cliente realiza posteriormente una consulta mediante el código, entonces el sistema debe permitir visualizar la reserva y su estado actualizado, sin presentarla como una cita confirmada.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pas-brilla-citas-belleza.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/066b3a3e-6c3e-46c3-9375-b65a7886f16b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
