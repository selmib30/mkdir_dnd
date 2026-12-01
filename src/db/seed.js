import { db } from './index.js';
import { utilisateurs, classes, personnages, sorts, personnageSorts } from './schema.js';

export async function seed() {
  console.log('🌱 Seeding database...');

  // Créer l'utilisateur
  const user = db.insert(utilisateurs).values({
    nom: 'Player One',
    email: 'player@dnd.com',
    motDePasse: 'password123',
  }).run();

  // Créer les classes
  const guerrier = db.insert(classes).values({
    nom: 'Guerrier',
    sousClasse: 'Champion',
    description: 'Maître du combat et des armes',
  }).run();

  const magicien = db.insert(classes).values({
    nom: 'Magicien',
    sousClasse: 'Évocation',
    description: 'Lanceur de sorts puissants',
  }).run();

  const voleur = db.insert(classes).values({
    nom: 'Voleur',
    sousClasse: 'Assassin',
    description: 'Rapide et furtif',
  }).run();

  // Créer le personnage de niveau 1
  const personnage = db.insert(personnages).values({
    nom: 'Aragorn',
    prenom: 'Le Ranger',
    niveau: 1,
    pv: 12,
    ca: 16,
    favori: 1,
    race: 'Humain',
    classeId: guerrier.lastInsertRowid,
    utilisateurId: user.lastInsertRowid,
  }).run();

  // Créer quelques sorts
  const sortEpee = db.insert(sorts).values({
    nom: 'Coup d\'épée',
    niveau: 1,
    classeId: guerrier.lastInsertRowid,
    description: 'Attaque avec votre épée favorite',
  }).run();

  const sortBoule = db.insert(sorts).values({
    nom: 'Boule de Feu',
    niveau: 2,
    classeId: magicien.lastInsertRowid,
    description: 'Lance une boule de feu destructrice',
  }).run();

  const sortEclair = db.insert(sorts).values({
    nom: 'Trait d\'Éclair',
    niveau: 1,
    classeId: magicien.lastInsertRowid,
    description: 'Attaque magique rapide',
  }).run();

  const sortPoignard = db.insert(sorts).values({
    nom: 'Coup de Poignard',
    niveau: 1,
    classeId: voleur.lastInsertRowid,
    description: 'Frappe précise et mortelle',
  }).run();

  const sortInvisibilite = db.insert(sorts).values({
    nom: 'Invisibilité',
    niveau: 2,
    classeId: voleur.lastInsertRowid,
    description: 'Devient invisible brièvement',
  }).run();

  // Ajouter des sorts au personnage
  db.insert(personnageSorts).values([
    { personnageId: personnage.lastInsertRowid, sortId: sortEpee.lastInsertRowid },
    { personnageId: personnage.lastInsertRowid, sortId: sortEclair.lastInsertRowid },
  ]).run();

  console.log('✅ Database seeded successfully!');
}
