const profileRepository = require('../repositories/profileRepository');

async function getProfile(_req, res, next) {
  try {
    const data = await profileRepository.getProfile();
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const data = await profileRepository.updateProfile(req.body);
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
