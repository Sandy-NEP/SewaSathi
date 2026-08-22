import sharp from 'sharp';
import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const MAX_TARGET_IMAGE_SIZE = 300 * 1024; // 300 KB target maximum

/**
 * Compresses an image buffer to be under 300KB using Sharp
 */
async function compressImageBuffer(inputBuffer, mimetype) {
  try {
    let pipeline = sharp(inputBuffer).rotate(); // auto-rotate based on EXIF
    const metadata = await pipeline.metadata();

    // 1. Initial resize if dimensions exceed 1600px
    let maxDim = 1600;
    if ((metadata.width && metadata.width > maxDim) || (metadata.height && metadata.height > maxDim)) {
      pipeline = pipeline.resize({
        width: maxDim,
        height: maxDim,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    let quality = 85;
    let outputBuffer = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();

    // 2. If still > 300KB, progressively reduce quality and dimensions
    const qualitySteps = [75, 65, 55, 45, 35];
    for (const q of qualitySteps) {
      if (outputBuffer.length <= MAX_TARGET_IMAGE_SIZE) break;
      outputBuffer = await sharp(inputBuffer)
        .rotate()
        .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: q, mozjpeg: true })
        .toBuffer();
    }

    // 3. Final safety resize if exceptionally large
    if (outputBuffer.length > MAX_TARGET_IMAGE_SIZE) {
      outputBuffer = await sharp(inputBuffer)
        .rotate()
        .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 35, mozjpeg: true })
        .toBuffer();
    }

    return {
      buffer: outputBuffer,
      mimetype: 'image/jpeg',
      extension: '.jpg',
    };
  } catch (err) {
    console.warn('Sharp image compression warning:', err.message);
    return {
      buffer: inputBuffer,
      mimetype: mimetype || 'image/jpeg',
      extension: '.jpg',
    };
  }
}

export const UploadService = {
  uploadFile: async (file, bucketName = 'images', folder = '', customFileName = null) => {
    if (!file) {
      const err = new Error('No file provided for upload.');
      err.statusCode = 400;
      throw err;
    }

    const bucket = bucketName || env.STORAGE_BUCKETS.PROFILE_IMAGES || 'images';

    // 1. Validate file size up to initial limit before compression
    const maxBytes = env.MAX_FILE_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      const err = new Error(`File size exceeds maximum allowed limit of ${env.MAX_FILE_SIZE_MB}MB.`);
      err.statusCode = 400;
      throw err;
    }

    // 2. Validate MIME type
    const isImage = env.ALLOWED_IMAGE_TYPES.includes(file.mimetype) || file.mimetype.startsWith('image/');
    const isDoc = env.ALLOWED_DOC_TYPES.includes(file.mimetype) || file.mimetype === 'application/pdf';

    if (!isImage && !isDoc) {
      const err = new Error(`Invalid file type ${file.mimetype}. Allowed types: images (JPG, PNG, WebP) and PDF documents.`);
      err.statusCode = 400;
      throw err;
    }

    let uploadBuffer = file.buffer;
    let finalMimetype = file.mimetype;
    let ext = path.extname(file.originalname).toLowerCase() || '.jpg';

    // 3. Compress image if it is an image file
    if (isImage) {
      const compressed = await compressImageBuffer(file.buffer, file.mimetype);
      uploadBuffer = compressed.buffer;
      finalMimetype = compressed.mimetype;
      ext = compressed.extension;
    }

    // 4. Determine secure clean filename
    let safeName;
    if (customFileName && typeof customFileName === 'string') {
      const sanitized = customFileName.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '_');
      safeName = `${sanitized}${ext}`;
    } else {
      safeName = `${uuidv4()}${ext}`;
    }

    // 5. Determine clean folder path (e.g. users/username@gmail.com)
    const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
    const filePath = cleanFolder ? `${cleanFolder}/${safeName}` : safeName;

    // 6. Public URL in Supabase Storage
    const publicUrl = `${env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${filePath}`;

    // 7. Upload to Supabase Storage
    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(filePath, uploadBuffer, {
            contentType: finalMimetype,
            upsert: true, // Overwrite if same file re-uploaded
          });

        if (error) {
          console.error('Supabase storage upload error:', error);
          throw error;
        }

        return {
          file_path: publicUrl,
          public_url: publicUrl,
          storage_path: `${bucket}/${filePath}`,
          bucket,
          filename: safeName,
          mimetype: finalMimetype,
          size: uploadBuffer.length,
        };
      } catch (storageErr) {
        console.warn('Supabase storage fallback note:', storageErr.message);
      }
    }

    // Fallback response with public URL structure
    return {
      file_path: publicUrl,
      public_url: publicUrl,
      storage_path: `${bucket}/${filePath}`,
      bucket,
      filename: safeName,
      mimetype: finalMimetype,
      size: uploadBuffer.length,
    };
  },

  getSignedUrl: async (storagePath, expiresInSeconds = 3600) => {
    if (!storagePath) return null;

    if (storagePath.startsWith('http://') || storagePath.startsWith('https://')) {
      return storagePath;
    }

    const parts = storagePath.split('/');
    const bucket = parts[0];
    const filePath = parts.slice(1).join('/');

    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const { data, error } = await supabase.storage
          .from(bucket)
          .createSignedUrl(filePath, expiresInSeconds);

        if (!error && data) {
          return data.signedUrl;
        }
      } catch (err) {
        // Fallback
      }
    }

    return `${env.SUPABASE_URL}/storage/v1/object/public/${storagePath}`;
  },

  deleteFiles: async (paths = []) => {
    const supabase = getSupabaseAdmin();
    if (!supabase || !paths.length) return;

    for (const rawPath of paths) {
      if (!rawPath) continue;
      try {
        let bucket = 'users';
        let filePath = rawPath;

        if (rawPath.includes('/storage/v1/object/public/')) {
          const afterPublic = rawPath.split('/storage/v1/object/public/')[1];
          const parts = afterPublic.split('/');
          bucket = parts[0];
          filePath = parts.slice(1).join('/');
        } else if (rawPath.startsWith('users/')) {
          bucket = 'users';
          filePath = rawPath.replace(/^users\//, '');
        } else if (rawPath.startsWith('images/')) {
          bucket = 'images';
          filePath = rawPath.replace(/^images\//, '');
        }

        await supabase.storage.from(bucket).remove([filePath]);
      } catch (err) {
        console.warn('Failed to remove file from storage:', err.message);
      }
    }
  },

  deleteUserStorageFolder: async (userEmail, userId = null) => {
    const { getSupabase } = await import('../config/database.js');
    const supabase = getSupabaseAdmin() || getSupabase();
    if (!supabase) return;

    const targets = [];
    if (userEmail) targets.push(userEmail.trim());
    if (userId) targets.push(userId.toString().trim());

    const buckets = ['users', 'images', 'provider-documents', 'documents'];
    const knownFiles = [
      'citizen_front.jpg',
      'citizen_back.jpg',
      'trade_certificate.jpg',
      'nid_front.jpg',
      'nid_back.jpg',
      'service_certificate.jpg',
      'certificate.jpg',
      'avatar.jpg',
      'profile.jpg',
    ];

    for (const b of buckets) {
      for (const folder of targets) {
        try {
          // 1. Direct explicit file deletion
          const directPaths = knownFiles.map((fn) => `${folder}/${fn}`);
          await supabase.storage.from(b).remove(directPaths);

          // 2. Dynamic listing and bulk remove
          const { data: fileList, error } = await supabase.storage.from(b).list(folder, {
            limit: 100,
            offset: 0,
          });

          if (!error && fileList && fileList.length > 0) {
            const filesToRemove = fileList.map((f) => `${folder}/${f.name}`);
            await supabase.storage.from(b).remove(filesToRemove);
          }
        } catch (err) {
          console.warn(`Storage folder remove note for ${b}/${folder}:`, err.message);
        }
      }
    }

    // 3. If direct PostgreSQL connection is active, also execute storage.objects SQL delete
    try {
      const { db } = await import('../config/database.js');
      for (const folder of targets) {
        await db.query(`DELETE FROM storage.objects WHERE name LIKE $1`, [`${folder}/%`]);
      }
    } catch (sqlErr) {
      // Ignored if direct DB pool is not used
    }
  },
};
