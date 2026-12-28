const express = require('express');
const uploadController = require('../controllers/uploadController');
const { requireAuth } = require('../middleware/auth');
const { handleSingleUpload } = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, handleSingleUpload, uploadController.uploadFile);

module.exports = router;
