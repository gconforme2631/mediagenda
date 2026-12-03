-- Esquema de la base de datos de MediAgenda (PostgreSQL).
-- Idempotente: se ejecuta al iniciar la API.

-- Pacientes
CREATE TABLE IF NOT EXISTS pacientes (
  id               INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cedula           TEXT NOT NULL CONSTRAINT ux_pacientes_cedula UNIQUE
                   CHECK (cedula ~ '^[0-9]{10}$'),
  nombres          TEXT NOT NULL CHECK (trim(nombres) <> ''),
  apellidos        TEXT NOT NULL CHECK (trim(apellidos) <> ''),
  fecha_nacimiento TEXT NOT NULL CHECK (
                     fecha_nacimiento ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
                     AND to_char(fecha_nacimiento::date, 'YYYY-MM-DD') = fecha_nacimiento
                   ),
  telefono         TEXT NOT NULL CHECK (telefono ~ '^09[0-9]{8}$'),
  correo           TEXT NOT NULL CHECK (correo LIKE '%_@_%._%')
);

-- Médicos
CREATE TABLE IF NOT EXISTS medicos (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombres      TEXT NOT NULL CHECK (trim(nombres) <> ''),
  apellidos    TEXT NOT NULL CHECK (trim(apellidos) <> ''),
  especialidad TEXT NOT NULL CHECK (trim(especialidad) <> ''),
  telefono     TEXT NOT NULL CHECK (telefono ~ '^09[0-9]{8}$'),
  correo       TEXT NOT NULL CHECK (correo LIKE '%_@_%._%')
);

-- Correo único sin distinguir mayúsculas (equivale a COLLATE NOCASE)
CREATE UNIQUE INDEX IF NOT EXISTS ux_medicos_correo ON medicos (lower(correo));

-- Citas
CREATE TABLE IF NOT EXISTS citas (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  paciente_id INTEGER NOT NULL REFERENCES pacientes (id) ON DELETE RESTRICT,
  medico_id   INTEGER NOT NULL REFERENCES medicos (id) ON DELETE RESTRICT,
  fecha       TEXT NOT NULL CHECK (
                fecha ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
                AND to_char(fecha::date, 'YYYY-MM-DD') = fecha
              ),
  hora        TEXT NOT NULL CHECK (
                hora ~ '^([01][0-9]|2[0-3]):(00|30)$'
                AND hora BETWEEN '08:00' AND '16:30'
              ),
  motivo      TEXT NOT NULL CHECK (trim(motivo) <> ''),
  estado      TEXT NOT NULL DEFAULT 'programada'
              CHECK (estado IN ('programada', 'atendida', 'cancelada'))
);

-- Un médico y un paciente no pueden tener dos citas activas en el mismo horario
CREATE UNIQUE INDEX IF NOT EXISTS ux_citas_medico_horario
  ON citas (medico_id, fecha, hora) WHERE estado <> 'cancelada';

CREATE UNIQUE INDEX IF NOT EXISTS ux_citas_paciente_horario
  ON citas (paciente_id, fecha, hora) WHERE estado <> 'cancelada';

-- Índices de consulta
CREATE INDEX IF NOT EXISTS idx_citas_medico ON citas (medico_id, fecha);
CREATE INDEX IF NOT EXISTS idx_citas_paciente ON citas (paciente_id);
CREATE INDEX IF NOT EXISTS idx_citas_fecha ON citas (fecha, hora);