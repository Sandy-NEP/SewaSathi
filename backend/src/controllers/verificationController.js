import { VerificationService } from '../services/verificationService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const VerificationController = {
  uploadDocument: async (req, res, next) => {
    try {
      const doc = await VerificationService.uploadDocument(req.user.id, req.body);
      return sendCreated(res, doc, 'Document uploaded for verification.');
    } catch (error) {
      next(error);
    }
  },

  getMyDocuments: async (req, res, next) => {
    try {
      const docs = await VerificationService.getMyDocuments(req.user.id);
      return sendSuccess(res, docs, 'Verification documents retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getMyStatus: async (req, res, next) => {
    try {
      const status = await VerificationService.getMyVerificationStatus(req.user.id);
      return sendSuccess(res, status, 'Verification status retrieved.');
    } catch (error) {
      next(error);
    }
  },
};
