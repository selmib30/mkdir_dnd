import { sqliteTable, text, integer, primaryKey, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// Table Utilisateur
export const utilisateurs = sqliteTable('utilisateurs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  email: text('email').unique().notNull(),
  motDePasse: text('mot_de_passe').notNull(),
});

// Table Classe
export const classes = sqliteTable('classes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  sousClasse: text('sous_classe'),
  description: text('description'),
});

// Table Personnage
export const personnages = sqliteTable('personnages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  prenom: text('prenom').notNull(),
  niveau: integer('niveau').notNull().default(1),
  pv: integer('pv').notNull().default(10),
  ca: integer('ca').notNull().default(10),
  favori: integer('favori').notNull().default(0),
  race: text('race').notNull(),
  fiche: text('fiche').notNull().default('{}'),
  classeId: integer('classe_id').notNull().references(() => classes.id),
  utilisateurId: integer('utilisateur_id').notNull().references(() => utilisateurs.id),
});

// Table Sort
export const sorts = sqliteTable('sorts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  niveau: integer('niveau').notNull(),
  classeId: integer('classe_id').notNull().references(() => classes.id),
  description: text('description'),
});

// Table de jonction Personnage-Sort
export const personnageSorts = sqliteTable('personnage_sorts', {
  personnageId: integer('personnage_id').notNull().references(() => personnages.id),
  sortId: integer('sort_id').notNull().references(() => sorts.id),
}, (table) => ({
  pk: primaryKey({ columns: [table.personnageId, table.sortId] }),
}));

// Table Objet
export const objets = sqliteTable('objets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  type: text('type').notNull().default('divers'),
  description: text('description'),
});

// Table de jonction Personnage-Objet
export const personnageObjets = sqliteTable('personnage_objets', {
  personnageId: integer('personnage_id').notNull().references(() => personnages.id),
  objetId: integer('objet_id').notNull().references(() => objets.id),
}, (table) => ({
  pk: primaryKey({ columns: [table.personnageId, table.objetId] }),
}));

// Relations
export const utilisateurRelations = relations(utilisateurs, ({ many }) => ({
  personnages: many(personnages),
}));

export const classeRelations = relations(classes, ({ many }) => ({
  personnages: many(personnages),
  sorts: many(sorts),
}));

export const personnageRelations = relations(personnages, ({ one, many }) => ({
  utilisateur: one(utilisateurs, {
    fields: [personnages.utilisateurId],
    references: [utilisateurs.id],
  }),
  classe: one(classes, {
    fields: [personnages.classeId],
    references: [classes.id],
  }),
  sorts: many(personnageSorts),
}));

export const sortRelations = relations(sorts, ({ one, many }) => ({
  classe: one(classes, {
    fields: [sorts.classeId],
    references: [classes.id],
  }),
  personnages: many(personnageSorts),
}));

export const personnageSortRelations = relations(personnageSorts, ({ one }) => ({
  personnage: one(personnages, {
    fields: [personnageSorts.personnageId],
    references: [personnages.id],
  }),
  sort: one(sorts, {
    fields: [personnageSorts.sortId],
    references: [sorts.id],
  }),
}));
