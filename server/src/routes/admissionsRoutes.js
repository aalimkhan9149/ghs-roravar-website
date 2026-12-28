const express = require('express');
const admissionsController = require('../controllers/admissionsController');
const { requireAuth } = require('../middleware/auth');
const { validateAdmissionsStatCreate, validateAdmissionsStatUpdate } = require('../middleware/validate');

const router = express.Router();

router.get('/', admissionsController.listAdmissionsStats);
router.post('/', requireAuth, validateAdmissionsStatCreate, admissionsController.createAdmissionsStat);
router.put('/:id', requireAuth, validateAdmissionsStatUpdate, admissionsController.updateAdmissionsStat);
router.delete('/:id', requireAuth, admissionsController.deleteAdmissionsStat);

module.exports = router;
