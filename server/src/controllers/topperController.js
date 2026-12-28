const topperRepository = require('../repositories/topperRepository');

async function listToppers(req, res, next) {
  try {
    const data = await topperRepository.findAll({ year: req.query.year });
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function createTopper(req, res, next) {
  try {
    const created = await topperRepository.create(req.body);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateTopper(req, res, next) {
  try {
    const updated = await topperRepository.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Topper record not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteTopper(req, res, next) {
  try {
    const deleted = await topperRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Topper record not found.' });
    }
    return res.json({ success: true, message: 'Topper record deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listToppers,
  createTopper,
  updateTopper,
  deleteTopper
};
