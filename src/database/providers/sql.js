const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

module.exports = (options = {}) => {
  let db;

  async function connect() {
    const file = path.isAbsolute(options.file || '')
      ? options.file
      : path.join(__dirname, '..', '..', '..', options.file || 'data/bot.sqlite');

    fs.mkdirSync(path.dirname(file), { recursive: true });

    db = new DatabaseSync(file);
    db.exec(`
      CREATE TABLE IF NOT EXISTS storage (
        storage_key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);
  }

  async function get(key) {
    const row = db
      .prepare('SELECT value FROM storage WHERE storage_key = ?')
      .get(key);

    return row ? JSON.parse(row.value) : undefined;
  }

  async function set(key, value) {
    db.prepare(
      `INSERT INTO storage (storage_key, value) VALUES (?, ?)
       ON CONFLICT(storage_key) DO UPDATE SET value = excluded.value`
    ).run(key, JSON.stringify(value));

    return value;
  }

  async function remove(key) {
    const result = db
      .prepare('DELETE FROM storage WHERE storage_key = ?')
      .run(key);

    return result.changes > 0;
  }

  async function close() {
    db.close();
  }

  return { connect, get, set, delete: remove, close };
};
