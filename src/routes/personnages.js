import express from 'express';
import { db } from '../db/index.js';
import { personnages, classes, sorts, personnageSorts } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

const router = express.Router();

// GET - Liste tous les personnages
router.get('/', (req, res) => {
  try {
    const tousPersonnages = db.select().from(personnages).all();
    res.render('personnages/index', { personnages: tousPersonnages });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// GET - Formulaire de création
router.get('/new', (req, res) => {
  try {
    const tousClasses = db.select().from(classes).all();
    res.render('personnages/new', { classes: tousClasses });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// POST - Créer un nouveau personnage
router.post('/', (req, res) => {
  const { nom, prenom, race, classeId, niveau, pv, ca } = req.body;
  
  try {
    const ficheInput = req.body.fiche || {};
    const ficheFields = [
      'historique', 'alignement', 'age', 'force', 'dexterite', 'constitution',
      'intelligence', 'sagesse', 'charisme', 'jetsSauvegarde', 'competences',
      'initiative', 'vitesse', 'pvTemporaires', 'desVie', 'mortsSucces',
      'mortsEchecs', 'perceptionPassive', 'capacites', 'maitrisesArmures',
      'maitrisesArmes', 'outils', 'langues', 'equipement', 'piecesOr',
      'traitsPersonnalite', 'ideaux', 'liens', 'defauts', 'taille', 'poids',
      'yeux', 'peau', 'cheveux', 'apparence', 'histoire', 'caracteristiqueMagie',
      'ddSorts', 'attaqueSorts', 'toursMagie', 'sortsConnus', 'emplacementsSorts',
    ];
    const fiche = Object.fromEntries(ficheFields.map((field) => [
      field,
      typeof ficheInput[field] === 'string' ? ficheInput[field].trim() : '',
    ]));
    fiche.lanceurSorts = ficheInput.lanceurSorts === '1';

    db.insert(personnages).values({
      nom,
      prenom,
      race,
      fiche: JSON.stringify(fiche),
      classeId: parseInt(classeId),
      niveau: parseInt(niveau) || 1,
      pv: parseInt(pv) || 10,
      ca: parseInt(ca) || 10,
      favori: 0,
      utilisateurId: 1, // TODO: utiliser l'utilisateur connecté
    }).run();

    res.redirect('/personnages');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la création');
  }
});

// GET - Détail d'un personnage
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
      sortId: personnageSorts.sortId,
      nom: sorts.nom,
      niveau: sorts.niveau,
      description: sorts.description,
    }).from(personnageSorts)
      .innerJoin(sorts, eq(personnageSorts.sortId, sorts.id))
      .where(eq(personnageSorts.personnageId, perso.id))
      .all();

    const fiche = JSON.parse(perso.fiche || '{}');
    res.render('personnages/show', { 
      personnage: perso, 
      classe,
      sorts: sortsPerso,
      fiche,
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

    const tousClasses = db.select().from(classes).all();

    if (!perso) {
      return res.status(404).send('Personnage non trouvé');
    }

    res.render('personnages/edit', { personnage: perso, classes: tousClasses });
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur serveur');
  }
});

// PUT - Mettre à jour un personnage
router.post('/:id', (req, res) => {
  const { nom, prenom, race, classeId, niveau, pv, ca, favori } = req.body;

  try {
    db.update(personnages)
      .set({
        nom,
        prenom,
        race,
        classeId: parseInt(classeId),
        niveau: parseInt(niveau),
        pv: parseInt(pv),
        ca: parseInt(ca),
        favori: favori ? 1 : 0,
      })
      .where(eq(personnages.id, parseInt(req.params.id)))
      .run();

    res.redirect(`/personnages/${req.params.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la mise à jour');
  }
});

// DELETE - Supprimer un personnage
router.post('/:id/delete', (req, res) => {
  try {
    db.delete(personnageSorts)
      .where(eq(personnageSorts.personnageId, parseInt(req.params.id)))
      .run();

    db.delete(personnages)
      .where(eq(personnages.id, parseInt(req.params.id)))
      .run();

    res.redirect('/personnages');
  } catch (error) {
    console.error(error);
    res.status(500).send('Erreur lors de la suppression');
  }
});

export default router;
