import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';

const sqlite = new Database('./dnd.db');
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    sous_classe TEXT,
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS personnages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    prenom TEXT NOT NULL,
    niveau INTEGER NOT NULL DEFAULT 1,
    pv INTEGER NOT NULL DEFAULT 10,
    ca INTEGER NOT NULL DEFAULT 10,
    favori INTEGER NOT NULL DEFAULT 0,
    race TEXT NOT NULL,
    classe_id INTEGER NOT NULL REFERENCES classes(id)
  );
  CREATE TABLE IF NOT EXISTS sorts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    niveau INTEGER NOT NULL,
    classe_id INTEGER NOT NULL REFERENCES classes(id),
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS personnage_sorts (
    personnage_id INTEGER NOT NULL REFERENCES personnages(id),
    sort_id INTEGER NOT NULL REFERENCES sorts(id),
    PRIMARY KEY (personnage_id, sort_id)
  );
  CREATE TABLE IF NOT EXISTS objets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'divers',
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS personnage_objets (
    personnage_id INTEGER NOT NULL REFERENCES personnages(id),
    objet_id INTEGER NOT NULL REFERENCES objets(id),
    PRIMARY KEY (personnage_id, objet_id)
  );
`); 

export const db = drizzle(sqlite, { schema });
