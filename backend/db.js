const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(path.join(DB_DIR, 'devices.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL CHECK(platform IN ('android', 'ios', 'web')),
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed a default user (password: "password123")
const seedUser = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!seedUser) {
  const { v4: uuidv4 } = require('uuid');
  db.prepare(`INSERT INTO users (id, username, password, created_at) VALUES (?, ?, ?, ?)`)
    .run(uuidv4(), 'admin', 'password123', new Date().toISOString());
}

module.exports = db;
