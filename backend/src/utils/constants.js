export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  PROVIDER: 'provider',
};

export const PROVIDER_STATUS = {
  NOT_PROVIDER: 'not_provider',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show',
};

export const PRICING_TYPES = {
  FIXED: 'fixed',
  HOURLY: 'hourly',
  STARTING_FROM: 'starting_from',
  NEGOTIABLE: 'negotiable',
};

export const DOCUMENT_TYPES = {
  NID_FRONT: 'nid_front',
  NID_BACK: 'nid_back',
  SERVICE_CERTIFICATE: 'service_certificate',
  EXPERIENCE_CERTIFICATE: 'experience_certificate',
  OTHER: 'other',
};

export const DOCUMENT_LABELS = {
  nid_front: 'Citizenship / National ID (Front)',
  nid_back: 'Citizenship / National ID (Back)',
  service_certificate: 'Professional / Trade Certificate',
  experience_certificate: 'Experience Certificate',
};

export const documentLabel = (type) => DOCUMENT_LABELS[type] || type?.replace(/_/g, ' ');

export const NOTIFICATION_TYPES = {
  BOOKING_REQUEST: 'booking_request',
  BOOKING_ACCEPTED: 'booking_accepted',
  BOOKING_REJECTED: 'booking_rejected',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_IN_PROGRESS: 'booking_in_progress',
  BOOKING_COMPLETED: 'booking_completed',
  REVIEW_SUBMITTED: 'review_submitted',
  PROVIDER_APPROVED: 'provider_approved',
  PROVIDER_REJECTED: 'provider_rejected',
  PROVIDER_SUSPENDED: 'provider_suspended',
};
