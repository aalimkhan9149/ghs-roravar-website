const admissionsRepository = require('../repositories/admissionsRepository');

async function listAdmissionsStats(_req, res, next) {
  try {
    const data = await admissionsRepository.findAll();
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function createAdmissionsStat(req, res, next) {
  try {
    const created = await admissionsRepository.create({
      sessionYear: req.body.sessionYear || req.body.session_year,
      class9Admissions: req.body.class9Admissions ?? req.body.class9_admissions,
      notes: req.body.notes || ''
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateAdmissionsStat(req, res, next) {
  try {
    const updated = await admissionsRepository.update(req.params.id, {
      sessionYear: req.body.sessionYear !== undefined ? req.body.sessionYear : req.body.session_year,
      class9Admissions: req.body.class9Admissions !== undefined ? req.body.class9Admissions : req.body.class9_admissions,
      notes: req.body.notes
    });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Yearly admission record not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteAdmissionsStat(req, res, next) {
  try {
    const deleted = await admissionsRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Yearly admission record not found.' });
    }
    return res.json({ success: true, message: 'Yearly admission record deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAdmissionsStats,
  createAdmissionsStat,
  updateAdmissionsStat,
  deleteAdmissionsStat
};
