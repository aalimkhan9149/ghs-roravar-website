/**
 * Inquiry Repository (SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

const VALID_STATUSES = ['new', 'in_progress', 'resolved'];

function mapRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    topic: row.topic,
    message: row.message,
    status: row.status,
    adminNote: row.admin_note || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function findAll({ status } = {}) {
  const db = getDb();
  const normalizedStatus = status ? String(status).trim().toLowerCase() : '';
  const conditions = [];
  const params = [];

  if (normalizedStatus && normalizedStatus !== 'all' && VALID_STATUSES.includes(normalizedStatus)) {
    conditions.push('status = ?');
    params.push(normalizedStatus);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT id, name, phone, topic, message, status, admin_note, created_at, updated_at
    FROM inquiries
    ${whereClause}
    ORDER BY
      CASE status
        WHEN 'new' THEN 0
        WHEN 'in_progress' THEN 1
        ELSE 2
      END ASC,
      created_at DESC,
      id DESC
  `;

  return db.prepare(sql).all(...params).map(mapRow);
}

async function findById(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;
  const db = getDb();
  const row = db
    .prepare(
      'SELECT id, name, phone, topic, message, status, admin_note, created_at, updated_at FROM inquiries WHERE id = ?'
    )
    .get(numId);
  return mapRow(row);
}

async function create({ name, phone, topic, message }) {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO inquiries (name, phone, topic, message, status, admin_note)
       VALUES (?, ?, ?, ?, 'new', '')`
    )
    .run(
      String(name).trim(),
      String(phone).trim(),
      String(topic).trim(),
      String(message).trim()
    );
  return findById(result.lastInsertRowid);
}

async function updateStatus(id, { status, adminNote }) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const nextStatus = status !== undefined ? String(status).trim().toLowerCase() : existing.status;
  const nextNote = adminNote !== undefined ? String(adminNote).trim() : existing.adminNote;

  db.prepare(
    `UPDATE inquiries
     SET status = ?, admin_note = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextStatus, nextNote, Number(id));

  return findById(id);
}

async function remove(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return false;
  const db = getDb();
  const result = db.prepare('DELETE FROM inquiries WHERE id = ?').run(numId);
  return result.changes > 0;
}

module.exports = {
  VALID_STATUSES,
  findAll,
  findById,
  create,
  updateStatus,
  remove
};
