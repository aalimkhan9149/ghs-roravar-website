const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { loginRateLimiter } = require('../middleware/rateLimit');
const { validateLogin, validateCredentialsUpdate } = require('../middleware/validate');

const router = express.Router();

router.post('/login', loginRateLimiter, validateLogin, authController.login);
router.get('/me', requireAuth, authController.me);
router.put('/credentials', requireAuth, validateCredentialsUpdate, authController.updateCredentials);
router.put('/username', requireAuth, validateCredentialsUpdate, authController.updateCredentials);

module.exports = router;
