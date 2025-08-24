import { Router } from 'express';
import { pool } from '../db.js';
import { body, param, validationResult } from 'express-validator';

const router = Router();

// Utilidad de validación para carnet E001-E999
const carnetValidator = value => {
  // Debe coincidir con E001 a E999
  const re = /^E(\d{3})$/;
  if (!re.test(value)) throw new Error('Formato de carnet inválido. Use E001 a E999.');
  const num = parseInt(value.slice(1), 10);
  if (num < 1 || num > 999) throw new Error('Carnet fuera de rango (E001 a E999).');
  return true;
};

// Listado + formulario
router.get('/', async (req, res) => {
  const [estudiantes] = await pool.query(
    `SELECT e.id_estudiante, e.carne, e.nombres, e.apellidos, e.direccion, e.telefono, e.correo_electronico,
            e.id_tipo_sangre, DATE_FORMAT(e.fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento,
            ts.sangre
     FROM estudiantes e
     JOIN tipos_sangre ts ON ts.id_tipo_sangre = e.id_tipo_sangre
     ORDER BY e.id_estudiante DESC`
  );
  const [tiposSangre] = await pool.query(`SELECT id_tipo_sangre, sangre FROM tipos_sangre ORDER BY id_tipo_sangre`);

  res.render('students/index', { title: 'Estudiantes', estudiantes, tiposSangre });
});

// Obtener un estudiante por ID (JSON) para prellenar el modal
router.get('/:id',
  param('id').isInt({ min: 1 }).withMessage('ID inválido'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT id_estudiante, carne, nombres, apellidos, direccion, telefono, correo_electronico,
              id_tipo_sangre, DATE_FORMAT(fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento
       FROM estudiantes WHERE id_estudiante = ?`, [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(rows[0]);
  }
);

// Crear
router.post('/',
  body('carne').custom(carnetValidator),
  body('nombres').trim().notEmpty(),
  body('apellidos').trim().notEmpty(),
  body('correo_electronico').optional({ checkFalsy: true }).isEmail().withMessage('Correo inválido'),
  body('id_tipo_sangre').isInt({ min: 1 }).withMessage('Tipo de sangre requerido'),
  body('fecha_nacimiento').isISO8601().withMessage('Fecha inválida'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.accepts(['html','json']) === 'json') return res.status(400).json({ errors: errors.array() });
      return res.status(400).send('Datos inválidos');
    }
    const { carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento } = req.body;
    try {
      await pool.query(
        `INSERT INTO estudiantes (carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento]
      );
      if (req.accepts(['html','json']) === 'json') return res.status(201).json({ ok: true });
      res.redirect('/students');
    } catch (e) {
      if (e && e.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ errors: [{ msg: 'El carnet ya existe', param: 'carne' }] });
      }
      console.error(e);
      res.status(500).json({ error: 'Error del servidor' });
    }
  }
);

// Actualizar
router.put('/:id',
  param('id').isInt({ min: 1 }),
  body('carne').custom(carnetValidator),
  body('nombres').trim().notEmpty(),
  body('apellidos').trim().notEmpty(),
  body('correo_electronico').optional({ checkFalsy: true }).isEmail().withMessage('Correo inválido'),
  body('id_tipo_sangre').isInt({ min: 1 }),
  body('fecha_nacimiento').isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const { carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento } = req.body;

    try {
      const [result] = await pool.query(
        `UPDATE estudiantes SET carne=?, nombres=?, apellidos=?, direccion=?, telefono=?,
         correo_electronico=?, id_tipo_sangre=?, fecha_nacimiento=? WHERE id_estudiante=?`,
        [carne, nombres, apellidos, direccion, telefono, correo_electronico, id_tipo_sangre, fecha_nacimiento, id]
      );
      if (result.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
      res.json({ ok: true });
    } catch (e) {
      if (e && e.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ errors: [{ msg: 'El carnet ya existe', param: 'carne' }] });
      }
      console.error(e);
      res.status(500).json({ error: 'Error del servidor' });
    }
  }
);

// Eliminar
router.delete('/:id',
  param('id').isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const id = Number(req.params.id);
    const [result] = await pool.query(`DELETE FROM estudiantes WHERE id_estudiante = ?`, [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ ok: true });
  }
);

export default router;
