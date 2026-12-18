import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export async function uploadBuffer(buffer, filename, mimetype) {
  const isCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );

  if (isCloudinary) {
    try {
      // Cloudinary direct upload if keys configured
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const apiKey = process.env.CLOUDINARY_API_KEY;
      const apiSecret = process.env.CLOUDINARY_API_SECRET;
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = crypto
        .createHash('sha1')
        .update(`timestamp=${timestamp}${apiSecret}`)
        .digest('hex');

      const formData = new FormData();
      formData.append('file', new Blob([buffer], { type: mimetype }));
      formData.append('api_key', apiKey);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        return {
          url: data.secure_url || data.url,
          provider: 'cloudinary',
          publicId: data.public_id,
        };
      }
    } catch (err) {
      console.warn('[UPLOAD] Cloudinary upload failed, falling back to disk:', err.message);
    }
  }

  // Zero-Key Disk Storage Fallback
  const ext = path.extname(filename) || '.jpg';
  const uniqueName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(uploadsDir, uniqueName);

  await fs.promises.writeFile(targetPath, buffer);

  const host = process.env.API_URL || 'http://localhost:4000';
  return {
    url: `${host}/uploads/${uniqueName}`,
    provider: 'local_disk',
    filename: uniqueName,
  };
}

export default {
  uploadBuffer,
};
