# UMG - CRUD Estudiantes (Node.js + Express + MySQL + EJS + Bootstrap)

Este proyecto implementa los requisitos:

- Tablas `estudiantes` y `tipos_sangre` con relación (FK).
- Menú con Bootstrap, Node.js, Express y EJS.
- CRUD completo de estudiantes desde un formulario web con EJS.
- Listado inicial de estudiantes al cargar.
- Ventana modal con validaciones y controles.
- Validación de Carnet con RegEx para formato `E001` hasta `E999`.
- Al hacer clic en una fila se abre el modal prellenado para **MODIFICAR** o **ELIMINAR**.
- Confirmación en JavaScript antes de eliminar.

## Requisitos
- Node.js 18+
- MySQL 8+
- Visual Studio Code (sugerido)
- MySQL Workbench (sugerido)

## Instalación
```bash
npm install
cp .env.example .env
# Edita .env con tus credenciales
```

### Inicializa la base de datos
En MySQL Workbench ejecuta `src/models/schema.sql` para crear BD y tablas (con datos de ejemplo).
Si ya existe la base, solo ejecuta las sentencias de `CREATE TABLE` y `INSERT` en esa base.

## Ejecutar
```bash
npm run dev
# abre http://localhost:3000
```

## Estructura
```
src/
  app.js
  db.js
  routes/students.js
  models/
    schema.sql
public/
  js/students.js
  css/styles.css
views/
  layout.ejs
  partials/navbar.ejs
  students/index.ejs
.env.example
```

## Nota
- Este proyecto utiliza `mysql2/promise`.
- La validación del carnet se hace en cliente y servidor.
- Se usan rutas REST para AJAX del modal.
```
POST   /students
GET    /students/:id
PUT    /students/:id
DELETE /students/:id
```
