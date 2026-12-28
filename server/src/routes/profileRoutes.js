const express = require('express');
const profileController = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validate');

const router = express.Router();

router.get('/', profileController.getProfile);
router.put('/', requireAuth, validateProfileUpdate, profileController.updateProfile);

module.exports = router;
