import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { runSeed } from './db/seed.js';
import homeRoutes from './routes/home.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/', homeRoutes);

// 404
app.use((req, res) => {
  res.status(404).send('404 - Page introuvable');
});

// 500
app.use((err, req, res, next) => {
  console.error('Erreur serveur :', err);
  res.status(500).send('500 - Erreur interne du serveur');
});

async function start() {
  try {
    await runSeed();
    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erreur au démarrage :', error);
    process.exit(1);
  }
}

start();