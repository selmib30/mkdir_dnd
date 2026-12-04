import express from 'express';
import { db } from '../db/index.js';
import { sorts, classes, personnages, personnageSorts } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// Transforme une valeur de formulaire (absente, texte seul ou tableau) en tableau d'identifiants
const versIds = (valeur) => [].concat(valeur || [])
  .map((id) => parseInt(id))
  .filter((id) => !Number.isNaN(id));

// Remplace les personnages qui ont ce sort par ceux cochés dans le formulaire
function enregistrerPersonnages(sortId, personnageIds) {
  db.delete(personnageSorts)
    .where(eq(personnageSorts.sortId, sortId))
    .run();

  if (personnageIds.length > 0) {
    db.insert(personnageSorts)
      .values(personnageIds.map((personnageId) => ({ personnageId, sortId })))
      .run();
  }
}

// Listes de choix pour le formulaire (triées)
function choixFormulaire() {
  return {
    classes: db.select().from(classes).orderBy(classes.nom).all(),
    personnages: db.select().from(personnages).orderBy(personnages.nom, personnages.prenom).all(),
  };
}

// GET - Liste de tous les sorts (avec le nom de leur classe)
router.get('/', (req, res) => {
  try {
    const tousSorts = db.select({
      id: sorts.id,
      nom: sorts.nom,
      niveau: sorts.niveau,
      description: sorts.description,
      classeId: sorts.classeId,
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
    res.render('sorts/form', {
      sort: null,
      ...choixFormulaire(),
      personnagesChoisis: [],
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Créer un nouveau sort
router.post('/', (req, res) => {
  const { nom, niveau, classeId, description } = req.body;

  try {
    const cree = db.insert(sorts).values({
      nom,
      niveau: parseInt(niveau) || 0,
      classeId: parseInt(classeId),
      description,
    }).returning().get();

    enregistrerPersonnages(cree.id, versIds(req.body.personnages));

    res.redirect(`/sorts/${cree.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Détail d'un sort (avec sa classe et les personnages qui l'ont)
router.get('/:id', (req, res) => {
  try {
    const sort = db.select().from(sorts)
      .where(eq(sorts.id, parseInt(req.params.id)))
      .get();

    if (!sort) {
      return res.status(404).send('Sort non trouvé');
    }

    const classe = db.select().from(classes)
      .where(eq(classes.id, sort.classeId))
      .get();

    const personnagesDuSort = db.select({
      id: personnages.id,
      nom: personnages.nom,
      prenom: personnages.prenom,
    }).from(personnageSorts)
      .innerJoin(personnages, eq(personnageSorts.personnageId, personnages.id))
      .where(eq(personnageSorts.sortId, sort.id))
      .orderBy(personnages.nom, personnages.prenom)
      .all();

    res.render('sorts/show', { sort, classe, personnages: personnagesDuSort });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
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

    const personnagesChoisis = db.select().from(personnageSorts)
      .where(eq(personnageSorts.sortId, sort.id))
      .all()
      .map((ligne) => ligne.personnageId);

    res.render('sorts/form', {
      sort,
      ...choixFormulaire(),
      personnagesChoisis,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Mettre à jour un sort (champs et personnages)
router.post('/:id', (req, res) => {
  const { nom, niveau, classeId, description } = req.body;
  const id = parseInt(req.params.id);

  try {
    db.update(sorts)
      .set({
        nom,
        niveau: parseInt(niveau) || 0,
        classeId: parseInt(classeId),
        description,
      })
      .where(eq(sorts.id, id))
      .run();

    enregistrerPersonnages(id, versIds(req.body.personnages));

    res.redirect(`/sorts/${id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// POST - Supprimer un sort (et ses liens avec les personnages)
router.post('/:id/delete', (req, res) => {
  const id = parseInt(req.params.id);

  try {
    enregistrerPersonnages(id, []);

    db.delete(sorts)
      .where(eq(sorts.id, id))
      .run();

    res.redirect('/sorts');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

export default router;