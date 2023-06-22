// File upload settings
import multer from 'multer';
import * as path from 'path';

const FILE_SIZE = 2 * 1024 * 1024; // for 2MB
const ALLOWED_FORMATS = ['image/jpeg', 'image/png', 'image/jpg'];

const storage = multer.memoryStorage();

export const imageUpload = multer({
  storage: storage,
  fileFilter: function (req, file, cb: any) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_FORMATS.indexOf(file.mimetype) === -1) {
      return cb(new Error('Invalid file type.'), false);
    }
    cb(null, true);
  },
  limits: {
    fileSize: FILE_SIZE,
  },
}).single('file'); // 'file' is the form input field name
