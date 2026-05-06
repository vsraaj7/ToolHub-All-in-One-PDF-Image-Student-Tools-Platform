import sharp from 'sharp';
import { prisma } from '../prisma/client.js';
import { uploadImage } from '../utils/cloudinary.js';
import { checkDailyLimit, incrementUsage } from '../utils/usageLimiter.js';

const canUseTool = async (userId, toolType) => {
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true }
    });
    if (user?.plan === 'PREMIUM') {
      return { allowed: true, remaining: null };
    }
  }
  return await checkDailyLimit(userId, toolType);
};

const saveFileRecord = async (userId, fileName, fileUrl, toolUsed, fileSize, isWatermarked) => {
  return prisma.file.create({
    data: {
      userId: userId || null,
      fileName,
      fileUrl,
      toolUsed,
      fileSize,
      isWatermarked
    }
  });
};

export const compressImage = async (req, res, next) => {
  try {
    const quality = parseInt(req.body.quality) || 70;

    if (!req.file) {
      return res.status(400).json({ error: true, message: 'Please upload an image' });
    }

    if (quality < 1 || quality > 100) {
      return res.status(400).json({ error: true, message: 'Quality must be between 1 and 100' });
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(req.file.mimetype)) {
      return res.status(400).json({ error: true, message: 'Invalid image format. Use JPG, PNG, or WebP' });
    }

    const limitCheck = await canUseTool(req.user?.id, 'COMPRESS_IMAGE');
    if (!limitCheck.allowed) {
      return res.status(429).json({ error: true, message: 'Daily limit reached', remaining: 0 });
    }

    let outputFormat = 'jpeg';
    if (req.file.mimetype === 'image/png' && quality > 80) outputFormat = 'png';

    const compressedBuffer = await sharp(req.file.buffer)
      .toFormat(outputFormat, { quality, progressive: outputFormat === 'jpeg' })
      .toBuffer();

    const metadata = await sharp(compressedBuffer).metadata();
    const uploadResult = await uploadImage(compressedBuffer, `compressed-${Date.now()}`);
    const fileRecord = await saveFileRecord(req.user?.id, `compressed-${Date.now()}.${metadata.format}`, uploadResult.url, 'COMPRESS_IMAGE', uploadResult.bytes, !req.user || req.user.plan !== 'PREMIUM');

    if (req.user?.plan === 'FREE') await incrementUsage(req.user.id, 'COMPRESS_IMAGE');

    res.json({
      success: true,
      message: 'Image compressed successfully',
      data: {
        file: { id: fileRecord.id, url: uploadResult.url, fileName: fileRecord.fileName, size: uploadResult.bytes, originalSize: req.file.size, reduction: (((req.file.size - uploadResult.bytes) / req.file.size) * 100).toFixed(1), format: metadata.format, width: metadata.width, height: metadata.height },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) { next(error); }
};

export const resizeImage = async (req, res, next) => {
  try {
    const { width, height, fit = 'inside' } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: true, message: 'Please upload an image' });
    }

    if (!width && !height) {
      return res.status(400).json({ error: true, message: 'Please specify at least width or height' });
    }

    const limitCheck = await canUseTool(req.user?.id, 'RESIZE_IMAGE');
    if (!limitCheck.allowed) {
      return res.status(429).json({ error: true, message: 'Daily limit reached', remaining: 0 });
    }

    const metadata = await sharp(req.file.buffer).metadata();
    const resizeOptions = {};
    if (width) resizeOptions.width = parseInt(width);
    if (height) resizeOptions.height = parseInt(height);
    resizeOptions.fit = fit;
    resizeOptions.withoutEnlargement = true;

    const resizedBuffer = await sharp(req.file.buffer).resize(resizeOptions).toBuffer();
    const newMetadata = await sharp(resizedBuffer).metadata();
    const uploadResult = await uploadImage(resizedBuffer, `resized-${Date.now()}`);
    const fileRecord = await saveFileRecord(req.user?.id, `resized-${Date.now()}.${newMetadata.format}`, uploadResult.url, 'RESIZE_IMAGE', uploadResult.bytes, !req.user || req.user.plan !== 'PREMIUM');

    if (req.user?.plan === 'FREE') await incrementUsage(req.user.id, 'RESIZE_IMAGE');

    res.json({
      success: true,
      message: 'Image resized successfully',
      data: {
        file: { id: fileRecord.id, url: uploadResult.url, fileName: fileRecord.fileName, size: uploadResult.bytes, originalSize: req.file.size, format: newMetadata.format, width: newMetadata.width, height: newMetadata.height, originalWidth: metadata.width, originalHeight: metadata.height },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) { next(error); }
};

export const convertImage = async (req, res, next) => {
  try {
    const targetFormat = req.body.format?.toLowerCase() || 'jpg';
    const allowedFormats = ['jpg', 'jpeg', 'png'];

    if (!req.file) {
      return res.status(400).json({ error: true, message: 'Please upload an image' });
    }

    if (!allowedFormats.includes(targetFormat)) {
      return res.status(400).json({ error: true, message: 'Invalid format. Use jpg or png' });
    }

    const limitCheck = await canUseTool(req.user?.id, 'CONVERT_IMAGE');
    if (!limitCheck.allowed) {
      return res.status(429).json({ error: true, message: 'Daily limit reached', remaining: 0 });
    }

    let buffer;
    if (targetFormat === 'jpg' || targetFormat === 'jpeg') {
      buffer = await sharp(req.file.buffer).jpeg({ quality: 90 }).toBuffer();
    } else {
      buffer = await sharp(req.file.buffer).png().toBuffer();
    }

    const metadata = await sharp(buffer).metadata();
    const uploadResult = await uploadImage(buffer, `converted-${Date.now()}`);
    const fileRecord = await saveFileRecord(req.user?.id, `converted-${Date.now()}.${metadata.format}`, uploadResult.url, 'CONVERT_IMAGE', uploadResult.bytes, !req.user || req.user.plan !== 'PREMIUM');

    if (req.user?.plan === 'FREE') await incrementUsage(req.user.id, 'CONVERT_IMAGE');

    res.json({
      success: true,
      message: `Image converted to ${metadata.format.toUpperCase()}`,
      data: {
        file: { id: fileRecord.id, url: uploadResult.url, fileName: fileRecord.fileName, size: uploadResult.bytes, format: metadata.format },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) { next(error); }
};

export const removeBackground = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: true, message: 'Please upload an image' });
    }

    const limitCheck = await canUseTool(req.user?.id, 'REMOVE_BG');
    if (!limitCheck.allowed) {
      return res.status(429).json({ error: true, message: 'Daily limit reached', remaining: 0 });
    }

    if (!process.env.REMOVE_BG_API_KEY || process.env.REMOVE_BG_API_KEY === 'demo') {
      return res.status(501).json({ error: true, message: 'Background removal service not configured. Please configure REMOVE_BG_API_KEY.' });
    }

    const { default: FormData } = await import('form-data');
    const formData = new FormData();
    formData.append('image_file', req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      body: formData,
      headers: { 'X-Api-Key': process.env.REMOVE_BG_API_KEY, ...formData.getHeaders() }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.errors?.[0]?.title || 'Background removal failed');
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer());
    const uploadResult = await uploadImage(imageBuffer, `no-bg-${Date.now()}`);
    const fileRecord = await saveFileRecord(req.user?.id, `no-bg-${Date.now()}.png`, uploadResult.url, 'REMOVE_BG', uploadResult.bytes, !req.user || req.user.plan !== 'PREMIUM');

    if (req.user?.plan === 'FREE') await incrementUsage(req.user.id, 'REMOVE_BG');

    res.json({
      success: true,
      message: 'Background removed successfully',
      data: {
        file: { id: fileRecord.id, url: uploadResult.url, fileName: fileRecord.fileName, size: uploadResult.bytes },
        remainingUses: limitCheck.remaining
      }
    });
  } catch (error) { next(error); }
};

export default { compressImage, resizeImage, convertImage, removeBackground };
