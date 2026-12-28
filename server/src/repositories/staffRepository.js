/**
 * Staff Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function mapRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    nameEn: row.name,
    nameHi: row.name_hi || row.name,
    designation: row.designation,
    roleEn: row.designation,
    roleHi: row.designation_hi || row.designation,
    qualification: row.qualification,
    qual: row.qualification,
    subjects: row.subjects,
    subjectEn: row.subjects,
    subjectHi: row.subject_hi || row.subjects,
    classes: row.classes || '9 – 10',
    displayOrder: row.display_order
  };
}

async function findAll() {
  const db = getDb();
  return db
    .prepare('SELECT id, name, name_hi, designation, designation_hi, qualification, subjects, subject_hi, classes, display_order FROM staff ORDER BY display_order ASC, id ASC')
    .all()
    .map(mapRow);
}

async function findById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, name, name_hi, designation, designation_hi, qualification, subjects, subject_hi, classes, display_order FROM staff WHERE id = ?')
    .get(Number(id));
  return mapRow(row);
}

async function create(data) {
  const db = getDb();
  const maxRow = db.prepare('SELECT COALESCE(MAX(display_order), 0) AS max_order FROM staff').get();
  const displayOrder = data.displayOrder !== undefined ? Number(data.displayOrder) : Number(maxRow.max_order) + 1;

  const result = db
    .prepare(`
      INSERT INTO staff (name, name_hi, designation, designation_hi, qualification, subjects, subject_hi, classes, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.nameEn || data.name,
      data.nameHi || data.nameEn || data.name,
      data.roleEn || data.designation,
      data.roleHi || data.roleEn || data.designation,
      data.qual || data.qualification,
      data.subjectEn || data.subjects,
      data.subjectHi || data.subjectEn || data.subjects,
      data.classes || '9 – 10',
      displayOrder
    );

  return findById(result.lastInsertRowid);
}

async function update(id, data) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const name = data.nameEn !== undefined ? data.nameEn : (data.name !== undefined ? data.name : existing.nameEn);
  const nameHi = data.nameHi !== undefined ? data.nameHi : existing.nameHi;
  const designation = data.roleEn !== undefined ? data.roleEn : (data.designation !== undefined ? data.designation : existing.roleEn);
  const designationHi = data.roleHi !== undefined ? data.roleHi : existing.roleHi;
  const qualification = data.qual !== undefined ? data.qual : (data.qualification !== undefined ? data.qualification : existing.qual);
  const subjects = data.subjectEn !== undefined ? data.subjectEn : (data.subjects !== undefined ? data.subjects : existing.subjectEn);
  const subjectHi = data.subjectHi !== undefined ? data.subjectHi : existing.subjectHi;
  const classes = data.classes !== undefined ? data.classes : existing.classes;
  const displayOrder = data.displayOrder !== undefined ? Number(data.displayOrder) : existing.displayOrder;

  db.prepare(`
    UPDATE staff
    SET name = ?, name_hi = ?, designation = ?, designation_hi = ?, qualification = ?, subjects = ?, subject_hi = ?, classes = ?, display_order = ?
    WHERE id = ?
  `).run(name, nameHi, designation, designationHi, qualification, subjects, subjectHi, classes, displayOrder, Number(id));

  return findById(id);
}

async function reorder(orderedIds) {
  const db = getDb();
  const stmt = db.prepare('UPDATE staff SET display_order = ? WHERE id = ?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      stmt.run(idx + 1, Number(id));
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return findAll();
}

async function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM staff WHERE id = ?').run(Number(id));
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  reorder,
  remove
};
