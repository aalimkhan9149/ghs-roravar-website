/**
 * Yearly Class 9 Admissions Repository (SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function mapRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    sessionYear: row.session_year,
    class9Admissions: Number(row.class9_admissions),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function findAll() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, session_year, class9_admissions, notes, created_at, updated_at
       FROM yearly_admissions
       ORDER BY session_year DESC, id DESC`
    )
    .all();
  return rows.map(mapRow);
}

async function findById(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, session_year, class9_admissions, notes, created_at, updated_at
       FROM yearly_admissions
       WHERE id = ?`
    )
    .get(numId);
  return mapRow(row);
}

async function findBySessionYear(sessionYear) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, session_year, class9_admissions, notes, created_at, updated_at
       FROM yearly_admissions
       WHERE session_year = ?`
    )
    .get(String(sessionYear).trim());
  return mapRow(row);
}

async function create({ sessionYear, class9Admissions, notes = '' }) {
  const cleanYear = String(sessionYear).trim();
  const existing = await findBySessionYear(cleanYear);
  if (existing) {
    const err = new Error(`Admission record for session "${cleanYear}" already exists.`);
    err.statusCode = 409;
    throw err;
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO yearly_admissions (session_year, class9_admissions, notes)
       VALUES (?, ?, ?)`
    )
    .run(cleanYear, Number(class9Admissions), String(notes || '').trim());

  return findById(result.lastInsertRowid);
}

async function update(id, data) {
  const existing = await findById(id);
  if (!existing) return null;

  const nextYear = data.sessionYear !== undefined ? String(data.sessionYear).trim() : existing.sessionYear;
  const nextCount = data.class9Admissions !== undefined ? Number(data.class9Admissions) : existing.class9Admissions;
  const nextNotes = data.notes !== undefined ? String(data.notes).trim() : existing.notes;

  if (nextYear !== existing.sessionYear) {
    const conflict = await findBySessionYear(nextYear);
    if (conflict && conflict.id !== existing.id) {
      const err = new Error(`Admission record for session "${nextYear}" already exists.`);
      err.statusCode = 409;
      throw err;
    }
  }

  const db = getDb();
  db.prepare(
    `UPDATE yearly_admissions
     SET session_year = ?, class9_admissions = ?, notes = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextYear, nextCount, nextNotes, Number(id));

  return findById(id);
}

async function remove(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return false;
  const db = getDb();
  const result = db.prepare('DELETE FROM yearly_admissions WHERE id = ?').run(numId);
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  findBySessionYear,
  create,
  update,
  remove
};
