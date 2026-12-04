# Projet : Créateur de Personnage D&D

## Le Pitch
Application web permettant de créer et gérer ses personnages D&D en ligne. On peut créer des personnages avec leur classe, niveau, sorts et équipement. Système complet de gestion de personnages avec classes, niveaux, sorts disponibles selon la classe et objets. La page d'accueil met en avant les personnages favoris.

## Membres du groupe
- Maxence Degache
- Bousseaud Lilas
- Benzouaoui Selim
- Bonnefoux Mathias

## Stack Technique
- **Framework** : Express.js (backend simple et flexible)
- **Base de données** : SQLite avec better-sqlite3 (légère, facile à déployer)
- **ORM** : Drizzle (typage fort, queries SQL natives)
- **Frontend** : HTML/CSS avec templating EJS

## Entités et Champs

### Classe
- id (PK)
- nom
- sous_classe
- description

### Personnage
- id (PK)
- nom
- prenom
- niveau
- pv
- ca (classe d'armure)
- favori (boolean)
- race
- classe_id (FK)

### Sort
- id (PK)
- nom
- niveau
- classe_id (FK)
- description

### Objet
- id (PK)
- nom
- type (arme, armure, outil, consommable, divers)
- description

### Personnage_Sort (table de jonction)
- personnage_id (FK)
- sort_id (FK)

### Personnage_Objet (table de jonction)
- personnage_id (FK)
- objet_id (FK)

## Relations

### Relations 1-N
1. **Classe → Personnage** : Une classe possède plusieurs personnages, un personnage n'a qu'une classe
2. **Classe → Sort** : Une classe possède plusieurs sorts, un sort appartient à une seule classe

### Relations N-N
- **Personnage ↔ Sort** : Un personnage possède plusieurs sorts, un sort peut être possédé par plusieurs personnages
- **Personnage ↔ Objet** : Un personnage possède plusieurs objets, un objet peut être porté par plusieurs personnages

## Entités Gérables (CRUD complet F1-F10)
- **Personnage** : Créer, lire, mettre à jour, supprimer
- **Sort** : Créer, lire, mettre à jour, supprimer

## Contenu du Seed (D4)
Au lancement, la base de données contiendra :
- 5 classes (Guerrier, Magicien, Voleur, Clerc, Rôdeur)
- 5 personnages complets de niveau 1 : Aragorn (Guerrier), Elara (Magicien), Aldric (Clerc), Kaelen (Rôdeur) et Mira (Voleur)
- 10 sorts répartis entre les classes
- 10 objets (armes, armures, outils, consommables)
- Les associations personnages-sorts et personnages-objets

## Page d'Accueil (F13-F14)
- **Affichage des personnages favoris** : Liste des personnages marqués comme favoris (Aragorn et Elara dans le seed)
- **Mise en avant** : On ajoute ou on retire un personnage des favoris depuis la liste des personnages ou depuis son formulaire d'édition