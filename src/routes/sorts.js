import express from 'express';
import { db } from '../db/index.js';
import { sorts, classes, personnageSorts } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// GET - Liste de tous les sorts (avec le nom de leur classe)
router.get('/', (req, res) => {
  try {
    const tousSorts = db.select({
      id: sorts.id,
      nom: sorts.nom,
      niveau: sorts.niveau,
      description: sorts.description,
      classe: classes.nom,
    }).from(sorts)
      .innerJoin(classes, eq(sorts.classeId, classes.id))
      .orderBy(sorts.niveau, sorts.nom)
      .all();
    res.render('sorts/index', { sorts: tousSorts });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire de création
router.get('/new', (req, res) => {
  try {
    const tousClasses = db.select().from(classes).all();
    res.render('sorts/form', { sort: null, classes: tousClasses });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Créer un nouveau sort
router.post('/', (req, res) => {
  const { nom, niveau, classeId, description } = req.body;

  try {
    db.insert(sorts).values({
      nom,
      niveau: parseInt(niveau) || 0,
      classeId: parseInt(classeId),
      description,
    }).run();

    res.redirect('/sorts');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Formulaire d'édition
router.get('/:id/edit', (req, res) => {
  try {
    const sort = db.select().from(sorts)
      .where(eq(sorts.id, parseInt(req.params.id)))
      .get();

    if (!sort) {
      return res.status(404).send('Sort non trouvé');
    }

    const tousClasses = db.select().from(classes).all();
    res.render('sorts/form', { sort, classes: tousClasses });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Mettre à jour un sort
router.post('/:id', (req, res) => {
  const { nom, niveau, classeId, description } = req.body;

  try {
    db.update(sorts)
      .set({
        nom,
        niveau: parseInt(niveau) || 0,
        classeId: parseInt(classeId),
        description,
      })
      .where(eq(sorts.id, parseInt(req.params.id)))
      .run();

    res.redirect('/sorts');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// POST - Supprimer un sort
router.post('/:id/delete', (req, res) => {
  try {
    db.delete(personnageSorts)
      .where(eq(personnageSorts.sortId, parseInt(req.params.id)))
      .run();

    db.delete(sorts)
      .where(eq(sorts.id, parseInt(req.params.id)))
      .run();

    res.redirect('/sorts');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

export default router;