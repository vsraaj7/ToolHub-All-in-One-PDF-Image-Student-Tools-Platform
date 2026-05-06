import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a buffer to Cloudinary
 * @param {Buffer} buffer - The file buffer to upload
 * @param {string} folder - Cloudinary folder to upload to
 * @param {string} resourceType - 'image' or 'raw'
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadToCloudinary = async (buffer, folder = 'toolhub', resourceType = 'image') => {
  try {
    const options = {
      folder,
      resource_type: resourceType,
      transformation: resourceType === 'image' ? [
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ] : undefined,
      context: `tool=${folder}`,
      use_filename: true,
      unique_filename: true,
      overwrite: false
    };

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        options,
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      Readable.from(buffer).pipe(uploadStream);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<boolean>}
 */
export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return false;
  }
};

/**
 * Upload PDF to Cloudinary
 */
export const uploadPdf = async (buffer, filename) => {
  return uploadToCloudinary(buffer, 'toolhub/pdfs', 'raw');
};

/**
 * Upload image to Cloudinary
 */
export const uploadImage = async (buffer, filename) => {
  return uploadToCloudinary(buffer, 'toolhub/images', 'image');
};

export default cloudinary;
