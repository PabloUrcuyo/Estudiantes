import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import studentsRouter from './routes/students.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static
app.use(express.static(path.join(__dirname, '..', 'public')));

// View engine
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

// Routes
app.get('/', (req, res) => res.redirect('/students'));
app.use('/students', studentsRouter);

// 404
app.use((req, res) => {
  res.status(404).render('layout', {
    title: 'No encontrado',
    content: '<div class="container py-5"><h3>Página no encontrada</h3></div>'
  });
});

const port = process.env.APP_PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
