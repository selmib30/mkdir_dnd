import { asc, eq } from "drizzle-orm";
import { db, classe, objet, sort } from "../src/db/index.js";

export function getClasses() {
    return db.select().from(classe).orderBy(asc(classe.nom));
}

export function getObjets() {
    return db.select().from(objet).orderBy(asc(objet.type), asc(objet.nom));
}

export function getSorts() {
    return db
        .select({
            id: sort.id,
            nom: sort.nom,
            niveau: sort.niveau,
            description: sort.description,
            classe: classe.nom,
        })
        .from(sort)
        .leftJoin(classe, eq(sort.classeId, classe.id))
        .orderBy(asc(sort.niveau), asc(sort.nom));
}
