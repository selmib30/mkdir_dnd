import * as persoModel from "../models/persoModel.js";

// On n'accepte que des chemins internes ("/..."), jamais une URL vers un autre site.
function retourSecurise(retour) {
    if (typeof retour === "string" && retour.startsWith("/") && !/^\/[\\/]/.test(retour)) {
        return retour;
    }
    return "/";
}

export async function list(req, res, next) {
    try {
        const personnages = (await persoModel.getAll())
            .map((p) => ({ ...p, retour: req.originalUrl }));
        res.render("persos/index", { title: "Mes personnages", personnages });
    } catch (error) {
        next(error);
    }
}

// Page provisoire : le vrai formulaire de création sera écrit par un autre membre.
export function createForm(req, res) {
    res.render("persos/nouveau", { title: "Créer un personnage" });
}

export async function toggleFavori(req, res, next) {
    try {
        const id = Number(req.params.id);
        const modifie = Number.isInteger(id) ? await persoModel.toggleFavori(id) : undefined;

        if (!modifie) {
            return res.status(404).render("erreur", { code: 404, message: "Personnage introuvable." });
        }
        res.redirect(retourSecurise(req.body?.retour) + "#mes-personnages");
    } catch (error) {
        next(error);
    }
}
