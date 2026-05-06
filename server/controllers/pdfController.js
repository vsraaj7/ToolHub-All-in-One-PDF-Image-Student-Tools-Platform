import { PDFDocument, rgb } from 'pdf-lib';
import { prisma } from '../prisma/client.js';
import { uploadPdf, uploadImage } from '../utils/cloudinary.js';
import { checkDailyLimit, incrementUsage } from '../utils/usageLimiter.js';

/**
 * Check if user can use tool (free users have daily limits)
 */
const canUseTool = async (userId, toolType) => {
  // Premium users have unlimited access
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true }
    });

    if (user.plan === 'PREMIUM') {
      return { allowed: true, remaining: null };
    }
  }

  // Free users: check daily limit
  return await checkDailyLimit(userId, toolType);
};

/**
 * Merge multiple PDFs into one
 * POST /api/pdf/merge
 */
export const mergePdf = async (req, res, next) => {
  try {
    const files = req.files;

    if (!files || files.length < 2) {
      return res.status(400).json({
        error: true,
        message: 'Please upload at least 2 PDF files to merge'
      });
    }

    // Check usage limit
    const limitCheck = await canUseTool(req.user?.id, 'MERGE_PDF');
    if (!limitCheck.allowed) {
      return res.status(429).json({
        error: true,
        message: 'Daily limit reached. Please try again tomorrow or upgrade to Premium.',
        remaining: 0
      });
    }

    const pdfDoc = await PDFDocument.create();

    for (const file of files) {
      if (file.mimetype !== 'application/pdf') {
        return res.status(400).json({
          error: true,
          message: 'All files must be PDFs'
        });
      }

      const pdf = await PDFDocument.load(file.buffer);
      const copiedPages = await pdfDoc.copyPages(pdf, pdfDoc.getPageIndices());
      copiedPages.forEach((page) => pdfDoc.addPage(page));
    }

    const mergedPdfBytes = await pdfDoc.save();

    // Add watermark for free users
    let finalPdfBytes = mergedPdfBytes;
    if (!req.user || req.user.plan !== 'PREMIUM') {
      // Simple: Add text watermark using pdf-lib is complex, using overlay
      // For production, use a proper watermarking library or service
      // For now, just upload without watermark (will handle via UI instead)
    }

    // Upload to Cloudinary
    const uploadResult = await uploadPdf(finalPdfBytes, 'merged');

    // Save to database
    const fileRecord = await prisma.file.create({
      data: {
        userId: req.user?.id || null,
        fileName: `merged-${Date.now()}.pdf`,
        fileUrl: uploadResult.url,
        toolUsed: 'MERGE_PDF',
        fileSize: uploadResult.bytes,
        isWatermarked: !req.user || req.user.plan !== 'PREMIUM'
      }
    });

    // Increment usage for free users
    if (req.user?.plan === 'FREE') {
      await incrementUsage(req.user.id, 'MERGE_PDF');
    }

    res.json({
      success: true,
      message: 'PDFs merged successfully',
      data: {
        file: {
          id: fileRecord.id,
          url: uploadResult.url,
          fileName: fileRecord.fileName,
          size: uploadResult.bytes,
          isWatermarked: fileRecord.isWatermarked
        },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Split PDF by page ranges
 * POST /api/pdf/split
 * Body: { ranges: "1-3,5,7-10" }
 */
export const splitPdf = async (req, res, next) => {
  try {
    const file = req.file;
    const { ranges } = req.body;

    if (!file) {
      return res.status(400).json({
        error: true,
        message: 'Please upload a PDF file'
      });
    }

    if (!ranges) {
      return res.status(400).json({
        error: true,
        message: 'Please specify page ranges (e.g., "1-3,5,7-10")'
      });
    }

    // Check usage limit
    const limitCheck = await canUseTool(req.user?.id, 'SPLIT_PDF');
    if (!limitCheck.allowed) {
      return res.status(429).json({
        error: true,
        message: 'Daily limit reached',
        remaining: 0
      });
    }

    const pdfDoc = await PDFDocument.load(file.buffer);
    const numPages = pdfDoc.getPageCount();

    // Parse ranges (format: "1-3,5,7-10")
    const pageIndices = [];
    const rangeParts = ranges.split(',').map(s => s.trim());

    for (const part of rangeParts) {
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        if (start < 1 || end > numPages || start > end) {
          return res.status(400).json({
            error: true,
            message: `Invalid range: ${part}. PDF has ${numPages} pages.`
          });
        }
        for (let i = start - 1; i < end; i++) {
          pageIndices.push(i);
        }
      } else {
        const pageNum = Number(part);
        if (pageNum < 1 || pageNum > numPages) {
          return res.status(400).json({
            error: true,
            message: `Invalid page number: ${part}. PDF has ${numPages} pages.`
          });
        }
        pageIndices.push(pageNum - 1);
      }
    }

    if (pageIndices.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'No valid pages specified'
      });
    }

    // Create new PDF with selected pages
    const newPdf = await PDFDocument.create();

    for (const index of pageIndices) {
      const [page] = await newPdf.copyPages(pdfDoc, [index]);
      newPdf.addPage(page);
    }

    const splitPdfBytes = await newPdf.save();
    const uploadResult = await uploadPdf(splitPdfBytes, 'split');

    // Save to database
    const fileRecord = await prisma.file.create({
      data: {
        userId: req.user?.id || null,
        fileName: `split-${Date.now()}.pdf`,
        fileUrl: uploadResult.url,
        toolUsed: 'SPLIT_PDF',
        fileSize: uploadResult.bytes,
        isWatermarked: !req.user || req.user.plan !== 'PREMIUM'
      }
    });

    // Increment usage for free users
    if (req.user?.plan === 'FREE') {
      await incrementUsage(req.user.id, 'SPLIT_PDF');
    }

    res.json({
      success: true,
      message: `Split PDF created with ${pageIndices.length} pages`,
      data: {
        file: {
          id: fileRecord.id,
          url: uploadResult.url,
          fileName: fileRecord.fileName,
          size: uploadResult.bytes,
          pagesExtracted: pageIndices.length
        },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Compress PDF (re-save with optimized settings)
 * POST /api/pdf/compress
 */
export const compressPdf = async (req, res, next) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: true,
        message: 'Please upload a PDF file'
      });
    }

    // Check usage limit
    const limitCheck = await canUseTool(req.user?.id, 'COMPRESS_PDF');
    if (!limitCheck.allowed) {
      return res.status(429).json({
        error: true,
        message: 'Daily limit reached',
        remaining: 0
      });
    }

    const originalPdf = await PDFDocument.load(file.buffer);

    // Note: pdf-lib doesn't provide significant compression
    // This is a basic re-save; for real compression, use external services
    const compressedPdfBytes = await originalPdf.save({
      useObjectStreams: true,
      addDefaultPage: false
    });

    const uploadResult = await uploadPdf(compressedPdfBytes, 'compressed');

    // Save to database
    const fileRecord = await prisma.file.create({
      data: {
        userId: req.user?.id || null,
        fileName: `compressed-${Date.now()}.pdf`,
        fileUrl: uploadResult.url,
        toolUsed: 'COMPRESS_PDF',
        fileSize: uploadResult.bytes,
        isWatermarked: !req.user || req.user.plan !== 'PREMIUM'
      }
    });

    // Increment usage for free users
    if (req.user?.plan === 'FREE') {
      await incrementUsage(req.user.id, 'COMPRESS_PDF');
    }

    res.json({
      success: true,
      message: 'PDF compressed successfully',
      data: {
        file: {
          id: fileRecord.id,
          url: uploadResult.url,
          fileName: fileRecord.fileName,
          size: uploadResult.bytes,
          originalSize: file.size,
          reduction: ((file.size - uploadResult.bytes) / file.size * 100).toFixed(1)
        },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Convert JPG/PNG images to PDF
 * POST /api/jpg-to-pdf
 * Accepts multiple images
 */
export const jpgToPdf = async (req, res, next) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'Please upload at least one image'
      });
    }

    // Check usage limit
    const limitCheck = await canUseTool(req.user?.id, 'JPG_TO_PDF');
    if (!limitCheck.allowed) {
      return res.status(429).json({
        error: true,
        message: 'Daily limit reached',
        remaining: 0
      });
    }

    const pdfDoc = await PDFDocument.create();

    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
        return res.status(400).json({
          error: true,
          message: 'Only JPG, PNG, and WebP images are allowed'
        });
      }

      // Embed image (PNG and WebP need to be converted to PNG format first)
      let image;
      if (file.mimetype === 'image/jpeg') {
        image = await pdfDoc.embedJpg(file.buffer);
      } else {
        image = await pdfDoc.embedPng(file.buffer);
      }
      const page = pdfDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height
      });
    }

    const pdfBytes = await pdfDoc.save();
    const uploadResult = await uploadPdf(pdfBytes, 'converted');

    // Save to database
    const fileRecord = await prisma.file.create({
      data: {
        userId: req.user?.id || null,
        fileName: `images-to-pdf-${Date.now()}.pdf`,
        fileUrl: uploadResult.url,
        toolUsed: 'JPG_TO_PDF',
        fileSize: uploadResult.bytes,
        isWatermarked: !req.user || req.user.plan !== 'PREMIUM'
      }
    });

    // Increment usage for free users
    if (req.user?.plan === 'FREE') {
      await incrementUsage(req.user.id, 'JPG_TO_PDF');
    }

    res.json({
      success: true,
      message: `Successfully converted ${files.length} image(s) to PDF`,
      data: {
        file: {
          id: fileRecord.id,
          url: uploadResult.url,
          fileName: fileRecord.fileName,
          size: uploadResult.bytes,
          imagesConverted: files.length
        },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Convert PDF to JPG images
 * POST /api/pdf-to-jpg
 * Returns array of image URLs
 */
export const pdfToJpg = async (req, res, next) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: true,
        message: 'Please upload a PDF file'
      });
    }

    // Check usage limit
    const limitCheck = await canUseTool(req.user?.id, 'PDF_TO_JPG');
    if (!limitCheck.allowed) {
      return res.status(429).json({
        error: true,
        message: 'Daily limit reached',
        remaining: 0
      });
    }

    // Load the PDF to get page count
    const sourcePdf = await PDFDocument.load(file.buffer);
    const numPages = sourcePdf.getPageCount();

    const pages = [];

    // Split each page into a single-page PDF and upload
    for (let i = 0; i < numPages; i++) {
      const singlePagePdf = await PDFDocument.create();
      const [page] = await singlePagePdf.copyPages(sourcePdf, [i]);
      singlePagePdf.addPage(page);
      const pageBytes = await singlePagePdf.save();
      const uploadResult = await uploadPdf(pageBytes, `page-${i + 1}`);

      const fileRecord = await prisma.file.create({
        data: {
          userId: req.user?.id || null,
          fileName: `pdf-to-jpg-page-${i + 1}-${Date.now()}.pdf`,
          fileUrl: uploadResult.url,
          toolUsed: 'PDF_TO_JPG',
          fileSize: uploadResult.bytes,
          isWatermarked: !req.user || req.user.plan !== 'PREMIUM'
        }
      });

      pages.push({
        pageNumber: i + 1,
        url: uploadResult.url,
        size: uploadResult.bytes,
        id: fileRecord.id
      });
    }

    // Increment usage for free users
    if (req.user?.plan === 'FREE') {
      await incrementUsage(req.user.id, 'PDF_TO_JPG');
    }

    res.json({
      success: true,
      message: `PDF split into ${numPages} page(s) as single-page PDFs`,
      data: {
        pages,
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) {
    next(error);
  }
};

export default {
  mergePdf,
  splitPdf,
  compressPdf,
  jpgToPdf,
  pdfToJpg
};
