/**
 * Input Validation Helpers & Express Middleware
 */

const VALID_NOTICE_CLASSES = new Set(['9th', '10th', 'All', '9', '10', 'all']);
const VALID_NOTICE_CATEGORIES = new Set(['exam', 'scholarship', 'admission', 'general']);
const VALID_PAPER_CLASSES = new Set(['9th', '10th', '9', '10']);
const VALID_PAPER_TYPES = new Set(['paper', 'syllabus']);

function isNonEmptyString(val, minLen = 1, maxLen = 500) {
  return typeof val === 'string' && val.trim().length >= minLen && val.trim().length <= maxLen;
}

function isValidIsoDate(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function validateLogin(req, res, next) {
  const { username, password } = req.body || {};
  if (!isNonEmptyString(username, 2, 60) || !isNonEmptyString(password, 4, 128)) {
    return res.status(400).json({
      success: false,
      error: 'Valid username and password are required.'
    });
  }
  return next();
}

function validateNoticeCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];

  const dateVal = body.date !== undefined ? body.date : body.notice_date;
  const targetClassVal = body.targetClass !== undefined ? body.targetClass : body.target_class;
  const titleHiVal = body.titleHi !== undefined ? body.titleHi : body.title_hi;
  const titleEnVal = body.titleEn !== undefined ? body.titleEn : body.title_en;

  if (!isValidIsoDate(dateVal)) {
    errors.push('date must be in YYYY-MM-DD format');
  }
  if (body.category !== undefined && !VALID_NOTICE_CATEGORIES.has(body.category)) {
    errors.push('category must be one of: exam, scholarship, admission, general');
  }
  if (targetClassVal !== undefined && !VALID_NOTICE_CLASSES.has(String(targetClassVal))) {
    errors.push('targetClass must be 9th, 10th, or All');
  }
  if (!isNonEmptyString(titleHiVal, 3, 400)) {
    errors.push('titleHi is required (3-400 characters)');
  }
  if (!isNonEmptyString(titleEnVal, 3, 400)) {
    errors.push('titleEn is required (3-400 characters)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateNoticeUpdate(req, res, next) {
  const body = req.body || {};
  const errors = [];

  const dateVal = body.date !== undefined ? body.date : body.notice_date;
  const targetClassVal = body.targetClass !== undefined ? body.targetClass : body.target_class;
  const titleHiVal = body.titleHi !== undefined ? body.titleHi : body.title_hi;
  const titleEnVal = body.titleEn !== undefined ? body.titleEn : body.title_en;

  if (dateVal !== undefined && !isValidIsoDate(dateVal)) {
    errors.push('date must be in YYYY-MM-DD format');
  }
  if (body.category !== undefined && !VALID_NOTICE_CATEGORIES.has(body.category)) {
    errors.push('category must be one of: exam, scholarship, admission, general');
  }
  if (targetClassVal !== undefined && !VALID_NOTICE_CLASSES.has(String(targetClassVal))) {
    errors.push('targetClass must be 9th, 10th, or All');
  }
  if (titleHiVal !== undefined && !isNonEmptyString(titleHiVal, 3, 400)) {
    errors.push('titleHi must be 3-400 characters');
  }
  if (titleEnVal !== undefined && !isNonEmptyString(titleEnVal, 3, 400)) {
    errors.push('titleEn must be 3-400 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateTopperCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];

  const rankNum = Number(body.rank !== undefined ? body.rank : (body.rankPosition !== undefined ? body.rankPosition : body.rank_position));
  const yearVal = String(body.year || body.examYear || body.exam_year || '');
  const nameVal = body.studentName || body.student_name || body.nameEn || body.nameHi;
  const pctVal = body.percentage || body.marksPercent || body.marks_percent;

  if (!Number.isInteger(rankNum) || rankNum < 1 || rankNum > 100) {
    errors.push('rank must be an integer between 1 and 100');
  }
  if (!isNonEmptyString(yearVal, 4, 10)) {
    errors.push('year is required');
  }
  if (!isNonEmptyString(nameVal, 2, 120)) {
    errors.push('student name is required');
  }
  if (!isNonEmptyString(pctVal, 2, 20)) {
    errors.push('percentage is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validatePaperCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];

  const classVal = body.classLevel || body.targetClass || body.target_class || '';
  const subjectHiVal = body.subjectHi || body.subject_hi;
  const subjectEnVal = body.subjectEn || body.subject_en;
  const pdfUrlVal = body.pdfUrl || body.pdf_url;

  if (!VALID_PAPER_CLASSES.has(String(classVal))) {
    errors.push('classLevel must be 9th or 10th');
  }
  if (body.type !== undefined && !VALID_PAPER_TYPES.has(body.type)) {
    errors.push('type must be paper or syllabus');
  }
  if (!isNonEmptyString(subjectHiVal, 2, 180)) {
    errors.push('subjectHi is required');
  }
  if (!isNonEmptyString(subjectEnVal, 2, 180)) {
    errors.push('subjectEn is required');
  }
  if (!isNonEmptyString(pdfUrlVal, 1, 500)) {
    errors.push('pdfUrl is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateCredentialsUpdate(req, res, next) {
  const { currentPassword, newUsername, newPassword } = req.body || {};
  const errors = [];

  if (!isNonEmptyString(currentPassword, 4, 128)) {
    errors.push('currentPassword is required');
  }
  const hasNewUsername = typeof newUsername === 'string' && newUsername.trim().length > 0;
  const hasNewPassword = typeof newPassword === 'string' && newPassword.length > 0;

  if (!hasNewUsername && !hasNewPassword) {
    errors.push('Provide newUsername and/or newPassword to update');
  }
  if (hasNewUsername && !/^[a-zA-Z0-9_.-]{3,60}$/.test(newUsername.trim())) {
    errors.push('newUsername must be 3-60 characters (letters, numbers, _, ., -)');
  }
  if (hasNewPassword && (newPassword.length < 8 || newPassword.length > 128)) {
    errors.push('newPassword must be 8-128 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateStaffCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];
  if (!isNonEmptyString(body.nameEn || body.name, 2, 120)) errors.push('nameEn is required');
  if (!isNonEmptyString(body.roleEn || body.designation, 2, 120)) errors.push('roleEn is required');
  if (!isNonEmptyString(body.qual || body.qualification, 2, 120)) errors.push('qual is required');
  if (!isNonEmptyString(body.subjectEn || body.subjects, 2, 120)) errors.push('subjectEn is required');
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateStaffReorder(req, res, next) {
  const ids = req.body && req.body.orderedIds;
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => !Number.isInteger(Number(id)))) {
    return res.status(400).json({ success: false, error: 'orderedIds must be a non-empty array of numeric IDs' });
  }
  return next();
}

function validateProfileUpdate(req, res, next) {
  const body = req.body || {};
  const errors = [];
  if (body.udiseCode !== undefined && !isNonEmptyString(String(body.udiseCode), 6, 30)) {
    errors.push('udiseCode is invalid');
  }
  if (body.upmspCode !== undefined && !isNonEmptyString(String(body.upmspCode), 3, 30)) {
    errors.push('upmspCode is invalid');
  }
  if (body.email !== undefined && !isNonEmptyString(body.email, 5, 120)) {
    errors.push('email is invalid');
  }
  if (body.phone !== undefined && !isNonEmptyString(body.phone, 7, 30)) {
    errors.push('phone is invalid');
  }
  ['totalStudents', 'class9Students', 'class10Students', 'teachingStaffCount', 'classroomsCount', 'scienceLabsCount'].forEach((field) => {
    if (body[field] !== undefined && (!Number.isFinite(Number(body[field])) || Number(body[field]) < 0)) {
      errors.push(`${field} must be a non-negative number`);
    }
  });
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateInquiryCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const phone = String(body.phone || '').trim();
  if (!isNonEmptyString(body.name, 2, 100)) {
    errors.push('name must be between 2 and 100 characters');
  }
  if (!/^[0-9]{10}$/.test(phone)) {
    errors.push('phone must be a valid 10-digit mobile number');
  }
  if (!isNonEmptyString(body.topic, 2, 60)) {
    errors.push('topic is required');
  }
  if (!isNonEmptyString(body.message, 5, 1500)) {
    errors.push('message must be between 5 and 1500 characters');
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateInquiryPatch(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const allowedStatuses = ['new', 'in_progress', 'resolved'];

  if (body.status === undefined && body.adminNote === undefined) {
    errors.push('status or adminNote is required');
  }
  if (body.status !== undefined && !allowedStatuses.includes(String(body.status).trim().toLowerCase())) {
    errors.push('status must be new, in_progress, or resolved');
  }
  if (body.adminNote !== undefined && (typeof body.adminNote !== 'string' || body.adminNote.length > 500)) {
    errors.push('adminNote must be a string under 500 characters');
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateAdmissionsStatCreate(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const sessionYear = String(body.sessionYear || body.session_year || '').trim();
  const count = body.class9Admissions ?? body.class9_admissions;
  const notes = body.notes;

  if (!/^[0-9]{4}-[0-9]{2,4}$/.test(sessionYear)) {
    errors.push('sessionYear must be in format YYYY-YY (e.g., 2026-27)');
  }
  if (count === undefined || count === '' || !Number.isInteger(Number(count)) || Number(count) < 0) {
    errors.push('class9Admissions must be a non-negative integer');
  }
  if (notes !== undefined && (typeof notes !== 'string' || notes.length > 300)) {
    errors.push('notes must be a string under 300 characters');
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

function validateAdmissionsStatUpdate(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const hasSession = body.sessionYear !== undefined || body.session_year !== undefined;
  const hasCount = body.class9Admissions !== undefined || body.class9_admissions !== undefined;
  const hasNotes = body.notes !== undefined;

  if (!hasSession && !hasCount && !hasNotes) {
    errors.push('At least one field (sessionYear, class9Admissions, or notes) is required');
  }
  if (hasSession) {
    const sessionYear = String(body.sessionYear !== undefined ? body.sessionYear : body.session_year).trim();
    if (!/^[0-9]{4}-[0-9]{2,4}$/.test(sessionYear)) {
      errors.push('sessionYear must be in format YYYY-YY (e.g., 2026-27)');
    }
  }
  if (hasCount) {
    const count = body.class9Admissions !== undefined ? body.class9Admissions : body.class9_admissions;
    if (count === '' || !Number.isInteger(Number(count)) || Number(count) < 0) {
      errors.push('class9Admissions must be a non-negative integer');
    }
  }
  if (hasNotes && (typeof body.notes !== 'string' || body.notes.length > 300)) {
    errors.push('notes must be a string under 300 characters');
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join('; ') });
  }
  return next();
}

module.exports = {
  validateLogin,
  validateCredentialsUpdate,
  validateNoticeCreate,
  validateNoticeUpdate,
  validateTopperCreate,
  validatePaperCreate,
  validateStaffCreate,
  validateStaffReorder,
  validateProfileUpdate,
  validateInquiryCreate,
  validateInquiryPatch,
  validateAdmissionsStatCreate,
  validateAdmissionsStatUpdate
};
