import express from 'express';
import {
  mergePdf,
  splitPdf,
  compressPdf,
  jpgToPdf,
  pdfToJpg
} from '../controllers/pdfController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { uploadArray, uploadSingle } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All PDF tools: optional auth, can be used by guests
router.post('/merge', optionalAuth, uploadArray, mergePdf);
router.post('/split', optionalAuth, uploadSingle, splitPdf);
router.post('/compress', optionalAuth, uploadSingle, compressPdf);
router.post('/jpg-to-pdf', optionalAuth, uploadArray, jpgToPdf);
router.post('/pdf-to-jpg', optionalAuth, uploadSingle, pdfToJpg);

export default router;
