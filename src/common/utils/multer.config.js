import multer from "multer";
import path from "path";
import fs from "fs";
import {
  UPLOAD_DIR,
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE,
} from "../../../config/config.service.js";
const profilePicturesDir = `${UPLOAD_DIR}/profile-pictures`;

if (!fs.existsSync(profilePicturesDir)) {
  fs.mkdirSync(profilePicturesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log(
      "DEBUG: Multer destination called. File:",
      file.originalname,
      "Field:",
      file.fieldname,
    );
    cb(null, profilePicturesDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    console.log("DEBUG: Generating filename:", `${name}-${uniqueSuffix}${ext}`);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type. Only images allowed: ${ALLOWED_IMAGE_TYPES.join(", ")}`,
      ),
      false,
    );
  }
};

export const uploadProfilePicture = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
}).single("profilePicture");

export const uploadMultipleImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
}).array("images", 5);

export const uploadErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        statusCode: 400,
        message: `File size exceeds limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
      });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        statusCode: 400,
        message: "Too many files uploaded",
      });
    }
  }

  if (err && err.message) {
    return res.status(400).json({
      statusCode: 400,
      message: err.message,
    });
  }

  next(err);
};
