const express = require('express');
const noticeController = require('../controllers/noticeController');
const { requireAuth } = require('../middleware/auth');
const { handleOptionalNoticePdf } = require('../middleware/upload');
const { validateNoticeCreate, validateNoticeUpdate } = require('../middleware/validate');

const router = express.Router();

router.get('/', noticeController.listNotices);
router.post('/', requireAuth, handleOptionalNoticePdf, validateNoticeCreate, noticeController.createNotice);
router.put('/:id', requireAuth, handleOptionalNoticePdf, validateNoticeUpdate, noticeController.updateNotice);
router.delete('/:id', requireAuth, noticeController.deleteNotice);

module.exports = router;
