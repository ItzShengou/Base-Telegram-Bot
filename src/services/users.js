const db = require('../database');

function key(id) {
  return `user:${id}`;
}

function normalize(from) {
  return {
    id: String(from.id),
    first_name: from.first_name || '',
    last_name: from.last_name || '',
    username: from.username || '',
    language_code: from.language_code || '',
    is_premium: Boolean(from.is_premium),
    updated_at: new Date().toISOString()
  };
}

async function save(from) {
  const id = String(from.id);
  const existing = await db.get(key(id));
  const user = {
    ...normalize(from),
    created_at: existing?.created_at || new Date().toISOString()
  };

  await db.set(key(id), user);
  return user;
}

async function get(id) {
  return db.get(key(id));
}

module.exports = { save, get };
