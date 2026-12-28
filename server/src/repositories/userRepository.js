/**
 * Admin User Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function mapAdmin(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    username: row.username,
    name: row.role === 'principal' ? 'Mr. Sanjay Kumar Gupta' : row.username,
    role: row.role,
    passwordHash: row.password_hash,
    createdAt: row.created_at
  };
}

async function findByUsername(username) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, username, password_hash, role, created_at FROM admins WHERE LOWER(username) = LOWER(?) LIMIT 1')
    .get(String(username || '').trim());
  return mapAdmin(row);
}

async function findById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, username, password_hash, role, created_at FROM admins WHERE id = ? LIMIT 1')
    .get(Number(id));
  return mapAdmin(row);
}

async function isUsernameTaken(username, excludeId) {
  const db = getDb();
  const row = db
    .prepare('SELECT id FROM admins WHERE LOWER(username) = LOWER(?) AND id != ? LIMIT 1')
    .get(String(username || '').trim(), Number(excludeId));
  return Boolean(row);
}

async function updateCredentials(id, { username, passwordHash }) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const nextUsername = username !== undefined ? String(username).trim() : existing.username;
  const nextHash = passwordHash !== undefined ? passwordHash : existing.passwordHash;

  db.prepare('UPDATE admins SET username = ?, password_hash = ? WHERE id = ?')
    .run(nextUsername, nextHash, Number(id));

  return findById(id);
}

module.exports = {
  findByUsername,
  findById,
  isUsernameTaken,
  updateCredentials
};
