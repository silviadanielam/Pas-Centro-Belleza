
-- PAS CENTRO DE BELLEZA
-- Datos iniciales del sistema
-- Ejecutar después de crear las tablas.

USE pas_centro_belleza;

-- ========================================
-- SERVICIOS
-- ========================================

INSERT INTO servicios (id, nombre, duracion_minutos)
VALUES
('corte', 'Corte de cabello', 60),
('raices', 'Retoque de raíces', 120),
('tinte', 'Tinte completo (un solo tono)', 180),
('mechas', 'Mechas, reflejos o balayage', 240);

-- ========================================
-- ESTILISTAS
-- ========================================

INSERT INTO estilistas (id, nombre)
VALUES
('estilista-1', 'Estilista 1'),
('estilista-2', 'Estilista 2'),
('estilista-3', 'Estilista 3'),
('estilista-4', 'Estilista 4'),
('estilista-5', 'Estilista 5');
