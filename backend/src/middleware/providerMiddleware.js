import { ProviderModel } from '../models/providerModel.js';
import { sendForbidden, sendNotFound } from '../utils/response.js';
import { PROVIDER_STATUS } from '../utils/constants.js';

export const requireProvider = async (req, res, next) => {
  try {
    if (!req.user) {
      return sendForbidden(res, 'Authentication required.');
    }

    const provider = await ProviderModel.findByUserId(req.user.id);
    if (!provider) {
      return sendForbidden(res, 'You must be registered as a service provider to perform this action.');
    }

    req.provider = provider;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireApprovedProvider = async (req, res, next) => {
  try {
    if (!req.user) {
      return sendForbidden(res, 'Authentication required.');
    }

    const provider = await ProviderModel.findByUserId(req.user.id);
    if (!provider) {
      return sendForbidden(res, 'You must be registered as a service provider.');
    }

    if (provider.verification_status !== PROVIDER_STATUS.APPROVED) {
      return sendForbidden(res, `Provider account is currently ${provider.verification_status}. Only approved providers can perform this operation.`);
    }

    req.provider = provider;
    next();
  } catch (error) {
    next(error);
  }
};
