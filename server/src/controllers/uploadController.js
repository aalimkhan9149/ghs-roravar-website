async function uploadFile(req, res) {
  return res.status(201).json({
    success: true,
    data: req.uploadedFile
  });
}

module.exports = {
  uploadFile
};
