import express from 'express';
import {
  compressImage,
  resizeImage,
  convertImage,
  removeBackground
} from '../controllers/imageController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All image tools: optional auth, can be used by guests
router.post('/compress', optionalAuth, uploadSingle, compressImage);
router.post('/resize', optionalAuth, uploadSingle, resizeImage);
router.post('/convert', optionalAuth, uploadSingle, convertImage);
router.post('/remove-bg', optionalAuth, uploadSingle, removeBackground);

export default router;
