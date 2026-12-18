import express from 'express';
import { auth } from '../middleware/auth.js';
import { sendError, wrap } from '../util.js';
import { uploadBuffer } from '../services/providers/uploadProvider.js';

const router = express.Router();

// Upload base64 image (zero external dependencies required)
router.post(
  '/',
  auth('Worker', 'Customer', 'Admin'),
  wrap(async (req, res) => {
    const { imageBase64, filename = 'upload.jpg', mimetype = 'image/jpeg' } = req.body;

    if (!imageBase64) {
      return sendError(res, 400, 'INVALID_INPUT', 'imageBase64 string is required');
    }

    // Strip data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > 5 * 1024 * 1024) {
      return sendError(res, 400, 'FILE_TOO_LARGE', 'File size exceeds 5MB limit');
    }

    const result = await uploadBuffer(buffer, filename, mimetype);
    res.json({ ok: true, ...result });
  })
);

export default router;
