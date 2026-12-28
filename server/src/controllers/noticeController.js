const jwt = require('jsonwebtoken');
const env = require('../config/env');
const noticeRepository = require('../repositories/noticeRepository');

async function listNotices(req, res, next) {
  try {
    const targetClass = req.query.class || 'All';
    const search = req.query.search || '';
    let includeUnpublished = false;

    if (req.query.all === '1' || req.query.includeUnpublished === '1') {
      const authHeader = req.headers.authorization || '';
      if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'Authentication required to view unpublished notices.' });
      }
      try {
        jwt.verify(authHeader.slice(7).trim(), env.jwtSecret);
        includeUnpublished = true;
      } catch (_err) {
        return res.status(401).json({ success: false, error: 'Invalid or expired authentication token.' });
      }
    }

    const data = await noticeRepository.findAll({ targetClass, search, includeUnpublished });
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function createNotice(req, res, next) {
  try {
    const created = await noticeRepository.create(req.body);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateNotice(req, res, next) {
  try {
    const updated = await noticeRepository.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Notice not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteNotice(req, res, next) {
  try {
    const deleted = await noticeRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Notice not found.' });
    }
    return res.json({ success: true, message: 'Notice deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listNotices,
  createNotice,
  updateNotice,
  deleteNotice
};
