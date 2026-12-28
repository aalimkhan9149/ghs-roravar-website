const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');

function signUserToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await userRepository.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password.'
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password.'
      });
    }

    const token = signUserToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return res.json({
    success: true,
    user: {
      id: req.user.sub,
      username: req.user.username,
      name: req.user.name,
      role: req.user.role
    }
  });
}

async function updateCredentials(req, res, next) {
  try {
    const { currentPassword, newUsername, newPassword } = req.body;
    const user = await userRepository.findById(req.user.sub);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Admin account not found.' });
    }

    const passwordMatches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect.'
      });
    }

    const trimmedUsername = typeof newUsername === 'string' ? newUsername.trim() : '';
    if (trimmedUsername && trimmedUsername.toLowerCase() !== user.username.toLowerCase()) {
      const taken = await userRepository.isUsernameTaken(trimmedUsername, user.id);
      if (taken) {
        return res.status(409).json({
          success: false,
          error: 'That username is already in use.'
        });
      }
    }

    const nextHash = newPassword ? await bcrypt.hash(newPassword, 12) : undefined;
    const updated = await userRepository.updateCredentials(user.id, {
      username: trimmedUsername || undefined,
      passwordHash: nextHash
    });

    const token = signUserToken(updated);

    return res.json({
      success: true,
      message: 'Admin credentials updated successfully.',
      token,
      user: {
        id: updated.id,
        username: updated.username,
        name: updated.name,
        role: updated.role
      }
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  me,
  updateCredentials
};
