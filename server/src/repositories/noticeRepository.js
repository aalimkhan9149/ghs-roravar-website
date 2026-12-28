/**
 * Notice Repository (Phase 3: SQLite Parameterized Queries)
 */
const { getDb } = require('../../db/connection');

function normalizeClassFilter(value) {
  if (!value) return 'All';
  const v = String(value).trim().toLowerCase();
  if (v === '9' || v === '9th') return '9th';
  if (v === '10' || v === '10th') return '10th';
  return 'All';
}

function escapeLikePattern(str) {
  return String(str).replace(/[\\%_]/g, '\\$&');
}

function mapRow(row) {
  if (!row) return null;
  const category = row.summary_en || 'general';
  return {
    id: String(row.id),
    targetClass: row.target_class,
    date: row.notice_date,
    noticeDate: row.notice_date,
    category: category,
    urgent: Boolean(row.is_pinned),
    isPinned: Boolean(row.is_pinned),
    isPublished: row.is_published === undefined ? true : Boolean(row.is_published),
    titleHi: row.title_hi,
    titleEn: row.title_en,
    summaryHi: row.summary_hi,
    summaryEn: row.summary_en,
    link: row.pdf_url || 'index.html#notices',
    pdfUrl: row.pdf_url || '',
    createdAt: row.created_at
  };
}

async function findAll({ targetClass, search, includeUnpublished = false } = {}) {
  const db = getDb();
  const normalizedClass = normalizeClassFilter(targetClass);
  const conditions = [];
  const params = [];

  if (!includeUnpublished) {
    conditions.push('is_published = 1');
  }

  if (normalizedClass !== 'All') {
    conditions.push('target_class = ?');
    params.push(normalizedClass);
  }

  const trimmedSearch = search ? String(search).trim() : '';
  if (trimmedSearch) {
    const pattern = `%${escapeLikePattern(trimmedSearch)}%`;
    conditions.push(
      "(title_hi LIKE ? ESCAPE '\\' OR title_en LIKE ? ESCAPE '\\' OR summary_hi LIKE ? ESCAPE '\\' OR summary_en LIKE ? ESCAPE '\\')"
    );
    params.push(pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT id, target_class, title_hi, title_en, summary_hi, summary_en, pdf_url, is_pinned, is_published, notice_date, created_at
    FROM notices
    ${whereClause}
    ORDER BY is_pinned DESC, notice_date DESC, id DESC
  `;

  return db.prepare(sql).all(...params).map(mapRow);
}

async function findById(id) {
  const db = getDb();
  const row = db
    .prepare(
      'SELECT id, target_class, title_hi, title_en, summary_hi, summary_en, pdf_url, is_pinned, is_published, notice_date, created_at FROM notices WHERE id = ?'
    )
    .get(Number(id));
  return mapRow(row);
}

async function create(data) {
  const db = getDb();
  const targetClass = normalizeClassFilter(data.targetClass || data.target_class);
  const noticeDate = data.date || data.notice_date;
  const summaryHi = data.summaryHi || data.summary_hi || data.category || 'general';
  const summaryEn = data.summaryEn || data.summary_en || data.category || 'general';
  const pdfUrl = data.removePdf
    ? ''
    : (data.pdfUrl || data.pdf_url || data.link || '');
  const isPinned = (data.isPinned !== undefined ? data.isPinned : (data.is_pinned !== undefined ? data.is_pinned : data.urgent)) ? 1 : 0;
  const rawPub = data.isPublished !== undefined ? data.isPublished : data.is_published;
  const isPublished = rawPub === undefined ? 1 : (rawPub ? 1 : 0);

  const result = db
    .prepare(`
      INSERT INTO notices (target_class, title_hi, title_en, summary_hi, summary_en, pdf_url, is_pinned, is_published, notice_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      targetClass,
      data.titleHi || data.title_hi,
      data.titleEn || data.title_en,
      summaryHi,
      summaryEn,
      pdfUrl,
      isPinned,
      isPublished,
      noticeDate
    );

  return findById(result.lastInsertRowid);
}

async function update(id, data) {
  const existing = await findById(id);
  if (!existing) return null;

  const db = getDb();
  const targetClass = (data.targetClass !== undefined || data.target_class !== undefined)
    ? normalizeClassFilter(data.targetClass || data.target_class)
    : existing.targetClass;
  const noticeDate = data.date !== undefined ? data.date : (data.notice_date !== undefined ? data.notice_date : existing.noticeDate);
  const titleHi = data.titleHi !== undefined ? data.titleHi : (data.title_hi !== undefined ? data.title_hi : existing.titleHi);
  const titleEn = data.titleEn !== undefined ? data.titleEn : (data.title_en !== undefined ? data.title_en : existing.titleEn);
  const summaryHi = data.summaryHi !== undefined ? data.summaryHi : (data.summary_hi !== undefined ? data.summary_hi : (data.category !== undefined ? data.category : existing.summaryHi));
  const summaryEn = data.summaryEn !== undefined ? data.summaryEn : (data.summary_en !== undefined ? data.summary_en : (data.category !== undefined ? data.category : existing.summaryEn));
  const pdfUrl = data.removePdf
    ? ''
    : (data.pdfUrl !== undefined ? data.pdfUrl : (data.pdf_url !== undefined ? data.pdf_url : (data.link !== undefined ? data.link : existing.pdfUrl)));
  const rawPinned = data.isPinned !== undefined ? data.isPinned : (data.is_pinned !== undefined ? data.is_pinned : (data.urgent !== undefined ? data.urgent : existing.isPinned));
  const rawPublished = data.isPublished !== undefined ? data.isPublished : (data.is_published !== undefined ? data.is_published : existing.isPublished);

  db.prepare(`
    UPDATE notices
    SET target_class = ?, title_hi = ?, title_en = ?, summary_hi = ?, summary_en = ?, pdf_url = ?, is_pinned = ?, is_published = ?, notice_date = ?
    WHERE id = ?
  `).run(targetClass, titleHi, titleEn, summaryHi, summaryEn, pdfUrl, rawPinned ? 1 : 0, rawPublished ? 1 : 0, noticeDate, Number(id));

  return findById(id);
}

async function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM notices WHERE id = ?').run(Number(id));
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
