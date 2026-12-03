import express from "express";
import 'dotenv/config';
import hbs from "hbs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import homeRoutes from "./routes/homeRoutes.js";
import persoRoutes from "./routes/persoRoutes.js";

// En ES Modules, __dirname n'existe pas : on le recrée.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

// Handlebars : moteur de templates, dossier des vues et des partials
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));
hbs.registerPartials(path.join(__dirname, "views", "partials"));

// Lecture des formulaires (req.body) et fichiers statiques (css)
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/", homeRoutes);
app.use("/personnages", persoRoutes);

// 404 : aucune route ne correspond
app.use((req, res) => {
    res.status(404).render("erreur", { code: 404, message: "Page introuvable." });
});

// 500 : erreur remontée par un controller via next(error)
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).render("erreur", { code: 500, message: "Une erreur est survenue sur le serveur." });
});

app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
