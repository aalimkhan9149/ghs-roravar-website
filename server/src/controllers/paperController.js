const paperRepository = require('../repositories/paperRepository');

async function listPapers(req, res, next) {
  try {
    const data = await paperRepository.findAll({
      classLevel: req.query.class,
      type: req.query.type
    });
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function createPaper(req, res, next) {
  try {
    const created = await paperRepository.create(req.body);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updatePaper(req, res, next) {
  try {
    const updated = await paperRepository.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Paper/syllabus record not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deletePaper(req, res, next) {
  try {
    const deleted = await paperRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Paper/syllabus record not found.' });
    }
    return res.json({ success: true, message: 'Paper/syllabus record deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listPapers,
  createPaper,
  updatePaper,
  deletePaper
};
