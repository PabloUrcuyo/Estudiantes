-- Crear base de datos (opcional)
CREATE DATABASE IF NOT EXISTS umg_colegio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE umg_colegio;

-- Tabla tipos_sangre
CREATE TABLE IF NOT EXISTS tipos_sangre (
  id_tipo_sangre INT PRIMARY KEY AUTO_INCREMENT,
  sangre VARCHAR(5) NOT NULL
);

-- Tabla estudiantes
CREATE TABLE IF NOT EXISTS estudiantes (
  id_estudiante INT PRIMARY KEY AUTO_INCREMENT,
  carne VARCHAR(4) NOT NULL UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  direccion VARCHAR(200),
  telefono VARCHAR(20),
  correo_electronico VARCHAR(120),
  id_tipo_sangre INT NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  CONSTRAINT fk_tipo_sangre FOREIGN KEY (id_tipo_sangre) REFERENCES tipos_sangre(id_tipo_sangre)
);

-- Datos de ejemplo para tipos de sangre
INSERT INTO tipos_sangre (sangre) VALUES ('A+'), ('A-'), ('B+'), ('B-'), ('AB+'), ('AB-'), ('O+'), ('O-')
ON DUPLICATE KEY UPDATE sangre = VALUES(sangre);

-- Datos de ejemplo para estudiantes (opcional)
INSERT INTO estudiantes (carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento) VALUES
('E001','Juan','Pérez','Zona 1','5555-1111','juan@example.com',1,'2000-01-15'),
('E010','María','López','Zona 10','5555-2222','maria@example.com',3,'1999-05-20')
ON DUPLICATE KEY UPDATE nombres=VALUES(nombres);
