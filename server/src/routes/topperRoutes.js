const express = require('express');
const topperController = require('../controllers/topperController');
const { requireAuth } = require('../middleware/auth');
const { validateTopperCreate } = require('../middleware/validate');

const router = express.Router();

router.get('/', topperController.listToppers);
router.post('/', requireAuth, validateTopperCreate, topperController.createTopper);
router.put('/:id', requireAuth, topperController.updateTopper);
router.delete('/:id', requireAuth, topperController.deleteTopper);

module.exports = router;
