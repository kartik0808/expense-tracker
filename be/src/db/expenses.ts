import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'expenses.db');

let db: Database.Database | null = null;

export interface Expense {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
  created_at: string; // ISO timestamp
}

export interface NewExpense {
  amount: number;
  currency?: string;
  category: string;
  description: string;
  merchant?: string | null;
  original_input: string;
}

function getDb(): Database.Database {
  if (!db) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    db = new Database(DB_PATH);
  }
  return db;
}

export function initializeDatabase(): void {
  const database = getDb();

  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      merchant TEXT,
      original_input TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `;

  database.exec(createTableSQL);
}

export function createExpense(expense: NewExpense): Expense {
  const database = getDb();

  const stmt = database.prepare<[
    number,
    string,
    string,
    string,
    string | null,
    string
  ]>(
    `
      INSERT INTO expenses (
        amount,
        currency,
        category,
        description,
        merchant,
        original_input
      ) VALUES (?, ?, ?, ?, ?, ?)
    `
  );

  const currency = expense.currency ?? 'INR';
  const merchant = expense.merchant ?? null;

  const result = stmt.run(
    expense.amount,
    currency,
    expense.category,
    expense.description,
    merchant,
    expense.original_input
  );

  const id = Number(result.lastInsertRowid);

  const rowStmt = database.prepare<[number], Expense>(
    `
      SELECT
        id,
        amount,
        currency,
        category,
        description,
        merchant,
        original_input,
        created_at
      FROM expenses
      WHERE id = ?
    `
  );

  const created = rowStmt.get(id);

  if (!created) {
    throw new Error('Failed to retrieve created expense');
  }

  return created;
}

export function getAllExpenses(): Expense[] {
  const database = getDb();

  const stmt = database.prepare<[], Expense>(
    `
      SELECT
        id,
        amount,
        currency,
        category,
        description,
        merchant,
        original_input,
        created_at
      FROM expenses
      ORDER BY created_at DESC, id DESC
    `
  );

  return stmt.all();
}

export function deleteExpense(id: number): boolean {
  const database = getDb();

  const stmt = database.prepare<[number]>(
    `
      DELETE FROM expenses
      WHERE id = ?
    `
  );

  const result = stmt.run(id);
  return result.changes > 0;
}


