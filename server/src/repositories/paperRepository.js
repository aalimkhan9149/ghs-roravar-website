/**
 * Papers & Syllabus Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function normalizeClassLevel(value) {
  if (!value) return null;
  const v = String(value).trim().toLowerCase();
  if (v === '9' || v === '9th') return '9th';
  if (v === '10' || v === '10th') return '10th';
  if (v === 'all') return null;
  return null;
}

function inferType(row) {
  const yearLower = String(row.exam_year || '').toLowerCase();
  const urlLower = String(row.pdf_url || '').toLowerCase();
  return (yearLower.includes('syllabus') || urlLower.includes('syllabus')) ? 'syllabus' : 'paper';
}

function mapRow(row) {
  if (!row) return null;
  const type = inferType(row);
  return {
    id: String(row.id),
    type: type,
    targetClass: row.target_class,
    classLevel: row.target_class,
    subjectHi: row.subject_hi,
    subjectEn: row.subject_en,
    examYear: row.exam_year,
    year: row.exam_year,
    boardRef: row.exam_year,
    pdfUrl: row.pdf_url
  };
}

async function findAll({ classLevel, type } = {}) {
  const db = getDb();
  const normalizedClass = normalizeClassLevel(classLevel);
  const conditions = [];
  const params = [];

  if (normalizedClass) {
    conditions.push('target_class = ?');
    params.push(normalizedClass);
  }

  if (type === 'syllabus') {
    conditions.push("(LOWER(exam_year) LIKE '%syllabus%' OR LOWER(pdf_url) LIKE '%syllabus%')");
  } else if (type === 'paper') {
    conditions.push("NOT (LOWER(exam_year) LIKE '%syllabus%' OR LOWER(pdf_url) LIKE '%syllabus%')");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT id, target_class, subject_hi, subject_en, exam_year, pdf_url
    FROM papers
    ${whereClause}
    ORDER BY exam_year DESC, id ASC
  `;

  return db.prepare(sql).all(...params).map(mapRow);
}

async function findById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, target_class, subject_hi, subject_en, exam_year, pdf_url FROM papers WHERE id = ?')
    .get(Number(id));
  return mapRow(row);
}

async function create(data) {
  const db = getDb();
  const targetClass = normalizeClassLevel(data.targetClass || data.target_class || data.classLevel) || '10th';
  const subjectHi = data.subjectHi || data.subject_hi;
  const subjectEn = data.subjectEn || data.subject_en;
  let examYear = String(data.examYear || data.exam_year || data.year || new Date().getFullYear());
  if (data.type === 'syllabus' && !examYear.toLowerCase().includes('syllabus')) {
    examYear = `Syllabus ${examYear}`;
  }
  const pdfUrl = data.pdfUrl || data.pdf_url;

  const result = db
    .prepare(`
      INSERT INTO papers (target_class, subject_hi, subject_en, exam_year, pdf_url)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(targetClass, subjectHi, subjectEn, examYear, pdfUrl);

  return findById(result.lastInsertRowid);
}

async function update(id, data) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const targetClass = normalizeClassLevel(data.targetClass || data.target_class || data.classLevel) || existing.targetClass;
  const subjectHi = data.subjectHi !== undefined ? data.subjectHi : (data.subject_hi !== undefined ? data.subject_hi : existing.subjectHi);
  const subjectEn = data.subjectEn !== undefined ? data.subjectEn : (data.subject_en !== undefined ? data.subject_en : existing.subjectEn);
  let examYear = data.examYear !== undefined ? String(data.examYear) : (data.exam_year !== undefined ? String(data.exam_year) : (data.year !== undefined ? String(data.year) : existing.examYear));
  if (data.type === 'syllabus' && !examYear.toLowerCase().includes('syllabus')) {
    examYear = `Syllabus ${examYear}`;
  }
  const pdfUrl = data.pdfUrl !== undefined ? data.pdfUrl : (data.pdf_url !== undefined ? data.pdf_url : existing.pdfUrl);

  db.prepare(`
    UPDATE papers
    SET target_class = ?, subject_hi = ?, subject_en = ?, exam_year = ?, pdf_url = ?
    WHERE id = ?
  `).run(targetClass, subjectHi, subjectEn, examYear, pdfUrl, Number(id));

  return findById(id);
}

async function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM papers WHERE id = ?').run(Number(id));
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
