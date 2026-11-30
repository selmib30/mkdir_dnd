import { eq } from "drizzle-orm";
import {
    db, utilisateur, classe, objet, sort,
    personnage, personnageObjet, personnageSort,
} from "./index.js";

// Le seed ne s'applique qu'une fois : il ne touche pas aux données existantes.
const [dejaLa] = await db.select().from(utilisateur).where(eq(utilisateur.pseudo, "demo"));
if (dejaLa) {
    console.log("Seed déjà appliqué (utilisateur « demo » présent). Rien à faire.");
    process.exit(0);
}

// Utilisateur de démo (le vrai système de compte viendra plus tard)
const [demo] = await db.insert(utilisateur).values({
    pseudo: "demo",
    email: "demo@example.com",
    motDePasse: "mot-de-passe-de-demo",
}).returning();

// Classes (nom unique : on ignore celles qui existent déjà)
await db.insert(classe).values([
    { nom: "Guerrier", sousClasse: "Champion", description: "Combattant aguerri, maître des armes et des armures." },
    { nom: "Magicien", sousClasse: "École d’évocation", description: "Érudit qui puise sa puissance dans l’étude des grimoires." },
    { nom: "Clerc", sousClasse: "Domaine de la vie", description: "Serviteur d’une divinité, capable de soigner et de protéger." },
    { nom: "Rôdeur", sousClasse: "Chasseur", description: "Pisteur et archer qui connaît les terres sauvages." },
    { nom: "Roublard", sousClasse: "Voleur", description: "Expert de la discrétion, de la ruse et des coups précis." },
    { nom: "Barde", sousClasse: "Collège du savoir", description: "Artiste dont la musique et les récits ont un pouvoir magique." },
]).onConflictDoNothing();
const classes = Object.fromEntries((await db.select().from(classe)).map((c) => [c.nom, c.id]));

// Objets
const objets = Object.fromEntries((await db.insert(objet).values([
    { nom: "Épée longue", type: "arme", description: "Lame polyvalente, maniée à une ou deux mains." },
    { nom: "Dague", type: "arme", description: "Petite lame légère, facile à dissimuler." },
    { nom: "Arc court", type: "arme", description: "Arc maniable, idéal pour les tirs rapides." },
    { nom: "Bâton d’arcaniste", type: "arme", description: "Bâton noueux qui aide à canaliser la magie." },
    { nom: "Bouclier", type: "armure", description: "Protège le bras qui le porte et augmente la défense." },
    { nom: "Cotte de mailles", type: "armure", description: "Armure lourde faite d’anneaux de métal entrelacés." },
    { nom: "Potion de soin", type: "consommable", description: "Rend quelques points de vie à celui qui la boit." },
    { nom: "Grimoire", type: "équipement", description: "Livre où le magicien consigne ses sorts." },
    { nom: "Corde de chanvre", type: "équipement", description: "Une quinzaine de mètres de corde solide." },
    { nom: "Torche", type: "équipement", description: "Éclaire les donjons pendant environ une heure." },
]).returning()).map((o) => [o.nom, o.id]));

// Sorts
const sorts = Object.fromEntries((await db.insert(sort).values([
    { nom: "Trait de feu", niveau: 0, classeId: classes["Magicien"], description: "Projette une flamme sur une cible à distance." },
    { nom: "Lumière", niveau: 0, classeId: classes["Clerc"], description: "Fait briller un objet d’une lueur vive." },
    { nom: "Projectile magique", niveau: 1, classeId: classes["Magicien"], description: "Des fléchettes de force touchent automatiquement leurs cibles." },
    { nom: "Bouclier", niveau: 1, classeId: classes["Magicien"], description: "Une barrière invisible vous protège un court instant." },
    { nom: "Sommeil", niveau: 1, classeId: classes["Magicien"], description: "Plonge dans le sommeil les créatures les plus faibles." },
    { nom: "Soins", niveau: 1, classeId: classes["Clerc"], description: "Rend des points de vie à une créature touchée." },
    { nom: "Marque du chasseur", niveau: 1, classeId: classes["Rôdeur"], description: "Désigne une proie que vous blessez plus facilement." },
    { nom: "Boule de feu", niveau: 3, classeId: classes["Magicien"], description: "Une explosion de flammes ravage une large zone." },
]).returning()).map((s) => [s.nom, s.id]));

// Les 2 personnages préfaits
const [thorin, elara] = await db.insert(personnage).values([
    { nom: "Frappe-Pierre", prenom: "Thorin", race: "Nain", niveau: 5, pv: 52, ca: 18, favori: true,
      classeId: classes["Guerrier"], utilisateurId: demo.id },
    { nom: "Lune-d’Argent", prenom: "Elara", race: "Elfe", niveau: 3, pv: 18, ca: 12, favori: false,
      classeId: classes["Magicien"], utilisateurId: demo.id },
]).returning();

await db.insert(personnageObjet).values([
    { personnageId: thorin.id, objetId: objets["Épée longue"], quantite: 1 },
    { personnageId: thorin.id, objetId: objets["Bouclier"], quantite: 1 },
    { personnageId: thorin.id, objetId: objets["Cotte de mailles"], quantite: 1 },
    { personnageId: thorin.id, objetId: objets["Potion de soin"], quantite: 2 },
    { personnageId: elara.id, objetId: objets["Bâton d’arcaniste"], quantite: 1 },
    { personnageId: elara.id, objetId: objets["Grimoire"], quantite: 1 },
    { personnageId: elara.id, objetId: objets["Dague"], quantite: 1 },
    { personnageId: elara.id, objetId: objets["Potion de soin"], quantite: 1 },
]);

await db.insert(personnageSort).values([
    { personnageId: elara.id, sortId: sorts["Trait de feu"] },
    { personnageId: elara.id, sortId: sorts["Projectile magique"] },
    { personnageId: elara.id, sortId: sorts["Bouclier"] },
    { personnageId: elara.id, sortId: sorts["Sommeil"] },
]);

console.log("Seed terminé : 2 personnages (Thorin, Elara), classes, objets et sorts créés.");
process.exit(0);
