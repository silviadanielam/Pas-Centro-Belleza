/**
 * Configuración de la conexión con Spring Boot.
 * En desarrollo utiliza localhost y en producción
 * la URL pública definida en las variables de entorno.
 */
export const API_BASE =
  (import.meta.env["VITE_API_URL"] || "http://localhost:8080")
    .replace(/\/$/, "");