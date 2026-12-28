/**
 * Topper Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function deriveMarksOutOf600(marksPercent) {
  const numeric = parseFloat(String(marksPercent || '').replace('%', '').trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return '-';
  return `${Math.round((numeric / 100) * 600)}/600`;
}

function splitBilingualName(rawName) {
  const raw = String(rawName || '').trim();
  const match = raw.match(/^(.+?)\s*\(([^()]+)\)$/);
  if (match) {
    return { nameEn: match[1].trim(), nameHi: match[2].trim() };
  }
  return { nameEn: raw, nameHi: raw };
}

function mapRow(row) {
  if (!row) return null;
  const parsed = splitBilingualName(row.student_name);
  return {
    id: String(row.id),
    studentName: row.student_name,
    nameHi: parsed.nameHi,
    nameEn: parsed.nameEn,
    examYear: row.exam_year,
    year: row.exam_year,
    marksPercent: row.marks_percent,
    percentage: row.marks_percent,
    marks: row.marks || deriveMarksOutOf600(row.marks_percent),
    rankPosition: row.rank_position,
    rank: row.rank_position,
    noteHi: row.note_hi,
    noteEn: row.note_en,
    streamHi: row.note_hi,
    streamEn: row.note_en,
    photoUrl: row.photo_url || ''
  };
}

function formatStudentName(data) {
  if (data.studentName || data.student_name) {
    return String(data.studentName || data.student_name).trim();
  }
  const en = String(data.nameEn || '').trim();
  const hi = String(data.nameHi || '').trim();
  if (en && hi && en !== hi) {
    return `${en} (${hi})`;
  }
  return en || hi;
}

async function findAll({ year } = {}) {
  const db = getDb();
  if (year) {
    return db
      .prepare('SELECT id, student_name, exam_year, marks_percent, marks, rank_position, note_hi, note_en, photo_url FROM toppers WHERE exam_year = ? ORDER BY rank_position ASC, id ASC')
      .all(String(year))
      .map(mapRow);
  }
  return db
    .prepare('SELECT id, student_name, exam_year, marks_percent, marks, rank_position, note_hi, note_en, photo_url FROM toppers ORDER BY exam_year DESC, rank_position ASC, id ASC')
    .all()
    .map(mapRow);
}

async function findById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, student_name, exam_year, marks_percent, marks, rank_position, note_hi, note_en, photo_url FROM toppers WHERE id = ?')
    .get(Number(id));
  return mapRow(row);
}

async function create(data) {
  const db = getDb();
  const studentName = formatStudentName(data);
  const examYear = String(data.examYear || data.exam_year || data.year);
  const marksPercent = data.marksPercent || data.marks_percent || data.percentage;
  const marks = data.marks || deriveMarksOutOf600(marksPercent);
  const rankPosition = Number(data.rankPosition !== undefined ? data.rankPosition : (data.rank_position !== undefined ? data.rank_position : data.rank));
  const noteHi = data.noteHi || data.note_hi || data.streamHi || '';
  const noteEn = data.noteEn || data.note_en || data.streamEn || '';
  const photoUrl = data.photoUrl || data.photo_url || '';

  const result = db
    .prepare(`
      INSERT INTO toppers (student_name, exam_year, marks_percent, marks, rank_position, note_hi, note_en, photo_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(studentName, examYear, marksPercent, marks, rankPosition, noteHi, noteEn, photoUrl);

  return findById(result.lastInsertRowid);
}

async function update(id, data) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const studentName = formatStudentName(data) || existing.studentName;
  const examYear = String(data.examYear || data.exam_year || data.year || existing.examYear);
  const marksPercent = data.marksPercent || data.marks_percent || data.percentage || existing.marksPercent;
  const marks = data.marks !== undefined ? data.marks : existing.marks;
  const rankPosition = Number(
    data.rankPosition !== undefined ? data.rankPosition : (data.rank_position !== undefined ? data.rank_position : (data.rank !== undefined ? data.rank : existing.rankPosition))
  );
  const noteHi = data.noteHi !== undefined ? data.noteHi : (data.note_hi !== undefined ? data.note_hi : (data.streamHi !== undefined ? data.streamHi : existing.noteHi));
  const noteEn = data.noteEn !== undefined ? data.noteEn : (data.note_en !== undefined ? data.note_en : (data.streamEn !== undefined ? data.streamEn : existing.noteEn));
  const photoUrl = data.photoUrl !== undefined ? data.photoUrl : (data.photo_url !== undefined ? data.photo_url : existing.photoUrl);

  db.prepare(`
    UPDATE toppers
    SET student_name = ?, exam_year = ?, marks_percent = ?, marks = ?, rank_position = ?, note_hi = ?, note_en = ?, photo_url = ?
    WHERE id = ?
  `).run(studentName, examYear, marksPercent, marks, rankPosition, noteHi, noteEn, photoUrl, Number(id));

  return findById(id);
}

async function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM toppers WHERE id = ?').run(Number(id));
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
