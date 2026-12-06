# Pas Centro de Belleza – Sistema Web de Agendamiento

Proyecto académico desarrollado para la asignatura **Proyecto de Software**, del programa de Ingeniería de Software de la Corporación Universitaria Iberoamericana.

## Aplicación web publicada

El sistema se encuentra desplegado en Railway y puede utilizarse directamente desde un navegador, sin necesidad de instalar software adicional.

**Enlace de acceso:**

https://frontend-production-0b6bb4f0.up.railway.app

La aplicación permite consultar servicios, seleccionar estilistas, visualizar horarios disponibles, registrar citas, consultar reservas mediante un código y cancelarlas según las condiciones establecidas.

El despliegue utiliza React para el frontend, Java con Spring Boot para el backend y MySQL como base de datos.

**Nota:** La disponibilidad del enlace público depende de que los servicios de Railway permanezcan activos.

## 1. Descripción

Pas Centro de Belleza es una aplicación web que permite a los clientes consultar servicios, seleccionar un profesional, visualizar horarios disponibles y gestionar sus reservas.

El proyecto parte de un prototipo interactivo y evoluciona hacia una aplicación funcional con frontend, backend y base de datos.

El sistema puede ejecutarse localmente o utilizarse mediante su versión publicada en Railway.

### Prototipo inicial en Lovable

El proyecto inició con el diseño de un prototipo interactivo desarrollado en Lovable, utilizado para definir la interfaz y el flujo de agendamiento de citas.

Posteriormente, el prototipo evolucionó hacia una aplicación funcional mediante la integración de React, Java con Spring Boot y MySQL.

**[Ver prototipo inicial en Lovable](https://pas-brilla-citas-belleza.lovable.app/)**

## 2. Funcionalidades

- Consultar los servicios del centro de belleza.
- Seleccionar uno de los cinco estilistas.
- Visualizar disponibilidad real mediante un calendario.
- Registrar citas con un código único.
- Consultar reservas utilizando su código.
- Cancelar citas con al menos dos horas de anticipación.
- Evitar reservas simultáneas para el mismo estilista.
- Respetar la jornada de atención y el descanso del mediodía.
- Bloquear temporalmente las consultas después de cinco intentos incorrectos consecutivos.

El alcance académico comprende el módulo del cliente.

## 3. Tecnologías utilizadas

### Frontend

- React
- TypeScript
- TanStack Start
- Tailwind CSS
- Vite

### Backend

- Java 25
- Spring Boot 4
- Spring Web MVC
- Spring Data JPA
- Hibernate
- Maven

### Base de datos

- MySQL 8

### Pruebas

- JUnit 5
- Mockito
- Postman
- Pruebas funcionales desde el navegador

### Despliegue

- Railway

## 4. Estructura del proyecto

```text
Pas-Centro-Belleza/
├── frontend/
│   └── src/
├── backend/
│   └── src/
├── database/
│   ├── pas_centro_belleza_estructura.sql
│   └── datos_iniciales.sql
├── documentacion/
│   ├── Actividad_2_Silvia_Merchán.pdf
│   ├── Actividad_4_Silvia_Merchán.pdf
│   └── Actividad_6_Silvia_Merchán.pdf
├── .gitignore
└── README.md
```

## 5. Requisitos previos

Para ejecutar el proyecto localmente se necesita:

- Java 25.
- Node.js y npm.
- MySQL 8.
- Una cuenta de MySQL con permisos sobre la base de datos.
- Git (opcional, para clonar el repositorio).

## 6. Configuración de MySQL

Abrir MySQL Workbench y ejecutar los siguientes archivos, en este orden:

1. `database/pas_centro_belleza_estructura.sql`
2. `database/datos_iniciales.sql`

El primer archivo crea la base de datos `pas_centro_belleza` y sus cinco tablas.

El segundo inserta los cuatro servicios y los cinco estilistas necesarios para el funcionamiento inicial.

**Advertencia:** El archivo de estructura procede de una exportación de MySQL y contiene instrucciones para eliminar y recrear tablas. Debe ejecutarse únicamente en una instalación nueva o en un entorno de pruebas donde no sea necesario conservar datos.

### Usuario de conexión

De manera predeterminada, el backend está configurado para conectarse con el usuario `pas_app`.

En una instalación nueva, se debe crear este usuario en MySQL y concederle permisos sobre la base de datos `pas_centro_belleza`.

La contraseña se proporciona mediante la variable de entorno `DB_PASSWORD` y no debe almacenarse en el repositorio.

La configuración de conexión se encuentra en:

`backend/src/main/resources/application.properties`

Los valores predeterminados para la ejecución local son:

- Servidor: `localhost`
- Puerto de MySQL: `3306`
- Base de datos: `pas_centro_belleza`
- Usuario: `pas_app`

Estos valores pueden modificarse mediante variables de entorno cuando sea necesario.

## 7. Ejecutar el backend

Abrir una terminal dentro de la carpeta `backend`.

En Git Bash, configurar la contraseña correspondiente al usuario `pas_app`:

```bash
read -rsp "Contraseña de pas_app: " DB_PASSWORD; echo; export DB_PASSWORD
```

Este comando solicita la contraseña sin mostrarla mientras se escribe y la guarda temporalmente en una variable de entorno para la sesión actual de la terminal.

Ejecutar Spring Boot:

```bash
./mvnw spring-boot:run
```

El backend se ejecuta localmente en:

`http://localhost:8080`

Para verificar su funcionamiento, se puede abrir:

`http://localhost:8080/api/servicios`

Si la conexión con MySQL es correcta, debe mostrarse la información de los servicios registrados.

## 8. Ejecutar el frontend

Abrir otra terminal dentro de la carpeta `frontend`.

Instalar las dependencias:

```bash
npm install
```

Iniciar la aplicación:

```bash
npm run dev
```

En el entorno utilizado durante el desarrollo, la aplicación se abre en:

`http://localhost:8081`

En una ejecución local, el frontend utiliza de manera predeterminada el backend disponible en:

`http://localhost:8080`

La dirección del backend también puede configurarse mediante la variable de entorno `VITE_API_URL`.

Para utilizar todas las funcionalidades de reserva, consulta y cancelación, es necesario mantener el backend y MySQL en ejecución.

## 9. API REST

| Método | Endpoint | Función |
|---|---|---|
| GET | `/api/servicios` | Consultar servicios |
| GET | `/api/estilistas` | Consultar estilistas |
| GET | `/api/disponibilidad` | Consultar horarios de una fecha |
| GET | `/api/disponibilidad/mes` | Consultar horarios de un mes |
| POST | `/api/reservas` | Registrar una reserva |
| POST | `/api/reservas/consulta` | Consultar una reserva por código |
| POST | `/api/reservas/cancelar` | Cancelar una reserva |

## 10. Reglas de negocio

- El establecimiento atiende de lunes a sábado.
- Jornada de mañana: 8:00 a. m. a 12:00 m.
- Jornada de tarde: 2:00 p. m. a 6:00 p. m.
- No se ofrecen citas los domingos.
- Las reservas requieren al menos dos horas de anticipación.
- Las cancelaciones deben realizarse con al menos dos horas de anticipación.
- Un mismo estilista no puede tener citas superpuestas.
- Las citas canceladas dejan de ocupar su horario.
- Después de cinco consultas fallidas consecutivas, se aplica un bloqueo temporal de 30 minutos.

## 11. Pruebas del proyecto

### Backend

Desde la carpeta `backend`, ejecutar:

```bash
./mvnw test
```

La ejecución completa validada durante el desarrollo obtuvo:

- 7 pruebas ejecutadas.
- 0 fallos.
- 0 errores.

Incluye seis pruebas unitarias de las reglas de negocio y una prueba de inicio del contexto de Spring Boot.

### Frontend

Desde la carpeta `frontend`, verificar los tipos de TypeScript:

```bash
npx tsc --noEmit
```

Para generar una compilación de producción:

```bash
npm run build
```

También se realizaron pruebas funcionales de registro, disponibilidad, consulta, cancelación y bloqueo temporal.

Adicionalmente, se comprobó el funcionamiento de la aplicación publicada en Railway mediante el navegador.

## 12. Despliegue en Railway

La aplicación cuenta con una versión pública desplegada en Railway.

El despliegue está organizado en tres servicios:

- **Frontend:** aplicación desarrollada con React y TanStack Start.
- **Backend:** API REST desarrollada con Java y Spring Boot.
- **Base de datos:** instancia de MySQL que almacena la información de servicios, estilistas, clientes y reservas.

El frontend publicado se comunica con el backend mediante su dirección pública, mientras que el backend se conecta con la base de datos MySQL alojada en Railway.

La configuración del entorno de despliegue se realiza mediante variables de entorno, sin incorporar contraseñas al código fuente.

### Diferencia entre ejecución local y despliegue

**Ejecución local:**

- El frontend utiliza `localhost:8080` para acceder al backend.
- El backend se conecta a una instalación local de MySQL.
- La base de datos utilizada se denomina `pas_centro_belleza`.

**Ejecución en Railway:**

- El frontend utiliza la dirección pública del backend configurada mediante `VITE_API_URL`.
- El backend utiliza variables de entorno para conectarse al servicio MySQL.
- La base de datos del despliegue se denomina `railway`.

De esta manera, el mismo código puede utilizarse en ambos entornos con la configuración correspondiente.

**Acceso público:**

https://frontend-production-0b6bb4f0.up.railway.app

## 13. Alcance y consideraciones

Este proyecto constituye una implementación académica funcional, desarrollada para demostrar la integración de un frontend, una API REST y una base de datos relacional.

El sistema permite gestionar las reservas de los clientes y conservar su información mediante MySQL.

No incluye un módulo administrativo ni el envío automático de mensajes de confirmación por correo electrónico o WhatsApp.

Aunque la aplicación está disponible mediante un despliegue público, su finalidad es académica. Antes de utilizarla comercialmente serían necesarias configuraciones adicionales de seguridad, protección de datos, monitoreo y operación.

La disponibilidad de la versión pública está sujeta a las condiciones y recursos del servicio de alojamiento utilizado.

## 14. Documentación

La carpeta `documentacion/` contiene los documentos académicos correspondientes a las diferentes etapas del proyecto.

- [Actividad 2 – Documento de formulación del proyecto](documentacion/Actividad_2_Silvia_Merchán.pdf)
- [Actividad 4 – Diseño del prototipo](documentacion/Actividad_4_Silvia_Merchán.pdf)
- [Actividad 6 – Entrega final del proyecto](documentacion/Actividad_6_Silvia_Merchán.pdf)
