const mysql = require('mysql2/promise');

module.exports = (options = {}) => {
  let pool;

  async function connect() {
    pool = mysql.createPool({
      host: options.host || 'localhost',
      port: options.port || 3306,
      user: options.user || 'root',
      password: options.password || '',
      database: options.database || 'telegram_bot',
      waitForConnections: true,
      connectionLimit: options.connectionLimit || 10
    });

    await pool.query(`
      CREATE TABLE IF NOT EXISTS storage (
        storage_key VARCHAR(191) PRIMARY KEY,
        value LONGTEXT NOT NULL
      )
    `);
  }

  async function get(key) {
    const [rows] = await pool.execute(
      'SELECT value FROM storage WHERE storage_key = ?',
      [key]
    );

    return rows.length ? JSON.parse(rows[0].value) : undefined;
  }

  async function set(key, value) {
    await pool.execute(
      `INSERT INTO storage (storage_key, value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE value = VALUES(value)`,
      [key, JSON.stringify(value)]
    );

    return value;
  }

  async function remove(key) {
    const [result] = await pool.execute(
      'DELETE FROM storage WHERE storage_key = ?',
      [key]
    );

    return result.affectedRows > 0;
  }

  async function close() {
    await pool.end();
  }

  return { connect, get, set, delete: remove, close };
};
