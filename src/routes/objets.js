import express from 'express';
import { db } from '../db/index.js';
import { objets, personnages, personnageObjets } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// GET - Liste de tous les objets (avec les personnages qui les portent)
router.get('/', (req, res) => {
  try {
    const tousObjets = db.select().from(objets).orderBy(objets.type, objets.nom).all();

    const lignes = db.select({
      objetId: personnageObjets.objetId,
      prenom: personnages.prenom,
      nom: personnages.nom,
    }).from(personnageObjets)
      .innerJoin(personnages, eq(personnageObjets.personnageId, personnages.id))
      .all();

    const proprietaires = {};
    lignes.forEach((ligne) => {
      if (!proprietaires[ligne.objetId]) proprietaires[ligne.objetId] = [];
      proprietaires[ligne.objetId].push(`${ligne.prenom} ${ligne.nom}`);
    });

    res.render('objets/index', { objets: tousObjets, proprietaires });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire de création
router.get('/new', (req, res) => {
  res.render('objets/form', { objet: null });
});

// POST - Créer un nouvel objet
router.post('/', (req, res) => {
  const { nom, type, description } = req.body;

  try {
    db.insert(objets).values({
      nom,
      type: type || 'divers',
      description,
    }).run();

    res.redirect('/objets');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Formulaire d'édition
router.get('/:id/edit', (req, res) => {
  try {
    const objet = db.select().from(objets)
      .where(eq(objets.id, parseInt(req.params.id)))
      .get();

    if (!objet) {
      return res.status(404).send('Objet non trouvé');
    }

    res.render('objets/form', { objet });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Mettre à jour un objet
router.post('/:id', (req, res) => {
  const { nom, type, description } = req.body;

  try {
    db.update(objets)
      .set({
        nom,
        type: type || 'divers',
        description,
      })
      .where(eq(objets.id, parseInt(req.params.id)))
      .run();

    res.redirect('/objets');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// POST - Supprimer un objet
router.post('/:id/delete', (req, res) => {
  try {
    db.delete(personnageObjets)
      .where(eq(personnageObjets.objetId, parseInt(req.params.id)))
      .run();

    db.delete(objets)
      .where(eq(objets.id, parseInt(req.params.id)))
      .run();

    res.redirect('/objets');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

export default router;