import express from 'express';
import { db } from '../db/index.js';
import { classes, personnages, sorts } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// GET - Détail d'une classe, avec ses personnages et ses sorts (relations 1-N)
router.get('/:id', (req, res) => {
  try {
    const classe = db.select().from(classes)
      .where(eq(classes.id, parseInt(req.params.id)))
      .get();

    if (!classe) {
      return res.status(404).send('Classe non trouvée');
    }

    const persosDeLaClasse = db.select().from(personnages)
      .where(eq(personnages.classeId, classe.id))
      .orderBy(personnages.nom, personnages.prenom)
      .all();

    const sortsDeLaClasse = db.select().from(sorts)
      .where(eq(sorts.classeId, classe.id))
      .orderBy(sorts.niveau, sorts.nom)
      .all();

    res.render('classes/show', { classe, personnages: persosDeLaClasse, sorts: sortsDeLaClasse });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

export default router;