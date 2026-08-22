import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGetCategoriesQuery } from '../redux/api/serviceApi.js';
import { useSearchProvidersQuery } from '../redux/api/providerApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { SearchBar } from '../components/common/SearchBar.jsx';
import { ServiceProviderCard } from '../components/customer/ServiceProviderCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Loader } from '../components/common/Loader.jsx';
import {
  Wrench,
  Zap,
  Hammer,
  Laptop,
  Fan,
  Smartphone,
  Paintbrush,
  Camera,
  GraduationCap,
  Sparkles,
  Car,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ThumbsUp,
  ArrowRight,
  Star,
  Users,
} from 'lucide-react';

const CATEGORY_ICONS = {
  Plumber: Wrench,
  Electrician: Zap,
  Carpenter: Hammer,
  'Computer Technician': Laptop,
  'AC Repairer': Fan,
  'Mobile Repairer': Smartphone,
  Painter: Paintbrush,
  Photographer: Camera,
  Tutor: GraduationCap,
  Cleaner: Sparkles,
  Mechanic: Car,
};

export const Home = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isApprovedProvider, isProvider } = useAuth();
  const isUserProvider = Boolean(isApprovedProvider || isProvider || user?.role === 'provider');
  const { data: catData, isLoading: catLoading } = useGetCategoriesQuery();
  const { data: providersData, isLoading: provLoading } = useSearchProvidersQuery({ limit: 6 });

  const categories = catData?.data || [];
  const rawProviders = providersData?.data?.providers || [];
  const featuredProviders = rawProviders
    .filter((p) => !isAuthenticated || !user?.id || p.user_id !== user.id)
    .slice(0, 4);

  const handleSearch = ({ search, city }) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (city) params.append('city', city);
    navigate(`/find-service?${params.toString()}`);
  };

  return (
    <div className="space-y-12 sm:space-y-14 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-10 pb-8 sm:pb-10 overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            {/* Top Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/80 text-indigo-800 text-xs font-extrabold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Verified Home & Professional Services</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Book Trusted Local Experts For <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-500">Any Job</span>
            </h1>

            {/* Subhead */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              From emergency plumbing and circuit repairs to custom carpentry and home cleaning — hire verified professionals with guaranteed transparent pricing.
            </p>

            {/* Search Bar */}
            <div className="pt-2 max-w-2xl mx-auto">
              <SearchBar onSearch={handleSearch} />
            </div>

            {/* Popular Searches Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Popular:</span>
              {['Plumber', 'Electrician', 'AC Repairer', 'Carpenter', 'Computer Technician'].map((p) => (
                <Link
                  key={p}
                  to={`/find-service?category=${p.toLowerCase().replace(' ', '-')}`}
                  className="bg-white border border-slate-200 px-3 py-1 rounded-full text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-2xs"
                >
                  {p}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 11 SERVICE CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
              Explore Our Marketplace
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              What service do you need?
            </h2>
          </div>
          <Link to="/find-service">
            <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="right">
              View all services
            </Button>
          </Link>
        </div>

        {catLoading ? (
          <Loader size="md" message="Loading categories..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || Wrench;
              return (
                <Link
                  key={cat.id}
                  to={`/find-service?category=${cat.slug}`}
                  className="group bg-white rounded-3xl p-5 border border-slate-100 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col items-center text-center hover:-translate-y-1"
                >
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-slate-400 mt-1">
                    {cat.provider_count || 'Verified'} Experts
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. FEATURED TOP-RATED PROVIDERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
              Trusted Professionals
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Top-Rated Verified Providers
            </h2>
          </div>
          <Link to="/find-service">
            <Button variant="outline" size="sm" icon={ArrowRight} iconPosition="right">
              Explore All Professionals
            </Button>
          </Link>
        </div>

        {provLoading ? (
          <Loader size="md" message="Loading verified providers..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProviders.map((provider) => (
              <ServiceProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW THE PLATFORM WORKS */}
      <section className="bg-slate-900 text-white py-20 rounded-3xl mx-4 sm:mx-8 lg:mx-auto max-w-7xl p-8 sm:p-16 relative overflow-hidden">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            Simple & Transparent
          </span>
          <h2 className="text-3xl sm:text-4xl font-black mt-2 text-white">
            How SewaSathi Works
          </h2>
          <p className="text-slate-400 text-sm mt-3">
            Getting your repairs done is as easy as 1-2-3. No hidden fees or unverified handymen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center font-black text-lg border border-indigo-500/30">
              01
            </div>
            <h3 className="text-lg font-bold text-white">1. Find Your Professional</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Search by service category, city area, price model, and ratings from completed customer jobs.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center font-black text-lg border border-indigo-500/30">
              02
            </div>
            <h3 className="text-lg font-bold text-white">2. Describe & Schedule</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Describe your issue, attach problem photos, select your location, and pick a convenient date & time slot.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center font-black text-lg border border-indigo-500/30">
              03
            </div>
            <h3 className="text-lg font-bold text-white">3. Job Done & Honest Review</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The verified pro arrives, completes the work, and you leave a genuine rating to help the community.
            </p>
          </div>
        </div>
      </section>

      {/* 5. TRUST, SAFETY & VERIFICATION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-1 ${!isUserProvider ? 'lg:grid-cols-2' : 'max-w-4xl mx-auto'} gap-12 items-center`}>
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Strict Trust & Verification</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Safety, Credentials & Reputation Built On Real Jobs
            </h2>

            <p className="text-sm text-slate-600 leading-relaxed">
              We vet every service provider before they can accept bookings. Identity cards, trade certificates, and past experience are strictly checked by our moderation team.
            </p>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">National ID & Trade Certification Vetting</h4>
                  <p className="text-xs text-slate-500">Government identity and professional certifications are verified.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Zero Fake Reviews</h4>
                  <p className="text-xs text-slate-500">Reviews are strictly permitted only after a confirmed booking is completed.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Dual Account Architecture</h4>
                  <p className="text-xs text-slate-500">Any user can hire professionals and offer their own verified skills using one single account.</p>
                </div>
              </div>
            </div>
          </div>

          {!isUserProvider && (
            <div className="bg-gradient-to-tr from-indigo-600 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl space-y-6">
              <h3 className="text-2xl font-black text-white">Join Our Provider Network</h3>
              <p className="text-indigo-100 text-sm leading-relaxed">
                Are you a skilled electrician, plumber, technician, or tutor? Grow your client base, set your own rates, and receive direct booking requests in your city.
              </p>
              <div className="pt-2">
                <Link to="/become-provider">
                  <Button variant="secondary" size="lg" className="bg-white text-slate-900 hover:bg-slate-100 shadow-md font-bold" icon={ArrowRight} iconPosition="right">
                    Apply as a Provider
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
