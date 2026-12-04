# Créateur de personnages D&D

## Présentation

Application web pour créer et gérer des personnages de jeu de rôle inspirés de Dungeons & Dragons. On peut consulter les personnages et leurs caractéristiques, leur associer des sorts et des objets, puis gérer ces trois types de données. La page d'accueil met en avant les personnages favoris.

L'application est actuellement utilisée sans compte ni authentification.

## Stack technique

- **Langage** : JavaScript (modules ES)
- **Serveur web** : Node.js et Express 5
- **Rendu des pages** : EJS, HTML et CSS
- **Base de données** : SQLite, avec `better-sqlite3`
- **Accès aux données** : Drizzle ORM et Drizzle Kit

## Prérequis

- Node.js 22 LTS (et npm fourni avec Node.js)

## Lancement

Depuis un terminal, exécuter les commandes suivantes :

```bash
git clone https://github.com/selmib30/mkdir_dnd.git
cd mkdir_dnd
npm ci
npm start
```

Au premier démarrage, l'application crée les tables dans `dnd.db` et insère les données d'exemple si la base ne contient pas encore de personnages. Il n'y a pas de commande de migration ou de seed supplémentaire à lancer.

URL de l'application : <http://localhost:3000>

Pour choisir un autre port, définir la variable d'environnement `PORT` avant `npm start`.

### Entités et relations

- **Entités A et B** : A = `Personnage`, B = `Sort`. Un personnage peut posséder plusieurs sorts et un sort peut être associé à plusieurs personnages (N-N via `personnage_sorts`).
- **Relations 1-N** : `Classe` → `Personnage` et `Classe` → `Sort`.
- **Autre relation N-N** : `Personnage` ↔ `Objet` via `personnage_objets`.
- Le projet ne contient pas d'entité `Utilisateur` ni de relation utilisateur-personnage, malgré leur présence dans `SUJET.md`.

### Contenu du seed

Le seed ajoute **5 classes**, **5 personnages**, **10 sorts** et **10 objets**, avec leurs associations personnages-sorts et personnages-objets. Les personnages sont Aragorn, Elara, Aldric, Kaelen et Mira ; Aragorn et Elara sont marqués comme favoris.
