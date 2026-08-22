import { ProviderModel } from '../models/providerModel.js';
import { ProviderDocumentModel } from '../models/providerDocumentModel.js';
import { NotificationService } from './notificationService.js';
import { PROVIDER_STATUS, NOTIFICATION_TYPES } from '../utils/constants.js';

export const VerificationService = {
  uploadDocument: async (userId, { document_type, file_path }) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Provider profile not found. Please submit your application first.');
      err.statusCode = 404;
      throw err;
    }

    return ProviderDocumentModel.create({
      provider_id: provider.id,
      document_type,
      file_path,
      verification_status: 'pending',
    });
  },

  getMyDocuments: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) return [];
    return ProviderDocumentModel.findByProviderId(provider.id);
  },

  getMyVerificationStatus: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      return { status: PROVIDER_STATUS.NOT_PROVIDER, documents: [] };
    }
    const documents = await ProviderDocumentModel.findByProviderId(provider.id);
    return {
      status: provider.verification_status,
      provider_id: provider.id,
      documents,
      created_at: provider.created_at,
    };
  },

  approveProvider: async (providerId, adminUserId, adminNote = '') => {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err = new Error('Provider not found.');
      err.statusCode = 404;
      throw err;
    }

    const updated = await ProviderModel.update(providerId, {
      verification_status: PROVIDER_STATUS.APPROVED,
    });

    // Update user role to 'provider' in users table
    try {
      const { UserModel } = await import('../models/userModel.js');
      await UserModel.update(provider.user_id, { role: 'provider' });
    } catch (userErr) {
      console.warn('User role update to provider note:', userErr.message);
    }

    // Update documents to approved status
    try {
      const docs = await ProviderDocumentModel.findByProviderId(providerId);
      for (const doc of docs) {
        await ProviderDocumentModel.updateVerification(doc.id, 'approved', adminNote, adminUserId);
      }
    } catch (docErr) {
      console.warn('Document status update note:', docErr.message);
    }

    // Notify provider
    try {
      const approvalMsg = adminNote && adminNote.trim()
        ? `Congratulations! Your service provider profile has been verified and approved. Admin Note: ${adminNote.trim()}. You can now receive service bookings from customers.`
        : 'Congratulations! Your service provider profile has been verified and approved. You can now receive service bookings from customers.';

      await NotificationService.createNotification({
        user_id: provider.user_id,
        type: NOTIFICATION_TYPES.PROVIDER_APPROVED,
        title: 'Provider Account Approved! 🎉',
        message: approvalMsg,
        reference_type: 'provider_application',
        reference_id: provider.user_id,
      });
    } catch (notifErr) {
      console.warn('Notification send note:', notifErr.message);
    }

    return updated;
  },

  rejectProvider: async (providerId, adminUserId, adminNote = '') => {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err = new Error('Provider application not found.');
      err.statusCode = 404;
      throw err;
    }

    const note = adminNote && adminNote.trim() ? adminNote.trim() : 'Application did not meet verification criteria.';

    // 1. Fetch user details and documents to locate and delete Supabase Storage assets
    try {
      const { UserModel } = await import('../models/userModel.js');
      const { UploadService } = await import('./uploadService.js');
      const user = await UserModel.findById(provider.user_id);

      // Collect all document URLs/paths
      const docs = await ProviderDocumentModel.findByProviderId(providerId);
      const docPaths = (docs || []).map((d) => d.file_path).filter(Boolean);

      // Delete specific files from Supabase storage
      if (docPaths.length > 0) {
        await UploadService.deleteFiles(docPaths);
      }

      // Delete the user's entire upload folder in Supabase storage (e.g. users/daash217@gmail.com)
      if (user?.email || user?.id) {
        await UploadService.deleteUserStorageFolder(user?.email, user?.id);
      }
    } catch (storageErr) {
      console.warn('Storage assets deletion note:', storageErr.message);
    }

    // 2. Notify user
    try {
      await NotificationService.createNotification({
        user_id: provider.user_id,
        type: NOTIFICATION_TYPES.PROVIDER_REJECTED,
        title: 'Provider Application Rejected',
        message: `Your service provider application was rejected by the administrator. Reason/Feedback: ${note}. You may submit a new application with updated documents.`,
        reference_type: 'provider_application',
        reference_id: provider.user_id,
      });
    } catch (notifErr) {
      console.warn('Notification send note:', notifErr.message);
    }

    // 3. Reset user role back to 'user' in users table
    try {
      const { UserModel } = await import('../models/userModel.js');
      await UserModel.update(provider.user_id, { role: 'user' });
    } catch (userErr) {
      console.warn('User role reset note:', userErr.message);
    }

    // 4. Delete provider profile and all associated records from database targeting that user/provider
    await ProviderModel.delete(providerId);

    return {
      success: true,
      deleted: true,
      message: 'Provider application and all uploaded storage assets have been deleted.',
      user_id: provider.user_id,
      provider_id: providerId,
    };
  },

  suspendProvider: async (providerId, adminUserId, adminNote = 'Account suspended by moderation.') => {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err = new Error('Provider not found.');
      err.statusCode = 404;
      throw err;
    }

    const updated = await ProviderModel.update(providerId, {
      verification_status: PROVIDER_STATUS.SUSPENDED,
    });

    // Notify provider
    await NotificationService.createNotification({
      user_id: provider.user_id,
      type: NOTIFICATION_TYPES.PROVIDER_SUSPENDED,
      title: 'Provider Account Suspended',
      message: `Your service provider account has been temporarily suspended. Reason: ${adminNote}`,
      reference_type: 'provider_verification',
      reference_id: providerId,
    });

    return updated;
  },
};
