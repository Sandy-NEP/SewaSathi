import multer from 'multer';
import { UploadService } from '../services/uploadService.js';
import { sendSuccess, sendBadRequest, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
});

const upload = async (req, res, fallbackBucket, successMessage) => {
  if (!req.file) return sendBadRequest(res, 'Please select a file to upload.');
  const userEmail = req.user?.email?.toLowerCase().trim() || (req.user?.id ? `user_${req.user.id}` : 'general');
  const result = await UploadService.uploadFile(
    req.file,
    req.body.bucket || env.STORAGE_BUCKETS[fallbackBucket] || 'images',
    req.body.folder || `users/${userEmail}`,
    req.body.fileName || req.body.document_name || req.body.document_type || null
  );
  return sendCreated(res, result, successMessage);
};

export const UploadController = wrap({
  uploadImage: (req, res) => upload(req, res, 'PROFILE_IMAGES', 'Image uploaded successfully.'),

  uploadDocument: (req, res) => upload(req, res, 'PROVIDER_DOCUMENTS', 'Document uploaded securely.'),

  getSignedUrl: async (req, res) => {
    const { path: storagePath, expiresIn } = req.body;
    if (!storagePath) return sendBadRequest(res, 'Storage path is required.');
    const signedUrl = await UploadService.getSignedUrl(storagePath, expiresIn || 3600);
    return sendSuccess(res, { signedUrl }, 'Signed URL generated.');
  },

  viewFile: async (req, res) => {
    const storagePath = decodeURIComponent(req.params[0] || req.params.path || '');
    if (!storagePath) return res.status(404).send('Not Found');

    const [bucket, ...parts] = storagePath.split('/');
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase.storage.from(bucket).download(parts.join('/'));
      if (!error && data) {
        res.setHeader('Content-Type', data.type || 'image/jpeg');
        return res.send(Buffer.from(await data.arrayBuffer()));
      }
    }
    return res.status(404).send('File not found');
  },
});
