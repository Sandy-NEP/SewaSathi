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
};

export const PRICING_TYPES = [
  { value: 'starting_from', label: 'Starting From' },
  { value: 'fixed', label: 'Fixed Rate' },
  { value: 'hourly', label: 'Hourly Rate' },
  { value: 'negotiable', label: 'Negotiable' },
];

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

export const DOCUMENT_TYPES = [
  { value: 'nid_front', label: 'National ID / Citizenship (Front)' },
  { value: 'nid_back', label: 'National ID / Citizenship (Back)' },
  { value: 'service_certificate', label: 'Trade / Skill Certificate' },
  { value: 'experience_certificate', label: 'Experience Letter' },
  { value: 'other', label: 'Other Document' },
];
