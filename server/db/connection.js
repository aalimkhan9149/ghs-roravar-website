const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const env = require('../src/config/env');

const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');
let dbInstance = null;

function resolveDbPath() {
  if (env.dbPath === ':memory:') return ':memory:';
  return path.isAbsolute(env.dbPath)
    ? env.dbPath
    : path.resolve(__dirname, '..', env.dbPath);
}

function ensureColumn(db, tableName, columnName, alterSql) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all().map((c) => c.name);
  if (!cols.includes(columnName)) {
    db.exec(alterSql);
  }
}

function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = resolveDbPath();
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  dbInstance = new DatabaseSync(dbPath);
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  dbInstance.exec(schemaSql);

  // Safe migrations for existing SQLite files
  ensureColumn(dbInstance, 'notices', 'is_published', 'ALTER TABLE notices ADD COLUMN is_published INTEGER NOT NULL DEFAULT 1');
  ensureColumn(dbInstance, 'toppers', 'photo_url', "ALTER TABLE toppers ADD COLUMN photo_url TEXT NOT NULL DEFAULT ''");
  ensureColumn(dbInstance, 'toppers', 'marks', "ALTER TABLE toppers ADD COLUMN marks TEXT NOT NULL DEFAULT ''");
  ensureColumn(dbInstance, 'staff', 'name_hi', "ALTER TABLE staff ADD COLUMN name_hi TEXT NOT NULL DEFAULT ''");
  ensureColumn(dbInstance, 'staff', 'designation_hi', "ALTER TABLE staff ADD COLUMN designation_hi TEXT NOT NULL DEFAULT ''");
  ensureColumn(dbInstance, 'staff', 'subject_hi', "ALTER TABLE staff ADD COLUMN subject_hi TEXT NOT NULL DEFAULT ''");
  ensureColumn(dbInstance, 'staff', 'classes', "ALTER TABLE staff ADD COLUMN classes TEXT NOT NULL DEFAULT '9 – 10'");
  ensureColumn(dbInstance, 'school_profile', 'hero_kicker_hi', "ALTER TABLE school_profile ADD COLUMN hero_kicker_hi TEXT NOT NULL DEFAULT 'UPMSP संबद्ध • कक्षा 9 एवं 10 • कोड: 061827'");
  ensureColumn(dbInstance, 'school_profile', 'hero_kicker_en', "ALTER TABLE school_profile ADD COLUMN hero_kicker_en TEXT NOT NULL DEFAULT 'UPMSP Affiliated • Classes 9th & 10th • Code: 061827'");
  ensureColumn(dbInstance, 'school_profile', 'hero_title_hi', "ALTER TABLE school_profile ADD COLUMN hero_title_hi TEXT NOT NULL DEFAULT 'राजकीय हाई स्कूल, रोरावर, अलीगढ़ — यूपी बोर्ड उत्कृष्टता केंद्र (कक्षा 9 व 10)'");
  ensureColumn(dbInstance, 'school_profile', 'hero_title_en', "ALTER TABLE school_profile ADD COLUMN hero_title_en TEXT NOT NULL DEFAULT 'Government High School, Roravar, Aligarh — UP Board Excellence (Class 9th & 10th)'");
  ensureColumn(dbInstance, 'school_profile', 'hero_lead_hi', "ALTER TABLE school_profile ADD COLUMN hero_lead_hi TEXT NOT NULL DEFAULT 'मुल्लापाड़ा, भुजपुरा, रोरावर (अलीगढ़) में स्थित उत्तर प्रदेश शासन द्वारा संचालित माध्यमिक विद्यालय — अनुभवी शिक्षकों, 4 कक्षा-कक्षों एवं विज्ञान प्रयोगशाला के साथ 94% बोर्ड परिणाम।'");
  ensureColumn(dbInstance, 'school_profile', 'hero_lead_en', "ALTER TABLE school_profile ADD COLUMN hero_lead_en TEXT NOT NULL DEFAULT 'A Government of Uttar Pradesh secondary institution at Mullapada, Bhujpura, Roravar, Aligarh—delivering disciplined UP Board Class 9th & 10th education with dedicated faculty, 4 classrooms, a Science Lab, and a 94% 2026 Board pass rate.'");
  ensureColumn(dbInstance, 'school_profile', 'office_hours_hi', "ALTER TABLE school_profile ADD COLUMN office_hours_hi TEXT NOT NULL DEFAULT 'सोमवार से शनिवार: प्रातः 08:30 बजे से दोपहर 01:30 बजे तक (सार्वजनिक अवकाश को छोड़कर)'");
  ensureColumn(dbInstance, 'school_profile', 'office_hours_en', "ALTER TABLE school_profile ADD COLUMN office_hours_en TEXT NOT NULL DEFAULT 'Monday to Saturday: 08:30 AM to 01:30 PM (excluding public holidays)'");

  return dbInstance;
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  closeDb,
  resolveDbPath
};
