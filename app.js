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
import classesRouter from './src/routes/classes.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(root, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(root, 'src/views'));


if (db.select().from(personnages).all().length === 0) seed();

app.get('/', (req, res) => {
  try {
      const favoris = db.select().from(personnages)
      .where(eq(personnages.favori, 1))
      .orderBy(personnages.nom, personnages.prenom)
      .all();
    res.render('index', { personnages: favoris });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

app.use('/personnages', personnagesRouter);
app.use('/sorts', sortsRouter);
app.use('/objets', objetsRouter);
app.use('/classes', classesRouter);

app.use((req, res) => res.status(404).send('Page non trouvée'));

app.listen(PORT, () => {
  console.log(`\n⚔️  Serveur D&D lancé sur http://localhost:${PORT}\n`);
});
