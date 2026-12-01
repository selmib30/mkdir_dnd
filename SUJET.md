# Projet : Créateur de Personnage D&D

## Le Pitch
Application web permettant de créer et gérer ses personnages D&D en ligne. Les utilisateurs peuvent créer des personnages avec leur classe, niveau, équipement et sorts. Système complet de gestion de personnages avec classes, niveaux et sorts disponibles selon la classe.

## Membres du groupe
- Maxence Degache
- Bousseaud Lilas
- Benzouaoui Selim
- Bonnefoux Mathias

## Stack Technique
- **Framework** : Express.js (backend simple et flexible)
- **Base de données** : SQLite (légère, facile à déployer)
- **ORM** : Drizzle (typage fort, queries SQL natives)
- **Frontend** : HTML/CSS/JavaScript (vanilla ou templating EJS)

## Entités et Champs

### Utilisateur
- id (PK)
- nom
- email
- mot_de_passe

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
- utilisateur_id (FK)

### Sort
- id (PK)
- nom
- niveau
- classe_id (FK)
- description

### Personnage_Sort (table de jonction)
- personnage_id (FK)
- sort_id (FK)

## Relations

### Relations 1-N
1. **Utilisateur → Personnage** : Un utilisateur possède plusieurs personnages, un personnage appartient à un seul utilisateur
2. **Classe → Personnage** : Une classe possède plusieurs personnages, un personnage n'a qu'une classe

### Relations N-N
- **Personnage ↔ Sort** : Un personnage possède plusieurs sorts, un sort peut être possédé par plusieurs personnages

## Entités Gérables (CRUD complet F1-F10)
- **Personnage** : Créer, lire, mettre à jour, supprimer
- **Sort** : Créer, lire, mettre à jour, supprimer

## Contenu du Seed (D4)
Au lancement, la base de données contiendra :
- 1 utilisateur par défaut
- 3 classes (Guerrier, Magicien, Voleur)
- 1 personnage complet de niveau 1 : "Aragorn" (Guerrier)
- 5 sorts d'exemple répartis entre les classes

## Page d'Accueil (F13-F14)
- **Affichage des personnages favoris** : Liste des personnages marqués comme favoris par l'utilisateur
- **Listes supplémentaires** : Classes disponibles, sorts par classe
