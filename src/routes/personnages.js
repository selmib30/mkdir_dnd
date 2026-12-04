import express from 'express';
import { db } from '../db/index.js';
import { personnages, classes, sorts, objets, personnageSorts, personnageObjets } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// Transforme une valeur de formulaire (absente, texte seul ou tableau) en tableau d'identifiants
const versIds = (valeur) => [].concat(valeur || [])
  .map((id) => parseInt(id))
  .filter((id) => !Number.isNaN(id));

// Remplace les sorts et les objets d'un personnage par ceux cochés dans le formulaire
function enregistrerLiens(personnageId, sortIds, objetIds) {
  db.delete(personnageSorts)
    .where(eq(personnageSorts.personnageId, personnageId))
    .run();
  db.delete(personnageObjets)
    .where(eq(personnageObjets.personnageId, personnageId))
    .run();

  if (sortIds.length > 0) {
    db.insert(personnageSorts)
      .values(sortIds.map((sortId) => ({ personnageId, sortId })))
      .run();
  }
  if (objetIds.length > 0) {
    db.insert(personnageObjets)
      .values(objetIds.map((objetId) => ({ personnageId, objetId })))
      .run();
  }
}

// Listes de choix pour les formulaires (triées)
function choixFormulaire() {
  return {
    classes: db.select().from(classes).orderBy(classes.nom).all(),
    sorts: db.select().from(sorts).orderBy(sorts.niveau, sorts.nom).all(),
    objets: db.select().from(objets).orderBy(objets.type, objets.nom).all(),
  };
}

// GET - Liste tous les personnages (triés par nom)
router.get('/', (req, res) => {
  try {
    const tousPersonnages = db.select().from(personnages)
      .orderBy(personnages.nom, personnages.prenom)
      .all();
    res.render('personnages/index', { personnages: tousPersonnages });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire de création
router.get('/new', (req, res) => {
  try {
    res.render('personnages/form', {
      personnage: null,
      ...choixFormulaire(),
      sortsChoisis: [],
      objetsChoisis: [],
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Créer un nouveau personnage
router.post('/', (req, res) => {
  const { nom, prenom, race, classeId, niveau, pv, ca, favori } = req.body;

  try {
    const cree = db.insert(personnages).values({
      nom,
      prenom,
      race,
      classeId: parseInt(classeId),
      niveau: parseInt(niveau) || 1,
      pv: parseInt(pv) || 10,
      ca: parseInt(ca) || 10,
      favori: favori ? 1 : 0,
    }).returning().get();

    enregistrerLiens(cree.id, versIds(req.body.sorts), versIds(req.body.objets));

    res.redirect(`/personnages/${cree.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Détail d'un personnage (avec sa classe, ses sorts et ses objets)
router.get('/:id', (req, res) => {
  try {
    const perso = db.select().from(personnages)
      .where(eq(personnages.id, parseInt(req.params.id)))
      .get();

    if (!perso) {
      return res.status(404).send('Personnage non trouvé');
    }

    const classe = db.select().from(classes)
      .where(eq(classes.id, perso.classeId))
      .get();

    const sortsPerso = db.select({
      id: sorts.id,
      nom: sorts.nom,
      niveau: sorts.niveau,
      description: sorts.description,
    }).from(personnageSorts)
      .innerJoin(sorts, eq(personnageSorts.sortId, sorts.id))
      .where(eq(personnageSorts.personnageId, perso.id))
      .orderBy(sorts.niveau, sorts.nom)
      .all();

    const objetsPerso = db.select({
      id: objets.id,
      nom: objets.nom,
      type: objets.type,
      description: objets.description,
    }).from(personnageObjets)
      .innerJoin(objets, eq(personnageObjets.objetId, objets.id))
      .where(eq(personnageObjets.personnageId, perso.id))
      .orderBy(objets.type, objets.nom)
      .all();

    res.render('personnages/show', {
      personnage: perso,
      classe,
      sorts: sortsPerso,
      objets: objetsPerso,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire d'édition
router.get('/:id/edit', (req, res) => {
  try {
    const perso = db.select().from(personnages)
      .where(eq(personnages.id, parseInt(req.params.id)))
      .get();

    if (!perso) {
      return res.status(404).send('Personnage non trouvé');
    }

    const sortsChoisis = db.select().from(personnageSorts)
      .where(eq(personnageSorts.personnageId, perso.id))
      .all()
      .map((ligne) => ligne.sortId);

    const objetsChoisis = db.select().from(personnageObjets)
      .where(eq(personnageObjets.personnageId, perso.id))
      .all()
      .map((ligne) => ligne.objetId);

    res.render('personnages/form', {
      personnage: perso,
      ...choixFormulaire(),
      sortsChoisis,
      objetsChoisis,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Mettre à jour un personnage (champs, sorts et objets)
router.post('/:id', (req, res) => {
  const { nom, prenom, race, classeId, niveau, pv, ca, favori } = req.body;
  const id = parseInt(req.params.id);

  try {
    db.update(personnages)
      .set({
        nom,
        prenom,
        race,
        classeId: parseInt(classeId),
        niveau: parseInt(niveau) || 1,
        pv: parseInt(pv) || 10,
        ca: parseInt(ca) || 10,
        favori: favori ? 1 : 0,
      })
      .where(eq(personnages.id, id))
      .run();

    enregistrerLiens(id, versIds(req.body.sorts), versIds(req.body.objets));

    res.redirect(`/personnages/${id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// POST - Supprimer un personnage (et ses liens avec les sorts et les objets)
router.post('/:id/delete', (req, res) => {
  const id = parseInt(req.params.id);

  try {
    enregistrerLiens(id, [], []);

    db.delete(personnages)
      .where(eq(personnages.id, id))
      .run();

    res.redirect('/personnages');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

// POST - Mettre en avant / retirer des favoris
router.post('/:id/favori', (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const perso = db.select().from(personnages)
      .where(eq(personnages.id, id))
      .get();

    if (!perso) {
      return res.status(404).send('Personnage non trouvé');
    }

    db.update(personnages)
      .set({ favori: perso.favori ? 0 : 1 })
      .where(eq(personnages.id, id))
      .run();

    // On revient sur la page d'où vient le clic
    res.redirect(req.get('Referer') || '/personnages');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour du favori');
  }
});

export default router;