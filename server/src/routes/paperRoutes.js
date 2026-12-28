const express = require('express');
const paperController = require('../controllers/paperController');
const { requireAuth } = require('../middleware/auth');
const { validatePaperCreate } = require('../middleware/validate');

const router = express.Router();

router.get('/', paperController.listPapers);
router.post('/', requireAuth, validatePaperCreate, paperController.createPaper);
router.put('/:id', requireAuth, paperController.updatePaper);
router.delete('/:id', requireAuth, paperController.deletePaper);

module.exports = router;
