import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import type { PlanDraft, PlanItem } from './planner';

export type AppearancePreference = 'system' | 'light' | 'dark';

type LocalData = {
  items: PlanItem[];
  appearance: AppearancePreference;
};

type PlannerStore = {
  items: readonly PlanItem[] | null;
  readError: boolean;
  appearance: AppearancePreference;
  setAppearance(value: AppearancePreference): void;
  reload(): void;
  save(draft: PlanDraft, id?: number): void;
  remove(id: number): void;
  clear(): void;
};

const PlannerContext = createContext<PlannerStore | null>(null);
const selectAgenda = 'SELECT id, kind, title, date, start, end FROM agenda';
const selectAppearance = "SELECT value FROM preferences WHERE key = 'appearance'";
let database: SQLiteDatabase | undefined;

function getDatabase() {
  if (database) return database;
  const connection = openDatabaseSync('planner.db');
  try {
    connection.execSync(`
      PRAGMA secure_delete = ON;
      CREATE TABLE IF NOT EXISTS agenda (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        start TEXT NOT NULL,
        end TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS preferences (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);
  } catch (error) {
    connection.closeSync();
    throw error;
  }
  database = connection;
  return database;
}

function readAppearance(row: { value: string } | null): AppearancePreference {
  return row?.value === 'dark' || row?.value === 'light' ? row.value : 'system';
}

function readData(db: SQLiteDatabase): LocalData {
  return {
    items: db.getAllSync<PlanItem>(selectAgenda),
    appearance: readAppearance(db.getFirstSync<{ value: string }>(selectAppearance)),
  };
}

async function loadData(): Promise<LocalData> {
  const db = getDatabase();
  const [items, appearance] = await Promise.all([
    db.getAllAsync<PlanItem>(selectAgenda),
    db.getFirstAsync<{ value: string }>(selectAppearance),
  ]);
  return { items, appearance: readAppearance(appearance) };
}

export function PlannerProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<LocalData | null>(null);
  const [readError, setReadError] = useState(false);
  const revision = useRef(0);

  useEffect(() => {
    let active = true;
    const loadRevision = ++revision.current;
    void loadData().then(
      initial => { if (active && revision.current === loadRevision) setData(initial); },
      () => { if (active && revision.current === loadRevision) setReadError(true); },
    );
    return () => { active = false; };
  }, []);

  function reload() {
    revision.current++;
    try {
      setData(readData(getDatabase()));
      setReadError(false);
    } catch {
      setData(null);
      setReadError(true);
    }
  }

  function change(write: (db: SQLiteDatabase) => void) {
    const db = getDatabase();
    let next: LocalData | null = null;
    db.withTransactionSync(() => {
      write(db);
      next = readData(db);
    });
    revision.current++;
    setData(next);
    setReadError(false);
  }

  const store: PlannerStore = {
    items: data?.items ?? null,
    appearance: data?.appearance ?? 'system',
    readError,
    setAppearance(value) {
      change(db => db.runSync(`
        INSERT INTO preferences (key, value) VALUES ('appearance', ?)
        ON CONFLICT (key) DO UPDATE SET value = excluded.value
      `, value));
    },
    reload,
    save({ kind, title, date, start, end }, id) {
      change(db => {
        if (id === undefined) {
          db.runSync('INSERT INTO agenda (kind, title, date, start, end) VALUES (?, ?, ?, ?, ?)',
            kind, title, date, start, end);
        } else {
          const result = db.runSync('UPDATE agenda SET kind = ?, title = ?, date = ?, start = ?, end = ? WHERE id = ?',
            kind, title, date, start, end, id);
          if (!result.changes) throw new Error('Item no longer exists');
        }
      });
    },
    remove(id) {
      change(db => db.runSync('DELETE FROM agenda WHERE id = ?', id));
    },
    clear() {
      change(db => db.execSync('DELETE FROM agenda; DELETE FROM preferences;'));
    },
  };

  return <PlannerContext.Provider value={store}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const store = useContext(PlannerContext);
  if (!store) throw new Error('Missing PlannerProvider');
  return store;
}
