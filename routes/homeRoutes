import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { classe, objet, personnage, sort } from '../db/schema.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const personnages = await db
      .select({
        id: personnage.id,
        nom: personnage.nom,
        prenom: personnage.prenom,
        niveau: personnage.niveau,
        pv: personnage.pv,
        ca: personnage.ca,
        race: personnage.race,
        favori: personnage.favori,
        classeNom: classe.nom,
      })
      .from(personnage)
      .leftJoin(classe, eq(personnage.classeId, classe.id))
      .orderBy(desc(personnage.favori), personnage.id);

    const classes = await db.select().from(classe);
    const objets = await db.select().from(objet);
    const sorts = await db.select().from(sort);

    res.render('index', {
      personnages,
      classes,
      objets,
      sorts,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/api/characters/:id/favorite', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const [existing] = await db
      .select()
      .from(personnage)
      .where(eq(personnage.id, id));

    if (!existing) {
      return res.status(404).json({ error: 'Personnage introuvable' });
    }

    const [updated] = await db
      .update(personnage)
      .set({ favori: !existing.favori })
      .where(eq(personnage.id, id))
      .returning();

    res.json({
      success: true,
      id: updated.id,
      favori: updated.favori,
    });
  } catch (error) {
    next(error);
  }
});

export default router;