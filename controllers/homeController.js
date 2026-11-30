import * as persoModel from "../models/persoModel.js";
import * as bibliothequeModel from "../models/bibliothequeModel.js";

const ONGLETS = [
    { id: "classes", label: "Classes" },
    { id: "objets", label: "Objets" },
    { id: "sorts", label: "Sorts" },
];

export async function showHome(req, res, next) {
    try {
        // L'onglet vient de l'URL (?onglet=sorts) ; on n'accepte que les valeurs connues.
        const onglet = ONGLETS.some((o) => o.id === req.query.onglet) ? req.query.onglet : "classes";

        // "retour" permet au formulaire de l'étoile de revenir sur cette même page.
        const personnages = (await persoModel.getAll({ limit: 6 }))
            .map((p) => ({ ...p, retour: req.originalUrl }));

        const data = {
            title: "Accueil",
            personnages,
            onglets: ONGLETS.map((o) => ({ ...o, actif: o.id === onglet })),
            afficherClasses: onglet === "classes",
            afficherObjets: onglet === "objets",
            afficherSorts: onglet === "sorts",
        };

        // On ne charge que les données de l'onglet affiché.
        if (onglet === "classes") data.classes = await bibliothequeModel.getClasses();
        if (onglet === "objets") data.objets = await bibliothequeModel.getObjets();
        if (onglet === "sorts") data.sorts = await bibliothequeModel.getSorts();

        res.render("index", data);
    } catch (error) {
        next(error);
    }
}
