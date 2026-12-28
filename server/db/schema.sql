-- ============================================================================
-- Government High School, Roravar, Aligarh (UP Board Class 9th & 10th)
-- UDISE: 09121005012 | UPMSP Code: 061827
-- SQLite Database Schema (Phase 3 + Admin Control Extensions)
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('principal', 'clerk', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_class TEXT NOT NULL DEFAULT 'All' CHECK (target_class IN ('9th', '10th', 'All')),
  title_hi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_hi TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  pdf_url TEXT NOT NULL DEFAULT '',
  is_pinned INTEGER NOT NULL DEFAULT 0 CHECK (is_pinned IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  notice_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_notices_class_date
  ON notices(target_class, notice_date DESC);

CREATE TABLE IF NOT EXISTS toppers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT NOT NULL,
  exam_year TEXT NOT NULL,
  marks_percent TEXT NOT NULL,
  marks TEXT NOT NULL DEFAULT '',
  rank_position INTEGER NOT NULL,
  note_hi TEXT NOT NULL DEFAULT '',
  note_en TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_toppers_exam_year
  ON toppers(exam_year);

CREATE TABLE IF NOT EXISTS papers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_class TEXT NOT NULL CHECK (target_class IN ('9th', '10th')),
  subject_hi TEXT NOT NULL,
  subject_en TEXT NOT NULL,
  exam_year TEXT NOT NULL,
  pdf_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  name_hi TEXT NOT NULL DEFAULT '',
  designation TEXT NOT NULL,
  designation_hi TEXT NOT NULL DEFAULT '',
  qualification TEXT NOT NULL,
  subjects TEXT NOT NULL,
  subject_hi TEXT NOT NULL DEFAULT '',
  classes TEXT NOT NULL DEFAULT '9 – 10',
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS school_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  address_en TEXT NOT NULL,
  address_hi TEXT NOT NULL,
  udise_code TEXT NOT NULL,
  upmsp_code TEXT NOT NULL,
  established_date TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  hero_kicker_hi TEXT NOT NULL DEFAULT 'UPMSP संबद्ध • कक्षा 9 एवं 10 • कोड: 061827',
  hero_kicker_en TEXT NOT NULL DEFAULT 'UPMSP Affiliated • Classes 9th & 10th • Code: 061827',
  hero_title_hi TEXT NOT NULL DEFAULT 'राजकीय हाई स्कूल, रोरावर, अलीगढ़ — यूपी बोर्ड उत्कृष्टता केंद्र (कक्षा 9 व 10)',
  hero_title_en TEXT NOT NULL DEFAULT 'Government High School, Roravar, Aligarh — UP Board Excellence (Class 9th & 10th)',
  hero_lead_hi TEXT NOT NULL DEFAULT 'मुल्लापाड़ा, भुजपुरा, रोरावर (अलीगढ़) में स्थित उत्तर प्रदेश शासन द्वारा संचालित माध्यमिक विद्यालय — अनुभवी शिक्षकों, 4 कक्षा-कक्षों एवं विज्ञान प्रयोगशाला के साथ 94% बोर्ड परिणाम।',
  hero_lead_en TEXT NOT NULL DEFAULT 'A Government of Uttar Pradesh secondary institution at Mullapada, Bhujpura, Roravar, Aligarh—delivering disciplined UP Board Class 9th & 10th education with dedicated faculty, 4 classrooms, a Science Lab, and a 94% 2026 Board pass rate.',
  office_hours_hi TEXT NOT NULL DEFAULT 'सोमवार से शनिवार: प्रातः 08:30 बजे से दोपहर 01:30 बजे तक (सार्वजनिक अवकाश को छोड़कर)',
  office_hours_en TEXT NOT NULL DEFAULT 'Monday to Saturday: 08:30 AM to 01:30 PM (excluding public holidays)',
  total_students INTEGER NOT NULL DEFAULT 98,
  class9_students INTEGER NOT NULL DEFAULT 52,
  class10_students INTEGER NOT NULL DEFAULT 46,
  board_pass_rate TEXT NOT NULL DEFAULT '94%',
  teaching_staff_count INTEGER NOT NULL DEFAULT 3,
  classrooms_count INTEGER NOT NULL DEFAULT 4,
  science_labs_count INTEGER NOT NULL DEFAULT 1,
  computer_lab_status TEXT NOT NULL DEFAULT 'Currently Unavailable (Planned)',
  library_status TEXT NOT NULL DEFAULT 'Currently Unavailable (Planned)',
  playground_status TEXT NOT NULL DEFAULT 'Currently Unavailable',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS yearly_admissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_year TEXT NOT NULL UNIQUE,
  class9_admissions INTEGER NOT NULL CHECK (class9_admissions >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_yearly_admissions_session ON yearly_admissions (session_year DESC);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created ON inquiries (status, created_at DESC);
