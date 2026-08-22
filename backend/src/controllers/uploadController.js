import multer from 'multer';
import { UploadService } from '../services/uploadService.js';
import { sendSuccess, sendBadRequest, sendCreated } from '../utils/response.js';
import { env } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';

// Multer memory storage configuration
const storage = multer.memoryStorage();
export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
});

export const UploadController = {
  uploadImage: async (req, res, next) => {
    try {
      if (!req.file) {
        return sendBadRequest(res, 'Please select an image to upload.');
      }
      const userEmail = req.user?.email ? req.user.email.toLowerCase().trim() : (req.user?.id ? `user_${req.user.id}` : 'general');
      const bucket = req.body.bucket || env.STORAGE_BUCKETS.PROFILE_IMAGES || 'images';
      const folder = req.body.folder || `users/${userEmail}`;
      const customFileName = req.body.fileName || req.body.document_name || req.body.document_type || null;
      
      const result = await UploadService.uploadFile(req.file, bucket, folder, customFileName);
      return sendCreated(res, result, 'Image uploaded successfully.');
    } catch (error) {
      next(error);
    }
  },

  uploadDocument: async (req, res, next) => {
    try {
      if (!req.file) {
        return sendBadRequest(res, 'Please select a document to upload.');
      }
      const userEmail = req.user?.email ? req.user.email.toLowerCase().trim() : (req.user?.id ? `user_${req.user.id}` : 'general');
      const bucket = req.body.bucket || env.STORAGE_BUCKETS.PROVIDER_DOCUMENTS || 'images';
      const folder = req.body.folder || `users/${userEmail}`;
      const customFileName = req.body.fileName || req.body.document_name || req.body.document_type || null;

      const result = await UploadService.uploadFile(req.file, bucket, folder, customFileName);
      return sendCreated(res, result, 'Document uploaded securely.');
    } catch (error) {
      next(error);
    }
  },

  getSignedUrl: async (req, res, next) => {
    try {
      const { path: storagePath, expiresIn } = req.body;
      if (!storagePath) {
        return sendBadRequest(res, 'Storage path is required.');
      }
      const signedUrl = await UploadService.getSignedUrl(storagePath, expiresIn || 3600);
      return sendSuccess(res, { signedUrl }, 'Signed URL generated.');
    } catch (error) {
      next(error);
    }
  },

  viewFile: async (req, res, next) => {
    try {
      const rawPath = req.params[0] || req.params.path || '';
      const storagePath = decodeURIComponent(rawPath);
      if (!storagePath) {
        return res.status(404).send('Not Found');
      }

      const parts = storagePath.split('/');
      const bucket = parts[0];
      const filePath = parts.slice(1).join('/');

      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase.storage.from(bucket).download(filePath);
        if (!error && data) {
          const buffer = Buffer.from(await data.arrayBuffer());
          res.setHeader('Content-Type', data.type || 'image/jpeg');
          return res.send(buffer);
        }
      }
      return res.status(404).send('File not found');
    } catch (error) {
      next(error);
    }
  },
};
