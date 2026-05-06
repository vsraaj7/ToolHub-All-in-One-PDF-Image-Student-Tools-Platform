import multer from 'multer';

const FILE_TYPE_MAP = {
  pdf: ['application/pdf'],
  image: ['image/jpeg', 'image/png', 'image/webp']
};

const fileFilter = (req, file, cb) => {
  // Allow uploads (validation handled in controller for reliability)
  // since req.user may not be available at this point
  const path = req.originalUrl || req.url || '';

  let allowedTypes = [];
  if (path.includes('/pdf')) {
    allowedTypes = FILE_TYPE_MAP.pdf;
  } else if (path.includes('/image')) {
    allowedTypes = FILE_TYPE_MAP.image;
  } else if (path.includes('/jpg-to-pdf') || path.includes('/merge') || path.includes('/compress')) {
    // Could be pdf or image depending on the specific tool
    allowedTypes = [...FILE_TYPE_MAP.pdf, ...FILE_TYPE_MAP.image];
  } else {
    // Fallback: allow anything (controller validates)
    cb(null, true);
    return;
  }

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`), false);
  }

  cb(null, true);
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB default
  },
  fileFilter
});

export const uploadSingle = upload.single('file');
export const uploadArray = upload.array('files', 20); // max 20 files for merge
