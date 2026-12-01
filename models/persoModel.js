import { asc, desc, eq } from "drizzle-orm";
import { db, personnage, classe } from "../src/db/index.js";

// Tous les personnages avec le nom de leur classe, favoris en premier.
export async function getAll({ limit } = {}) {
    const query = db
        .select({
            id: personnage.id,
            nom: personnage.nom,
            prenom: personnage.prenom,
            niveau: personnage.niveau,
            pv: personnage.pv,
            ca: personnage.ca,
            race: personnage.race,
            favori: personnage.favori,
            classe: classe.nom,
        })
        .from(personnage)
        .innerJoin(classe, eq(personnage.classeId, classe.id))
        .orderBy(desc(personnage.favori), asc(personnage.id));
    return limit ? query.limit(limit) : query;
}

// Inverse le favori. Renvoie le personnage modifié, ou undefined s'il n'existe pas.
export async function toggleFavori(id) {
    const [actuel] = await db
        .select({ favori: personnage.favori })
        .from(personnage)
        .where(eq(personnage.id, id));
    if (!actuel) return undefined;

    const [modifie] = await db
        .update(personnage)
        .set({ favori: !actuel.favori })
        .where(eq(personnage.id, id))
        .returning();
    return modifie;
}
