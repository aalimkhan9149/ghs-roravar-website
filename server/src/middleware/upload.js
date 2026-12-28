const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const PDF_UPLOAD_DIR = path.join(UPLOAD_DIR, 'pdfs');

const ALLOWED_FILE_TYPES = {
  '.pdf': { mimes: ['application/pdf'], signature: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  '.jpg': { mimes: ['image/jpeg'], signature: [0xff, 0xd8, 0xff] },
  '.jpeg': { mimes: ['image/jpeg'], signature: [0xff, 0xd8, 0xff] },
  '.png': { mimes: ['image/png'], signature: [0x89, 0x50, 0x4e, 0x47] }
};

function hasValidMagicBytes(buffer, ext) {
  const rule = ALLOWED_FILE_TYPES[ext];
  if (!rule || !Buffer.isBuffer(buffer) || buffer.length < rule.signature.length) {
    return false;
  }
  return rule.signature.every((byte, idx) => buffer[idx] === byte);
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadSizeBytes,
    files: 1
  },
  fileFilter: function (_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const rule = ALLOWED_FILE_TYPES[ext];
    if (!rule || !rule.mimes.includes(file.mimetype)) {
      const err = new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.');
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  }
});

function handleSingleUpload(req, res, next) {
  const single = upload.single('file');
  single(req, res, function (err) {
    if (err) {
      if (err instanceof multer.MulterError) {
        const message = err.code === 'LIMIT_FILE_SIZE'
          ? 'File exceeds maximum allowed size of 5MB.'
          : err.message;
        return res.status(400).json({ success: false, error: message });
      }
      return res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Send multipart/form-data with field name "file".'
      });
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    if (!hasValidMagicBytes(req.file.buffer, ext)) {
      return res.status(400).json({
        success: false,
        error: 'File content does not match a valid PDF, JPG, or PNG file.'
      });
    }

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const storedName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const targetPath = path.join(UPLOAD_DIR, storedName);
    fs.writeFileSync(targetPath, req.file.buffer);

    req.uploadedFile = {
      originalName: path.basename(req.file.originalname),
      filename: storedName,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${storedName}`
    };

    return next();
  });
}

function parseOptionalBool(val) {
  if (val === undefined) return undefined;
  if (typeof val === 'boolean') return val;
  const s = String(val).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'on' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'off' || s === 'no' || s === '') return false;
  return undefined;
}

const noticePdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadSizeBytes,
    files: 1
  },
  fileFilter: function (_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.pdf' || file.mimetype !== 'application/pdf') {
      const err = new Error('Invalid attachment. Only PDF files (.pdf) are allowed for notices.');
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  }
});

function handleOptionalNoticePdf(req, res, next) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }

  const fields = noticePdfUpload.fields([
    { name: 'pdf', maxCount: 1 },
    { name: 'file', maxCount: 1 }
  ]);

  fields(req, res, function (err) {
    if (err) {
      if (err instanceof multer.MulterError) {
        const message = err.code === 'LIMIT_FILE_SIZE'
          ? 'PDF exceeds maximum allowed size of 5MB.'
          : err.message;
        return res.status(400).json({ success: false, error: message });
      }
      return res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }

    req.body = req.body || {};
    ['urgent', 'isPinned', 'is_pinned', 'isPublished', 'is_published', 'removePdf'].forEach((k) => {
      if (req.body[k] !== undefined) {
        req.body[k] = parseOptionalBool(req.body[k]);
      }
    });

    const uploadedArr = (req.files && (req.files.pdf || req.files.file)) || [];
    const file = uploadedArr[0];
    if (!file) {
      return next();
    }

    if (!hasValidMagicBytes(file.buffer, '.pdf')) {
      return res.status(400).json({
        success: false,
        error: 'Uploaded file content does not match a valid PDF.'
      });
    }

    fs.mkdirSync(PDF_UPLOAD_DIR, { recursive: true });
    const storedName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
    const targetPath = path.join(PDF_UPLOAD_DIR, storedName);
    fs.writeFileSync(targetPath, file.buffer);

    req.body.pdfUrl = `/uploads/pdfs/${storedName}`;
    req.uploadedPdf = {
      originalName: path.basename(file.originalname),
      filename: storedName,
      size: file.size,
      url: req.body.pdfUrl
    };

    return next();
  });
}

module.exports = {
  handleSingleUpload,
  handleOptionalNoticePdf,
  UPLOAD_DIR,
  PDF_UPLOAD_DIR
};
