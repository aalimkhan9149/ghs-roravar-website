const express = require('express');
const staffController = require('../controllers/staffController');
const { requireAuth } = require('../middleware/auth');
const { validateStaffCreate, validateStaffReorder } = require('../middleware/validate');

const router = express.Router();

router.get('/', staffController.listStaff);
router.put('/reorder', requireAuth, validateStaffReorder, staffController.reorderStaff);
router.post('/', requireAuth, validateStaffCreate, staffController.createStaff);
router.put('/:id', requireAuth, staffController.updateStaff);
router.delete('/:id', requireAuth, staffController.deleteStaff);

module.exports = router;
