import { all, get, run } from "./database";
import { hashPassword } from "../utils/password";

export async function initializeDatabase(): Promise<void> {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'analyst', 'viewer')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS financial_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL CHECK (amount >= 0),
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      category TEXT NOT NULL,
      record_date TEXT NOT NULL,
      notes TEXT,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (created_by) REFERENCES users (id)
    )
  `);

  await seedDefaultAdmin();
}

async function seedDefaultAdmin(): Promise<void> {
  const admin = await get<{ id: number }>(
    "SELECT id FROM users WHERE role = 'admin' LIMIT 1",
  );

  if (admin) {
    return;
  }

  const passwordHash = await hashPassword("admin123");

  await run(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES (?, ?, ?, 'admin', 1)`,
    ["System Admin", "admin@zorvyn.local", passwordHash],
  );

  const currentUsers = await all<{ email: string }>(
    "SELECT email FROM users ORDER BY id ASC",
  );

  if (currentUsers.length === 1) {
    // eslint-disable-next-line no-console
    console.log("Seeded default admin: admin@zorvyn.local / admin123");
  }
}
