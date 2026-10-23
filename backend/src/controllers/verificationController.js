import { VerificationService } from '../services/verificationService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const VerificationController = wrap({
  uploadDocument: async (req, res) =>
    sendCreated(res, await VerificationService.uploadDocument(req.user.id, req.body), 'Document uploaded for verification.'),

  getMyDocuments: async (req, res) =>
    sendSuccess(res, await VerificationService.getMyDocuments(req.user.id), 'Verification documents retrieved.'),

  getMyStatus: async (req, res) =>
    sendSuccess(res, await VerificationService.getMyVerificationStatus(req.user.id), 'Verification status retrieved.'),
});
