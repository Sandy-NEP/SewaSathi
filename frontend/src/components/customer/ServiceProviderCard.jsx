import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, CheckCircle, ArrowRight, Star, Briefcase, User, Clock } from 'lucide-react';
import { Rating } from '../common/Rating.jsx';
import { Button } from '../common/Button.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useCheckActiveBookingQuery } from '../../redux/api/bookingApi.js';

export const ServiceProviderCard = ({ provider }) => {
  const { user, isAuthenticated } = useAuth();
  const {
    id,
    user_id,
    full_name,
    profile_image_path,
    bio,
    experience_years,
    average_rating,
    total_reviews,
    completed_jobs,
    user_city,
    min_starting_price,
    verification_status,
  } = provider;

  const isOwnProfile = Boolean(isAuthenticated && user?.id && user_id === user.id);
  const { data: activeBookingData } = useCheckActiveBookingQuery(id, {
    skip: !isAuthenticated || isOwnProfile,
  });
  const hasActiveBooking = Boolean(activeBookingData?.data?.hasActiveBooking);
  const activeBooking = activeBookingData?.data?.activeBooking;

  const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
      <div>
        {/* Top Header: Avatar, Name, Verification */}
        <div className="flex items-start gap-3.5 mb-4">
          <div className="relative">
            <img
              src={profile_image_path || defaultAvatar}
              alt={full_name}
              className="w-14 h-14 rounded-2xl object-cover border border-slate-100 bg-slate-50"
              onError={(e) => {
                e.target.src = defaultAvatar;
              }}
            />
            {verification_status === 'approved' && (
              <div
                title="Verified Professional"
                className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 ring-2 ring-white"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                {full_name}
              </h3>
              {isOwnProfile && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  You (Provider)
                </span>
              )}
              {hasActiveBooking && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Active Booking
                </span>
              )}
            </div>

            {/* Rating & reviews */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <Rating value={average_rating} showValue size="sm" />
              <span className="text-xs text-slate-400">({total_reviews} reviews)</span>
            </div>

            {/* Location & Experience */}
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
              {user_city && (
                <span className="flex items-center gap-0.5 truncate">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {user_city}
                </span>
              )}
              {experience_years > 0 && (
                <span className="flex items-center gap-0.5">
                  <Briefcase className="w-3 h-3 text-slate-400" />
                  {experience_years} yrs exp
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bio preview */}
        {bio && (
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {bio}
          </p>
        )}

        {/* Key Metrics / Highlights */}
        <div className="flex items-center justify-between py-2.5 px-3.5 rounded-2xl bg-slate-50 border border-slate-100/80 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span className="font-semibold">{completed_jobs}</span> jobs done
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Starts from</span>
            <span className="text-sm font-extrabold text-indigo-600">
              {formatCurrency(min_starting_price || 450)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
        {isOwnProfile ? (
          <>
            <Link to={`/providers/${id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full">
                View Profile
              </Button>
            </Link>
            <Link to="/provider-dashboard" className="flex-1">
              <Button variant="secondary" size="sm" className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold">
                Dashboard
              </Button>
            </Link>
          </>
        ) : hasActiveBooking ? (
          <>
            <Link to={`/providers/${id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full">
                View Details
              </Button>
            </Link>
            <Link to={`/bookings/${activeBooking?.id}`} className="flex-1">
              <Button variant="secondary" size="sm" className="w-full bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 font-bold" icon={Clock}>
                Active ({activeBooking?.status})
              </Button>
            </Link>
          </>
        ) : (
          <>
            <Link to={`/providers/${id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full">
                View Details
              </Button>
            </Link>
            <Link to={`/providers/${id}?book=true`} className="flex-1">
              <Button variant="primary" size="sm" className="w-full" icon={ArrowRight} iconPosition="right">
                Book Now
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
};
