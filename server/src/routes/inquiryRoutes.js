const express = require('express');
const inquiryController = require('../controllers/inquiryController');
const { requireAuth } = require('../middleware/auth');
const { validateInquiryCreate, validateInquiryPatch } = require('../middleware/validate');

const router = express.Router();

router.post('/', validateInquiryCreate, inquiryController.createInquiry);
router.get('/', requireAuth, inquiryController.listInquiries);
router.patch('/:id', requireAuth, validateInquiryPatch, inquiryController.updateInquiryStatus);
router.delete('/:id', requireAuth, inquiryController.deleteInquiry);

module.exports = router;
