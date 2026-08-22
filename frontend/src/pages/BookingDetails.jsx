import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useGetBookingByIdQuery,
  useUpdateBookingStatusMutation,
  useCancelBookingMutation,
} from '../redux/api/bookingApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { StatusTimeline } from '../components/common/StatusTimeline.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { ReviewForm } from '../components/customer/ReviewForm.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { Rating } from '../components/common/Rating.jsx';
import { formatCurrency, formatDate, formatTime, formatDateTime } from '../utils/formatters.js';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  PhoneCall,
  Mail,
  User,
  CheckCircle,
  X,
  Play,
  CheckCircle2,
  DollarSign,
  Image as ImageIcon,
  Star,
  ArrowLeft,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';

export const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [previewImage, setPreviewImage] = useState(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [finalPriceInput, setFinalPriceInput] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = (phone) => {
    if (!phone) return;
    navigator.clipboard?.writeText?.(phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };
  const [providerNoteInput, setProviderNoteInput] = useState('');

  const { data, isLoading, error, refetch } = useGetBookingByIdQuery(id);
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateBookingStatusMutation();
  const [cancelBooking, { isLoading: isCancelling }] = useCancelBookingMutation();

  const booking = data?.data;

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <Loader size="lg" message="Loading booking details..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4">
        <ErrorMessage
          title="Booking not found"
          message="This booking may not exist or you do not have permission to view it."
          onRetry={refetch}
        />
      </div>
    );
  }

  const {
    customer_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_image,
    provider_name,
    provider_email,
    provider_phone,
    provider_image,
    service_title,
    category_name,
    issue_description,
    service_address,
    building_number,
    city,
    district,
    scheduled_date,
    scheduled_start,
    status,
    estimated_price,
    final_price,
    customer_note,
    provider_note,
    attachments = [],
    review_id,
    review_rating,
    review_comment,
  } = booking;

  const isCustomer = user && user.id === customer_id;
  const isProvider = !isCustomer;

  const handleStatusChange = async (newStatus, extraData = {}) => {
    try {
      await updateStatus({ id, status: newStatus, ...extraData }).unwrap();
      setIsCompleteModalOpen(false);
    } catch (err) {
      alert(err?.data?.message || 'Failed to update status.');
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    try {
      await cancelBooking({ id, reason: cancelReason }).unwrap();
      setIsCancelModalOpen(false);
    } catch (err) {
      alert(err?.data?.message || 'Failed to cancel booking.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back link */}
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      {/* Main Booking Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-card space-y-8">
        {/* Header: Title, Status Badge, Booking ID */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
              Service Appointment
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {service_title || category_name || 'Service Booking'}
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Booking Ref: #{id.slice(0, 8)}
            </p>
          </div>

          <Badge status={status} className="text-sm px-3.5 py-1" />
        </div>

        {/* Status Lifecycle Timeline */}
        <div className="px-2">
          <StatusTimeline status={status} />
        </div>

        {/* Two Column Layout: Details and People */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          {/* Left Column: Job & Schedule Info */}
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Problem Description
              </span>
              <p className="text-sm text-slate-800 bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed">
                {issue_description}
              </p>
            </div>

            {/* Attached Problem Images */}
            {attachments.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5" /> Problem Photos ({attachments.length})
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {attachments.map((att, idx) => {
                    const src = typeof att === 'string' ? att : att.file_path;
                    return (
                      <div
                        key={idx}
                        onClick={() => setPreviewImage(src)}
                        className="aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer hover:opacity-90 transition-opacity"
                      >
                        <img
                          src={src}
                          alt={`Attachment ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Service Location */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Service Location & Building
              </span>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 text-sm">{service_address}</div>
                  {building_number && (
                    <div className="inline-flex items-center gap-1 font-semibold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-xs shadow-2xs">
                      <span className="text-slate-400 font-normal">Building / House No:</span>
                      <span className="text-indigo-600 font-bold">{building_number}</span>
                    </div>
                  )}
                  <div className="text-slate-500 font-medium pt-0.5">
                    {city}{district ? `, ${district}` : ''}
                  </div>
                </div>
              </div>
            </div>

            {/* Scheduled Time / Real Completed Time */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {status === 'completed' ? 'Completion Date & Time' : 'Date & Time'}
              </span>
              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-800">
                {status === 'completed' && (booking.completed_at || booking.updated_at) ? (
                  <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Completed on {formatDateTime(booking.completed_at || booking.updated_at)}
                  </span>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-500" /> {formatDate(scheduled_date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" /> {formatTime(scheduled_start)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Customer Special Note */}
            {customer_note && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Customer Notes
                </span>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {customer_note}
                </p>
              </div>
            )}

            {/* Provider Note */}
            {provider_note && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Provider Notes
                </span>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {provider_note}
                </p>
              </div>
            )}
          </div>

          {/* Right Column: People & Financials */}
          <div className="space-y-6">
            {/* Person Card: Provider info if Customer, or Customer info if Provider */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  {isCustomer ? 'Assigned Provider' : 'Client Information'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Verified Contact
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-indigo-100 flex-shrink-0">
                  {(isCustomer ? provider_name : customer_name)?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-extrabold text-slate-900 truncate">
                    {isCustomer ? provider_name : customer_name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {isCustomer ? 'Verified Service Professional' : 'Hiring Customer'}
                  </p>
                </div>
              </div>

              {/* Noticeable, High-Impact Phone Call Box */}
              {(isCustomer ? provider_phone : customer_phone) ? (
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-slate-50 to-emerald-50/60 border border-indigo-100/90 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-indigo-600" />
                      {isCustomer ? 'Provider Direct Line' : 'Client Phone'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPhone(isCustomer ? provider_phone : customer_phone)}
                      className="text-[10px] font-bold text-indigo-700 hover:text-indigo-900 bg-white/90 hover:bg-white px-2 py-0.5 rounded-lg border border-indigo-100 flex items-center gap-1 transition-all shadow-2xs"
                      title="Copy phone number"
                    >
                      {copiedPhone ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-indigo-600" /> Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base sm:text-lg font-black text-slate-900 tracking-wide font-mono">
                      {isCustomer ? provider_phone : customer_phone}
                    </span>
                    <a
                      href={`tel:${isCustomer ? provider_phone : customer_phone}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold shadow-sm shadow-emerald-200 transition-all hover:scale-[1.02] active:scale-[0.98] flex-shrink-0"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      Call Now
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 text-xs text-slate-400 italic">
                  No phone number provided
                </div>
              )}

              {/* Email Address */}
              {(isCustomer ? provider_email : customer_email) && (
                <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{isCustomer ? provider_email : customer_email}</span>
                  </div>
                  <a
                    href={`mailto:${isCustomer ? provider_email : customer_email}`}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline flex-shrink-0 ml-2"
                  >
                    Email
                  </a>
                </div>
              )}
            </div>

            {/* Pricing Box */}
            <div className="p-5 rounded-3xl bg-indigo-50/60 border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">Estimated Rate</span>
                <span className="text-sm font-bold text-slate-800">
                  {formatCurrency(estimated_price || 500)}
                </span>
              </div>
              {final_price && (
                <div className="flex items-center justify-between pt-2 border-t border-indigo-100/80">
                  <span className="text-xs font-black text-indigo-950">Final Charged Price</span>
                  <span className="text-lg font-black text-indigo-600">
                    {formatCurrency(final_price)}
                  </span>
                </div>
              )}
            </div>

            {/* Review Card if reviewed */}
            {review_id && (
              <div className="p-5 rounded-3xl bg-amber-50/50 border border-amber-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">Submitted Review</span>
                  <Rating value={review_rating} size="sm" />
                </div>
                {review_comment && (
                  <p className="text-xs text-amber-900/80 italic leading-relaxed">
                    "{review_comment}"
                  </p>
                )}
              </div>
            )}

            {/* Customer Review Trigger Button */}
            {isCustomer && status === 'completed' && !review_id && (
              <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-100 text-center space-y-3">
                <Star className="w-8 h-8 text-amber-400 fill-amber-400 mx-auto" />
                <h4 className="text-sm font-bold text-emerald-900">Service Completed!</h4>
                <p className="text-xs text-emerald-700">
                  Please leave an honest review to help the community.
                </p>
                <Button
                  variant="success"
                  size="md"
                  className="w-full shadow-md"
                  onClick={() => setIsReviewModalOpen(true)}
                  icon={Star}
                >
                  Write a Review
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100">
          <div>
            {(status === 'pending' || status === 'accepted') && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsCancelModalOpen(true)}
                icon={X}
              >
                Cancel Booking
              </Button>
            )}
          </div>

          {/* Provider Specific Workflow Triggers */}
          {isProvider && (
            <div className="flex items-center gap-3">
              {status === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleStatusChange('rejected')}
                    isLoading={isUpdatingStatus}
                    icon={X}
                  >
                    Decline Request
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleStatusChange('accepted')}
                    isLoading={isUpdatingStatus}
                    icon={CheckCircle}
                  >
                    Accept Request
                  </Button>
                </>
              )}

              {status === 'accepted' && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleStatusChange('in_progress')}
                  isLoading={isUpdatingStatus}
                  icon={Play}
                >
                  Start Work (In Progress)
                </Button>
              )}

              {status === 'in_progress' && (
                <Button
                  variant="success"
                  size="md"
                  onClick={() => {
                    setFinalPriceInput(estimated_price ? estimated_price.toString() : '');
                    setIsCompleteModalOpen(true);
                  }}
                  isLoading={isUpdatingStatus}
                  icon={CheckCircle2}
                >
                  Mark as Completed
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Complete Modal for Provider to enter final price & notes */}
      <Modal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        title="Complete Service Job"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Confirm that the job has been completed. Enter final price and optional remarks.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Final Price Charged (NPR) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              value={finalPriceInput}
              onChange={(e) => setFinalPriceInput(e.target.value)}
              placeholder="e.g. 600"
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Job Notes / Replacement Parts
            </label>
            <textarea
              rows={2}
              value={providerNoteInput}
              onChange={(e) => setProviderNoteInput(e.target.value)}
              placeholder="e.g. Fixed leakage and replaced rubber seal."
              className="w-full p-3 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
            <Button variant="outline" size="sm" onClick={() => setIsCompleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={() =>
                handleStatusChange('completed', {
                  final_price: finalPriceInput ? parseFloat(finalPriceInput) : estimated_price,
                  provider_note: providerNoteInput,
                })
              }
              isLoading={isUpdatingStatus}
            >
              Complete & Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Booking"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4">
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-2.5 text-rose-700 text-xs">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>Are you sure you want to cancel this booking?</span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Reason for Cancellation
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Please provide a brief reason for cancelling."
              className="w-full p-3 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
              Keep Booking
            </Button>
            <Button type="submit" variant="danger" size="sm" isLoading={isCancelling}>
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title="Review Your Service"
        maxWidth="max-w-lg"
      >
        <ReviewForm
          booking={booking}
          onCancel={() => setIsReviewModalOpen(false)}
          onSuccess={() => {
            setIsReviewModalOpen(false);
            refetch();
          }}
        />
      </Modal>

      {/* Photo Preview Lightbox */}
      {previewImage && (
        <Modal isOpen={!!previewImage} onClose={() => setPreviewImage(null)} title="Problem Photo View">
          <div className="max-h-[75vh] flex items-center justify-center bg-slate-950 rounded-2xl overflow-hidden">
            <img
              src={previewImage}
              alt="Problem attachment"
              className="max-h-[75vh] w-auto object-contain rounded-2xl"
            />
          </div>
        </Modal>
      )}
    </div>
  );
};
