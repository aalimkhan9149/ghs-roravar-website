const staffRepository = require('../repositories/staffRepository');

async function listStaff(_req, res, next) {
  try {
    const data = await staffRepository.findAll();
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function createStaff(req, res, next) {
  try {
    const created = await staffRepository.create(req.body);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateStaff(req, res, next) {
  try {
    const updated = await staffRepository.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Staff member not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function reorderStaff(req, res, next) {
  try {
    const data = await staffRepository.reorder(req.body.orderedIds);
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function deleteStaff(req, res, next) {
  try {
    const deleted = await staffRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Staff member not found.' });
    }
    return res.json({ success: true, message: 'Staff member deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listStaff,
  createStaff,
  updateStaff,
  reorderStaff,
  deleteStaff
};
