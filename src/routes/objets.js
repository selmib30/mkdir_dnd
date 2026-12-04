import express from 'express';
import { db } from '../db/index.js';
import { objets, personnages, personnageObjets } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// Transforme une valeur de formulaire (absente, texte seul ou tableau) en tableau d'identifiants
const versIds = (valeur) => [].concat(valeur || [])
  .map((id) => parseInt(id))
  .filter((id) => !Number.isNaN(id));

// Remplace les personnages qui portent cet objet par ceux cochés dans le formulaire
function enregistrerPersonnages(objetId, personnageIds) {
  db.delete(personnageObjets)
    .where(eq(personnageObjets.objetId, objetId))
    .run();

  if (personnageIds.length > 0) {
    db.insert(personnageObjets)
      .values(personnageIds.map((personnageId) => ({ personnageId, objetId })))
      .run();
  }
}

// Liste des personnages pour le formulaire (triée)
function tousPersonnages() {
  return db.select().from(personnages).orderBy(personnages.nom, personnages.prenom).all();
}

// GET - Liste de tous les objets (avec les personnages qui les portent)
router.get('/', (req, res) => {
  try {
    const tousObjets = db.select().from(objets).orderBy(objets.type, objets.nom).all();

    const lignes = db.select({
      objetId: personnageObjets.objetId,
      personnageId: personnages.id, 
      prenom: personnages.prenom,
      nom: personnages.nom,
    }).from(personnageObjets)
      .innerJoin(personnages, eq(personnageObjets.personnageId, personnages.id))
      .orderBy(personnages.nom, personnages.prenom) 
      .all();

    const proprietaires = {};
    lignes.forEach((ligne) => {
      if (!proprietaires[ligne.objetId]) proprietaires[ligne.objetId] = [];
        proprietaires[ligne.objetId].push({ id: ligne.personnageId, nom: `${ligne.prenom} ${ligne.nom}` });
    });

    res.render('objets/index', { objets: tousObjets, proprietaires });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire de création
router.get('/new', (req, res) => {
  try {
    res.render('objets/form', {
      objet: null,
      personnages: tousPersonnages(),
      personnagesChoisis: [],
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Créer un nouvel objet
router.post('/', (req, res) => {
  const { nom, type, description } = req.body;

  try {
    const cree = db.insert(objets).values({
      nom,
      type: type || 'divers',
      description,
    }).returning().get();

    enregistrerPersonnages(cree.id, versIds(req.body.personnages));

    res.redirect(`/objets/${cree.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Détail d'un objet (avec les personnages qui le portent)
router.get('/:id', (req, res) => {
  try {
    const objet = db.select().from(objets)
      .where(eq(objets.id, parseInt(req.params.id)))
      .get();

    if (!objet) {
      return res.status(404).send('Objet non trouvé');
    }

    const personnagesDeLObjet = db.select({
      id: personnages.id,
      nom: personnages.nom,
      prenom: personnages.prenom,
    }).from(personnageObjets)
      .innerJoin(personnages, eq(personnageObjets.personnageId, personnages.id))
      .where(eq(personnageObjets.objetId, objet.id))
      .orderBy(personnages.nom, personnages.prenom)
      .all();

    res.render('objets/show', { objet, personnages: personnagesDeLObjet });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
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

    const personnagesChoisis = db.select().from(personnageObjets)
      .where(eq(personnageObjets.objetId, objet.id))
      .all()
      .map((ligne) => ligne.personnageId);

    res.render('objets/form', {
      objet,
      personnages: tousPersonnages(),
      personnagesChoisis,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Mettre à jour un objet (champs et personnages)
router.post('/:id', (req, res) => {
  const { nom, type, description } = req.body;
  const id = parseInt(req.params.id);

  try {
    db.update(objets)
      .set({
        nom,
        type: type || 'divers',
        description,
      })
      .where(eq(objets.id, id))
      .run();

    enregistrerPersonnages(id, versIds(req.body.personnages));

    res.redirect(`/objets/${id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// POST - Supprimer un objet (et ses liens avec les personnages)
router.post('/:id/delete', (req, res) => {
  const id = parseInt(req.params.id);

  try {
    enregistrerPersonnages(id, []);

    db.delete(objets)
      .where(eq(objets.id, id))
      .run();

    res.redirect('/objets');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

export default router;  