import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './src/db/index.js';
import { seed } from './src/db/seed.js';
import { personnages } from './src/db/schema.js';
import { eq } from 'drizzle-orm';
import personnagesRouter from './src/routes/personnages.js';
import sortsRouter from './src/routes/sorts.js';
import objetsRouter from './src/routes/objets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Initialiser la base de données au premier lancement
try {
  const count = db.select().from(personnages).all().length;
  if (count === 0) {
    seed();
  }
} catch (error) {
  console.log('Initialisation de la base de données...');
  seed();
}

// Routes
app.get('/', (req, res) => {
  try {
    const favPersonnages = db.select().from(personnages)
      .where(eq(personnages.favori, 1))
      .all();
    res.render('index', { personnages: favPersonnages });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

app.use('/personnages', personnagesRouter);
app.use('/sorts', sortsRouter);
app.use('/objets', objetsRouter);

// 404
app.use((req, res) => {
  res.status(404).send('Page non trouvée');
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`\n⚔️  Serveur D&D lancé sur http://localhost:${PORT}\n`);
});
