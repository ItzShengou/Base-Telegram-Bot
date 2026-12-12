const db = require('../database');

const KEY = 'admins';

let cache = [];

async function load() {
  const stored = await db.get(KEY);
  cache = Array.isArray(stored) ? stored.map(String) : [];
  return cache;
}

function isAdmin(id) {
  return id !== undefined && cache.includes(String(id));
}

async function add(id) {
  const value = String(id);

  if (cache.includes(value)) return false;

  cache = [...cache, value];
  await db.set(KEY, cache);

  return true;
}

async function remove(id) {
  const value = String(id);

  if (!cache.includes(value)) return false;

  cache = cache.filter((adminId) => adminId !== value);
  await db.set(KEY, cache);

  return true;
}

async function list() {
  return [...cache];
}

module.exports = { load, isAdmin, add, remove, list };
