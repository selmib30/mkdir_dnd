import { db } from './index.js';
import { utilisateurs, classes, personnages, sorts, personnageSorts, objets, personnageObjets } from './schema.js';
// Fonction synchrone (better-sqlite3) : pas de "async", sinon une erreur ne serait pas interceptée.
export function seed() {
  // Garde : si les classes existent déjà, on ne fait rien (pas de doublons, pas de crash).
  if (db.select().from(classes).all().length > 0) return;

  console.log('🌱 Seeding database...');

  const [user] = db.insert(utilisateurs).values({
    nom: 'Player One',
    email: 'player@dnd.com',
    motDePasse: 'password123',
  }).returning().all();

  const [guerrier, magicien, voleur, clerc, rodeur] = db.insert(classes).values([
    { nom: 'Guerrier', sousClasse: 'Champion', description: 'Maître du combat et des armes' },
    { nom: 'Magicien', sousClasse: 'Évocation', description: 'Lanceur de sorts puissants' },
    { nom: 'Voleur', sousClasse: 'Assassin', description: 'Rapide et furtif' },
    { nom: 'Clerc', sousClasse: 'Domaine de la vie', description: 'Serviteur divin qui soigne et protège' },
    { nom: 'Rôdeur', sousClasse: 'Chasseur', description: "Pisteur et archer à l'aise en pleine nature" },
  ]).returning().all();

  const [coupEpee, bouleFeu, traitEclair, poignard, invisibilite,
         soins, benediction, marque, projectile, sommeil] = db.insert(sorts).values([
    { nom: "Coup d'épée", niveau: 1, classeId: guerrier.id, description: 'Attaque avec votre épée favorite' },
    { nom: 'Boule de Feu', niveau: 2, classeId: magicien.id, description: 'Lance une boule de feu destructrice' },
    { nom: "Trait d'Éclair", niveau: 1, classeId: magicien.id, description: 'Attaque magique rapide' },
    { nom: 'Coup de Poignard', niveau: 1, classeId: voleur.id, description: 'Frappe précise et mortelle' },
    { nom: 'Invisibilité', niveau: 2, classeId: voleur.id, description: 'Devient invisible brièvement' },
    { nom: 'Soins', niveau: 1, classeId: clerc.id, description: 'Rend des points de vie à une créature touchée' },
    { nom: 'Bénédiction', niveau: 1, classeId: clerc.id, description: "Bonus aux jets d'attaque et de sauvegarde des alliés" },
    { nom: 'Marque du chasseur', niveau: 1, classeId: rodeur.id, description: 'Désigne une proie et inflige des dégâts supplémentaires' },
    { nom: 'Projectile magique', niveau: 1, classeId: magicien.id, description: 'Trois fléchettes de force qui touchent automatiquement' },
    { nom: 'Sommeil', niveau: 1, classeId: magicien.id, description: 'Endort des créatures dont le total de PV est faible' },
  ]).returning().all();

    // Objets (10)
  const [epee, arc, dague, baton, cotte, cuir, bouclier, potion, focalisation, sac] = db.insert(objets).values([
    { nom: 'Épée longue', type: 'arme', description: 'Arme de corps à corps polyvalente' },
    { nom: 'Arc court', type: 'arme', description: 'Arme à distance légère' },
    { nom: 'Dague', type: 'arme', description: 'Petite lame, légère et lançable' },
    { nom: 'Bâton', type: 'arme', description: 'Bâton de bois à deux mains' },
    { nom: 'Cotte de mailles', type: 'armure', description: 'Armure lourde (CA 16)' },
    { nom: 'Armure de cuir', type: 'armure', description: 'Armure légère (CA 11 + Dex)' },
    { nom: 'Bouclier', type: 'armure', description: 'Bonus de +2 à la CA' },
    { nom: 'Potion de soins', type: 'consommable', description: 'Rend 2d4+2 points de vie' },
    { nom: 'Focalisation arcanique', type: 'outil', description: 'Cristal pour lancer des sorts' },
    { nom: "Sac d'aventurier", type: 'outil', description: 'Corde, torche, rations et gourde' },
  ]).returning().all();

  const [aragorn, elara, aldric, kaelen, mira] = db.insert(personnages).values([
    { nom: 'Aragorn', prenom: 'Le Ranger', niveau: 1, pv: 12, ca: 16, favori: 1, race: 'Humain', classeId: guerrier.id, utilisateurId: user.id },
    { nom: 'Elara', prenom: 'Vent-Sylvestre', niveau: 1, pv: 7, ca: 12, favori: 1, race: 'Elfe', classeId: magicien.id, utilisateurId: user.id },
    { nom: 'Aldric', prenom: 'Lumière', niveau: 1, pv: 10, ca: 16, favori: 0, race: 'Humain', classeId: clerc.id, utilisateurId: user.id },
    { nom: 'Kaelen', prenom: 'Ombre-Vive', niveau: 1, pv: 11, ca: 14, favori: 0, race: 'Demi-elfe', classeId: rodeur.id, utilisateurId: user.id },
    { nom: 'Mira', prenom: 'Doigts-Agiles', niveau: 1, pv: 8, ca: 14, favori: 0, race: 'Halfelin', classeId: voleur.id, utilisateurId: user.id },
  ]).returning().all();

  db.insert(personnageSorts).values([
    { personnageId: aragorn.id, sortId: coupEpee.id },
    { personnageId: elara.id, sortId: bouleFeu.id },
    { personnageId: elara.id, sortId: traitEclair.id },
    { personnageId: elara.id, sortId: projectile.id },
    { personnageId: elara.id, sortId: sommeil.id },
    { personnageId: aldric.id, sortId: soins.id },
    { personnageId: aldric.id, sortId: benediction.id },
    { personnageId: kaelen.id, sortId: marque.id },
    { personnageId: mira.id, sortId: poignard.id },
    { personnageId: mira.id, sortId: invisibilite.id },
  ]).run();

  db.insert(personnageObjets).values([
    { personnageId: aragorn.id, objetId: epee.id },
    { personnageId: aragorn.id, objetId: cotte.id },
    { personnageId: aragorn.id, objetId: bouclier.id },
    { personnageId: elara.id, objetId: baton.id },
    { personnageId: elara.id, objetId: focalisation.id },
    { personnageId: elara.id, objetId: potion.id },
    { personnageId: aldric.id, objetId: cotte.id },
    { personnageId: aldric.id, objetId: bouclier.id },
    { personnageId: aldric.id, objetId: potion.id },
    { personnageId: kaelen.id, objetId: arc.id },
    { personnageId: kaelen.id, objetId: cuir.id },
    { personnageId: mira.id, objetId: dague.id },
    { personnageId: mira.id, objetId: cuir.id },
    { personnageId: mira.id, objetId: sac.id },
]).run();
  
  console.log('✅ Database seeded successfully!');
}
