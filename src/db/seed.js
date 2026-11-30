import { count, eq } from 'drizzle-orm';
import { db } from './index.js';
import {
  utilisateur,
  classe,
  objet,
  sort,
  personnage,
} from './schema.js';

export async function runSeed() {
  // 1. Utilisateur par défaut pour rattacher les personnages préfaits
  let [defaultUser] = await db
    .select()
    .from(utilisateur)
    .where(eq(utilisateur.pseudo, 'maitre_du_jeu'));

  if (!defaultUser) {
    [defaultUser] = await db
      .insert(utilisateur)
      .values({
        pseudo: 'maitre_du_jeu',
        email: 'mj@dnd-lilas.local',
        motDePasse: 'seed-mot-de-passe',
      })
      .returning();
  }

  // 2. Classes
  const classesData = [
    {
      nom: 'Rôdeur',
      sousClasse: 'Traqueur',
      description: 'Pisteur et combattant agile des terres sauvages.',
    },
    {
      nom: 'Clerc',
      sousClasse: 'Domaine de la Vie',
      description: 'Lanceur de sorts divins axé sur le soin et la protection.',
    },
    {
      nom: 'Guerrier',
      sousClasse: 'Maître de guerre',
      description: 'Combattant polyvalent maîtrisant armes et armures.',
    },
  ];

  for (const c of classesData) {
    await db.insert(classe).values(c).onConflictDoNothing();
  }

  const allClasses = await db.select().from(classe);
  const rodeur = allClasses.find((c) => c.nom === 'Rôdeur') ?? allClasses[0];
  const clerc = allClasses.find((c) => c.nom === 'Clerc') ?? allClasses[0];

  // 3. Objets
  const [{ value: itemCount }] = await db.select({ value: count() }).from(objet);
  if (itemCount === 0) {
    await db.insert(objet).values([
      {
        nom: 'Épée longue +1',
        type: 'Arme',
        description: 'Confère un bonus de +1 aux jets d’attaque et de dégâts.',
      },
      {
        nom: 'Potion de soins',
        type: 'Potion',
        description: 'Restaure 2d4 + 2 points de vie.',
      },
    ]);
  }

  // 4. Sorts
  const [{ value: spellCount }] = await db.select({ value: count() }).from(sort);
  if (spellCount === 0) {
    await db.insert(sort).values([
      {
        nom: 'Soin des blessures',
        niveau: 1,
        description: 'Rend des points de vie à une créature touchée.',
        classeId: clerc?.id ?? null,
      },
      {
        nom: 'Boule de feu',
        niveau: 3,
        description: 'Explosion de flammes dans un rayon de 6 mètres.',
        classeId: rodeur?.id ?? null,
      },
    ]);
  }

  // 5. Les 2 personnages préfaits (si aucun personnage n'est encore présent)
  const [{ value: charCount }] = await db.select({ value: count() }).from(personnage);
  if (charCount === 0 && rodeur && clerc && defaultUser) {
    await db.insert(personnage).values([
      {
        nom: 'Sombrelame',
        prenom: 'Valen',
        niveau: 3,
        pv: 28,
        ca: 15,
        race: 'Elfe',
        favori: true,
        classeId: rodeur.id,
        utilisateurId: defaultUser.id,
      },
      {
        nom: 'Forgefer',
        prenom: 'Thorgar',
        niveau: 3,
        pv: 27,
        ca: 18,
        race: 'Nain',
        favori: false,
        classeId: clerc.id,
        utilisateurId: defaultUser.id,
      },
    ]);
  }
}

const isDirectRun =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectRun) {
  runSeed()
    .then(() => {
      console.log('Seed terminé.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Erreur seed :', err);
      process.exit(1);
    });
}