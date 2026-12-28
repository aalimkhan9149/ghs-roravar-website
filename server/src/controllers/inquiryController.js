const inquiryRepository = require('../repositories/inquiryRepository');

async function createInquiry(req, res, next) {
  try {
    const created = await inquiryRepository.create({
      name: req.body.name,
      phone: req.body.phone,
      topic: req.body.topic,
      message: req.body.message
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function listInquiries(req, res, next) {
  try {
    const status = req.query.status || 'all';
    const data = await inquiryRepository.findAll({ status });
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function updateInquiryStatus(req, res, next) {
  try {
    const updated = await inquiryRepository.updateStatus(req.params.id, {
      status: req.body.status,
      adminNote: req.body.adminNote
    });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteInquiry(req, res, next) {
  try {
    const deleted = await inquiryRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    return res.json({ success: true, message: 'Inquiry deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  deleteInquiry
};
