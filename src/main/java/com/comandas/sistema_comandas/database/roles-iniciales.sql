-- =========================================
-- ROLES INICIALES DEL SISTEMA
-- =========================================

INSERT INTO rol (nombre, descripcion)
VALUES
(
    'ADMIN',
    'Administrador general del sistema y sus operaciones'
),
(
    'MESERO',
    'Usuario encargado de registrar comandas'
),
(
    'COCINERO',
    'Usuario encargado de consultar y preparar comandas'
)
ON CONFLICT (nombre) DO NOTHING;