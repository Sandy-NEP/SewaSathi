import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useGetProviderByIdQuery } from '../redux/api/providerApi.js';
import { useCheckActiveBookingQuery } from '../redux/api/bookingApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { BookingForm } from '../components/customer/BookingForm.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { Button } from '../components/common/Button.jsx';
import { Rating } from '../components/common/Rating.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { DAYS_OF_WEEK } from '../utils/constants.js';
import {
  ShieldCheck,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle,
  Star,
  DollarSign,
  ArrowRight,
  MessageSquare,
  Sparkles,
  Phone,
  Mail,
  User,
  AlertCircle,
} from 'lucide-react';

export const ServiceDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  const { data, isLoading, error, refetch } = useGetProviderByIdQuery(id);
  const provider = data?.data;

  const isOwner = Boolean(isAuthenticated && user?.id && provider?.user_id === user.id);

  const { data: activeBookingData } = useCheckActiveBookingQuery(id, {
    skip: !isAuthenticated || isOwner,
  });
  const hasActiveBooking = Boolean(activeBookingData?.data?.hasActiveBooking);
  const activeBooking = activeBookingData?.data?.activeBooking;

  // Auto-open booking modal if query parameter book=true and not owner and not already active
  useEffect(() => {
    if (searchParams.get('book') === 'true' && !isOwner && !hasActiveBooking) {
      setIsBookingModalOpen(true);
    }
  }, [searchParams, isOwner, hasActiveBooking]);

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <Loader size="lg" message="Loading provider details & credentials..." />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4">
        <ErrorMessage
          title="Provider profile not found"
          message="This service provider may have deactivated their profile or is no longer listed."
          onRetry={refetch}
        />
      </div>
    );
  }

  const {
    full_name,
    profile_image_path,
    bio,
    experience_years,
    average_rating,
    total_reviews,
    completed_jobs,
    service_area,
    user_city,
    user_district,
    services = [],
    service_areas = [],
    availability = [],
    reviews = [],
    verification_status,
  } = provider;

  const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Self-Profile Alert Banner */}
      {isOwner && (
        <div className="p-4 sm:p-5 rounded-3xl bg-indigo-50 border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold flex-shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-indigo-950">This is your public service provider profile</h4>
              <p className="text-xs text-indigo-700">You cannot hire yourself or create bookings for your own services. Manage your offerings in your dashboard.</p>
            </div>
          </div>
          <Link to="/provider-dashboard" className="w-full sm:w-auto">
            <Button variant="primary" size="sm" className="w-full sm:w-auto font-bold shadow-sm">
              Go to Provider Dashboard
            </Button>
          </Link>
        </div>
      )}

      {/* Active Booking in Progress Alert Banner */}
      {!isOwner && hasActiveBooking && (
        <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-950">You already have an active booking with this provider</h4>
              <p className="text-xs text-amber-800">
                Current status: <span className="font-extrabold uppercase px-1.5 py-0.5 bg-amber-100 rounded text-amber-900">{activeBooking?.status}</span>. You can only create a new booking after this service is completed or cancelled.
              </p>
            </div>
          </div>
          <Link to={`/bookings/${activeBooking?.id}`} className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="w-full sm:w-auto bg-white border-amber-300 text-amber-900 hover:bg-amber-100 font-bold">
              View Active Booking
            </Button>
          </Link>
        </div>
      )}

      {/* 1. HERO HEADER PROFILE */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-card">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative">
              <img
                src={profile_image_path || defaultAvatar}
                alt={full_name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-slate-100 shadow-md"
                onError={(e) => {
                  e.target.src = defaultAvatar;
                }}
              />
              {verification_status === 'approved' && (
                <div
                  title="Verified Professional"
                  className="absolute -bottom-1.5 -right-1.5 bg-emerald-500 text-white rounded-full p-1 ring-4 ring-white shadow-sm"
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{full_name}</h1>
                <Badge status={verification_status} />
                {isOwner && (
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Your Profile
                  </span>
                )}
              </div>

              {/* Rating and Reviews Counter */}
              <div className="flex items-center gap-2">
                <Rating value={average_rating} showValue size="md" />
                <span className="text-xs text-slate-500 font-medium">
                  ({total_reviews} client reviews)
                </span>
              </div>

              {/* Details Tags */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                {user_city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {user_city}, {user_district}
                  </span>
                )}
                {experience_years > 0 && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {experience_years} years verified experience
                  </span>
                )}
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {completed_jobs} completed jobs
                </span>
              </div>
            </div>
          </div>

          {/* Action Button: Owner / Active Booking / Normal Book Now */}
          <div className="w-full md:w-auto">
            {isOwner ? (
              <Link to="/provider-dashboard" className="w-full md:w-auto block">
                <Button variant="secondary" size="lg" className="w-full md:w-auto px-8 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold" icon={Briefcase}>
                  Provider Dashboard
                </Button>
              </Link>
            ) : hasActiveBooking ? (
              <Link to={`/bookings/${activeBooking?.id}`} className="w-full md:w-auto block">
                <Button variant="secondary" size="lg" className="w-full md:w-auto px-8 bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 font-bold" icon={Clock}>
                  Active Job ({activeBooking?.status})
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="lg"
                className="w-full md:w-auto px-8 shadow-md"
                onClick={() => {
                  setSelectedServiceId(services[0]?.id || null);
                  setIsBookingModalOpen(true);
                }}
                icon={Sparkles}
              >
                Book Service
              </Button>
            )}
          </div>
        </div>

        {/* Bio */}
        {bio && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              About Professional
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed max-w-4xl">{bio}</p>
          </div>
        )}
      </div>

      {/* 2. SERVICES & PRICING LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Services Offered Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Services & Pricing</h2>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                {services.length} Available
              </span>
            </div>

            {services.length === 0 ? (
              <p className="text-xs text-slate-400">No active service offerings listed yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-card transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">{service.title}</h4>
                        {service.category_name && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                            {service.category_name}
                          </span>
                        )}
                      </div>
                      {service.description && (
                        <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                          {service.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 sm:flex-col sm:items-end flex-shrink-0 w-full sm:w-auto justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200/60">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          {service.pricing_type?.replace('_', ' ')}
                        </span>
                        <span className="text-lg font-black text-indigo-600">
                          {formatCurrency(service.starting_price)}
                        </span>
                      </div>

                      {isOwner ? (
                        <Link to="/manage-services">
                          <Button variant="outline" size="sm" className="text-xs">
                            Edit Service
                          </Button>
                        </Link>
                      ) : hasActiveBooking ? (
                        <Link to={`/bookings/${activeBooking?.id}`}>
                          <Button variant="outline" size="sm" className="text-xs bg-amber-50 text-amber-900 border-amber-200">
                            Active Job
                          </Button>
                        </Link>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedServiceId(service.id);
                            setIsBookingModalOpen(true);
                          }}
                        >
                          Book This
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. REVIEWS & RATINGS */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified feedback from completed service appointments
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-slate-900">{average_rating} / 5</div>
                <Rating value={average_rating} size="sm" />
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No reviews yet. Be the first to book and review {full_name}!
              </div>
            ) : (
              <div className="space-y-4 divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                          {rev.customer_name?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-slate-900">{rev.customer_name}</h5>
                          <span className="text-[10px] text-slate-400">{formatDate(rev.created_at)}</span>
                        </div>
                      </div>
                      <Rating value={rev.rating} size="sm" />
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-slate-600 leading-relaxed pl-10">
                        "{rev.comment}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info: Availability & Service Areas */}
        <div className="space-y-6">
          {/* Weekly Availability */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">Weekly Working Hours</h3>
            </div>

            <div className="space-y-2 text-xs">
              {DAYS_OF_WEEK.map((day) => {
                const slot = availability.find((a) => a.day_of_week === day.value);
                const isAvail = slot ? slot.is_available : false;

                return (
                  <div
                    key={day.value}
                    className={`flex items-center justify-between py-1.5 px-2.5 rounded-xl ${
                      isAvail ? 'bg-slate-50 text-slate-800' : 'text-slate-400 opacity-60'
                    }`}
                  >
                    <span className="font-semibold">{day.label}</span>
                    <span className="font-mono text-[11px]">
                      {isAvail && slot ? `${slot.start_time?.slice(0, 5)} - ${slot.end_time?.slice(0, 5)}` : 'Closed'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Service Area Coverage */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">Service Coverage Areas</h3>
            </div>

            {service_area ? (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 block mb-1">Serving District / Localities:</span>
                <span className="font-semibold text-slate-800">{service_area}</span>
              </div>
            ) : service_areas.length === 0 ? (
              <p className="text-xs text-slate-400">Serves {user_city || user_district || 'general local area'}.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {service_areas.map((area, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="font-bold text-slate-800">{area.city}</div>
                    {area.area_name && (
                      <div className="text-slate-500 text-[11px] mt-0.5">{area.area_name}</div>
                    )}
                    {area.radius_km && (
                      <span className="text-[10px] text-indigo-600 font-semibold block mt-1">
                        Up to {area.radius_km} km radius
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Drawer / Modal */}
      <Modal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        title={`Book ${full_name}`}
        maxWidth="max-w-2xl"
      >
        <BookingForm
          provider={provider}
          defaultServiceId={selectedServiceId}
          onCancel={() => setIsBookingModalOpen(false)}
          onSuccess={(newBooking) => {
            setIsBookingModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
};
