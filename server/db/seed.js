const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const { getDb, closeDb } = require('./connection');

const SEED_SQL_PATH = path.resolve(__dirname, 'seed.sql');
const ALLOWED_ADMIN_ROLES = new Set(['principal', 'clerk', 'admin']);

function seedDatabase({ force = false, requireAdminEnv = true } = {}) {
  const db = getDb();

  if (force) {
    db.exec(`
      DELETE FROM notices;
      DELETE FROM toppers;
      DELETE FROM papers;
      DELETE FROM staff;
      DELETE FROM school_profile;
      DELETE FROM yearly_admissions;
      DELETE FROM admins;
    `);
  }

  const noticeCount = db.prepare('SELECT COUNT(*) AS total FROM notices').get().total;
  if (noticeCount === 0) {
    const seedSql = fs.readFileSync(SEED_SQL_PATH, 'utf8');
    db.exec(seedSql);
  } else {
    const profileCount = db.prepare('SELECT COUNT(*) AS total FROM school_profile').get().total;
    if (profileCount === 0) {
      db.prepare(`
        INSERT INTO school_profile (
          id, name_en, name_hi, address_en, address_hi, udise_code, upmsp_code, established_date,
          email, phone, total_students, class9_students, class10_students, board_pass_rate,
          teaching_staff_count, classrooms_count, science_labs_count,
          computer_lab_status, library_status, playground_status
        ) VALUES (
          1,
          'Government High School, Roravar, Aligarh',
          'राजकीय हाई स्कूल, रोरावर, अलीगढ़',
          'Mullapada, Bhujpura, Roravar, Aligarh, Uttar Pradesh - 202001',
          'मुल्लापाड़ा, भुजपुरा, रोरावर, अलीगढ़, उत्तर प्रदेश - 202001',
          '09121005012',
          '061827',
          '01 April 2023',
          'ghsroravar2023@gmail.com',
          '+91 9412173421',
          98, 52, 46, '94%', 3, 4, 1,
          'Currently Unavailable (Planned)',
          'Currently Unavailable (Planned)',
          'Currently Unavailable'
        )
      `).run();
    }
  }

  const admissionsCount = db.prepare('SELECT COUNT(*) AS total FROM yearly_admissions').get().total;
  if (admissionsCount === 0) {
    db.prepare(`
      INSERT OR IGNORE INTO yearly_admissions (session_year, class9_admissions, notes)
      VALUES
        ('2024-25', 44, 'UP Board Class 9th intake (Session 2024-25)'),
        ('2025-26', 48, 'UP Board Class 9th intake (Session 2025-26)'),
        ('2026-27', 52, 'Current Class 9th enrolled batch (Session 2026-27)')
    `).run();
  }

  const username = env.adminUsername;
  const password = env.adminPassword;
  const role = ALLOWED_ADMIN_ROLES.has(env.adminRole) ? env.adminRole : 'principal';

  if (username && password) {
    const passwordHash = bcrypt.hashSync(password, 12);
    db.prepare(`
      INSERT INTO admins (username, password_hash, role)
      VALUES (?, ?, ?)
      ON CONFLICT(username) DO UPDATE SET
        password_hash = excluded.password_hash,
        role = excluded.role
    `).run(username, passwordHash, role);
    console.log(`[auth] Admin account "${username}" upserted (role: ${role}).`);
  } else if (requireAdminEnv) {
    throw new Error(
      'Missing ADMIN_USERNAME or ADMIN_PASSWORD in server/.env. Set both environment variables before seeding admins.'
    );
  } else {
    const adminCount = db.prepare('SELECT COUNT(*) AS total FROM admins').get().total;
    if (adminCount === 0) {
      console.warn(
        '[auth] No admin account seeded. Add ADMIN_USERNAME and ADMIN_PASSWORD to server/.env and run "npm run db:seed".'
      );
    }
  }

  return {
    admins: db.prepare('SELECT COUNT(*) AS total FROM admins').get().total,
    notices: db.prepare('SELECT COUNT(*) AS total FROM notices').get().total,
    toppers: db.prepare('SELECT COUNT(*) AS total FROM toppers').get().total,
    papers: db.prepare('SELECT COUNT(*) AS total FROM papers').get().total,
    staff: db.prepare('SELECT COUNT(*) AS total FROM staff').get().total,
    school_profile: db.prepare('SELECT COUNT(*) AS total FROM school_profile').get().total,
    yearly_admissions: db.prepare('SELECT COUNT(*) AS total FROM yearly_admissions').get().total
  };
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  try {
    const counts = seedDatabase({ force, requireAdminEnv: true });
    console.log('Seeded SQLite database:', counts);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    closeDb();
  }
}

module.exports = {
  seedDatabase
};
