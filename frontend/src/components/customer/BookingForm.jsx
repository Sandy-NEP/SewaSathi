import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCreateBookingMutation, useCheckActiveBookingQuery } from '../../redux/api/bookingApi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Button } from '../common/Button.jsx';
import { ImageUploader } from '../common/ImageUploader.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { Calendar, Clock, MapPin, AlertCircle, CheckCircle2, DollarSign, User, AlertTriangle } from 'lucide-react';

export const BookingForm = ({ provider, defaultServiceId, onCancel, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [createBooking, { isLoading }] = useCreateBookingMutation();

  const isOwner = Boolean(isAuthenticated && user?.id && provider?.user_id === user.id);
  const { data: activeBookingData } = useCheckActiveBookingQuery(provider?.id, {
    skip: !isAuthenticated || isOwner || !provider?.id,
  });
  const hasActiveBooking = Boolean(activeBookingData?.data?.hasActiveBooking);
  const activeBooking = activeBookingData?.data?.activeBooking;

  const services = provider?.services || [];

  const [selectedServiceId, setSelectedServiceId] = useState(defaultServiceId || (services[0]?.id || ''));
  const [issueDescription, setIssueDescription] = useState('');
  const [serviceAddress, setServiceAddress] = useState(user?.address || '');
  const [buildingNumber, setBuildingNumber] = useState(user?.building_number || '');
  const [city, setCity] = useState(user?.city || provider?.user_city || '');
  const [district, setDistrict] = useState(user?.district || provider?.user_district || '');
  const [updateProfileAddress, setUpdateProfileAddress] = useState(true);
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [scheduledStart, setScheduledStart] = useState('10:00');
  const [customerNote, setCustomerNote] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [formError, setFormError] = useState(null);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (isOwner) {
      setFormError('You cannot hire yourself or book your own services.');
      return;
    }

    if (hasActiveBooking) {
      setFormError('You already have an active booking with this provider. Please complete or cancel the current booking first.');
      return;
    }

    if (!issueDescription.trim() || issueDescription.trim().length < 10) {
      setFormError('Please provide at least 10 characters describing the problem in detail.');
      return;
    }

    if (!serviceAddress.trim()) {
      setFormError('Please provide the physical service address (Street / Tole).');
      return;
    }

    if (!scheduledDate || !scheduledStart) {
      setFormError('Please select your preferred scheduled date and start time.');
      return;
    }

    setFormError(null);

    try {
      const payload = {
        provider_id: provider.id,
        provider_service_id: selectedServiceId || null,
        issue_description: issueDescription.trim(),
        service_address: serviceAddress.trim(),
        building_number: buildingNumber.trim(),
        city: city.trim(),
        district: district.trim(),
        scheduled_date: scheduledDate,
        scheduled_start: `${scheduledStart}:00`,
        customer_note: customerNote.trim(),
        attachments,
        update_profile_address: updateProfileAddress,
      };

      const res = await createBooking(payload).unwrap();
      if (onSuccess) {
        onSuccess(res.data);
      } else {
        navigate(`/bookings/${res.data.id}`);
      }
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to submit service booking. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isOwner && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-start gap-3 text-indigo-900 text-xs">
          <User className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">You cannot book your own provider profile</div>
            <p className="text-indigo-700">Please switch to your provider dashboard to manage your service offerings and appointments.</p>
          </div>
        </div>
      )}

      {hasActiveBooking && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3 text-amber-900 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Active Booking Already in Progress</div>
              <p className="text-amber-800">
                You already have an ongoing request (status: <span className="font-bold uppercase">{activeBooking?.status}</span>) with this provider. You can only request a new booking after this one is completed or cancelled.
              </p>
            </div>
          </div>
          <Link to={`/bookings/${activeBooking?.id}`}>
            <Button type="button" variant="outline" size="sm" className="bg-white border-amber-300 text-amber-900 hover:bg-amber-100 font-bold whitespace-nowrap">
              View Booking
            </Button>
          </Link>
        </div>
      )}

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Select Service */}
      {services.length > 0 && (
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Select Specific Service (Optional)
          </label>
          <div className="grid grid-cols-1 gap-2">
            {services.map((s) => (
              <label
                key={s.id}
                onClick={() => setSelectedServiceId(s.id)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  selectedServiceId === s.id
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{s.title}</div>
                  {s.description && (
                    <div className="text-xs text-slate-500 line-clamp-1">{s.description}</div>
                  )}
                </div>
                <div className="text-right flex-shrink-0 ml-3">
                  <span className="text-xs font-extrabold text-indigo-600">
                    {formatCurrency(s.starting_price)}
                  </span>
                  <span className="text-[10px] text-slate-400 block capitalize">
                    {s.pricing_type?.replace('_', ' ')}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Problem Description */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Describe the Problem / Job Details <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={3}
          value={issueDescription}
          onChange={(e) => setIssueDescription(e.target.value)}
          placeholder="E.g., Kitchen sink pipe is leaking under the counter, need replacement gasket and seal inspection."
          className="w-full p-3.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 leading-relaxed"
          required
        />
        <p className="text-[10px] text-slate-400">
          Be descriptive so the professional can bring the right tools and spare parts.
        </p>
      </div>

      {/* Issue Pictures Attachment */}
      <div className="space-y-1.5">
        <ImageUploader
          label="Attach Problem Photos (Optional)"
          description="Add photos of the damaged pipe, circuit, or furniture (up to 4 images)"
          multiple
          maxFiles={4}
          value={attachments}
          onChange={setAttachments}
        />
      </div>

      {/* Location Details */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Service Address */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Service Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={serviceAddress}
                onChange={(e) => setServiceAddress(e.target.value)}
                placeholder="street/toal"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          {/* Building Number */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Building Number
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={buildingNumber}
                onChange={(e) => setBuildingNumber(e.target.value)}
                placeholder="House / Building No., Landmark"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* City and District */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="kothari"
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              District
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="dang"
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Auto update profile address toggle */}
        <label className="flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer pt-1 select-none">
          <input
            type="checkbox"
            checked={updateProfileAddress}
            onChange={(e) => setUpdateProfileAddress(e.target.checked)}
            className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Update my saved profile address with this location (keeps your address flexible if you move)</span>
        </label>
      </div>

      {/* Date & Time Slot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Scheduled Date <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Preferred Time <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="time"
              value={scheduledStart}
              onChange={(e) => setScheduledStart(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>
        </div>
      </div>

      {/* Additional Instructions */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Special Notes for Provider (Optional)
        </label>
        <input
          type="text"
          value={customerNote}
          onChange={(e) => setCustomerNote(e.target.value)}
          placeholder="E.g., Please call 15 minutes before arrival."
          className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
      </div>

      {/* Price Summary Box */}
      {selectedService && (
        <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-indigo-600" />
            <div>
              <div className="text-xs font-bold text-slate-900">{selectedService.title}</div>
              <div className="text-[10px] text-slate-500">Estimated Base Price</div>
            </div>
          </div>
          <div className="text-base font-black text-indigo-600">
            {formatCurrency(selectedService.starting_price)}
          </div>
        </div>
      )}

      {/* Form Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        {onCancel && (
          <Button variant="outline" size="md" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          disabled={isLoading || isOwner || hasActiveBooking}
          icon={CheckCircle2}
        >
          {isOwner
            ? 'Cannot Book Own Profile'
            : hasActiveBooking
            ? 'Active Booking in Progress'
            : 'Confirm & Send Booking'}
        </Button>
      </div>
    </form>
  );
};
