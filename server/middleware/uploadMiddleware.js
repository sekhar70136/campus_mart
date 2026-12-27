import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Define disk storage configurations
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Generate clean, unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const fileExt = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${fileExt}`);
  },
});

// File filter validator for image formats
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /^\.(jpe?g|png)$/;
  const allowedMimetypes = /image\/jpeg|image\/png|image\/jpg/;

  const extName = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mimeType = allowedMimetypes.test(file.mimetype);

  if (extName && mimeType) {
    return cb(null, true);
  } else {
    return cb(new Error('Invalid file type! Only JPG, JPEG, and PNG images are allowed.'));
  }
};

// Multer instance setup
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per image
  },
});

// Wrapper to handle Multer validation errors gracefully
export const uploadProductImages = (req, res, next) => {
  const uploadArray = upload.array('images', 5); // Max 5 images

  uploadArray(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      let message = err.message;
      if (err.code === 'LIMIT_FILE_SIZE') {
        message = 'Image upload limit exceeded. Maximum file size is 5MB per image.';
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        message = 'Maximum upload count exceeded. You can upload up to 5 images.';
      }
      return res.status(400).json({
        success: false,
        message,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
};
