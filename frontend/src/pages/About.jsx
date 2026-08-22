import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Users,
  Award,
  Clock,
  MapPin,
  Star,
  Zap,
  ArrowRight,
  ChevronRight,
  Lock,
  HeartHandshake,
  Check,
  Layers,
  Briefcase,
  Search,
  Calendar,
  MessageSquare,
  ThumbsUp,
  FileCheck,
} from 'lucide-react';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { useAuth } from '../hooks/useAuth.js';

export const About = () => {
  const { user, isApprovedProvider, isProvider } = useAuth();
  const isUserProvider = Boolean(isApprovedProvider || isProvider || user?.role === 'provider');
  const stats = [
    { label: 'Verified Pros', value: '1,200+', icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed Jobs', value: '18,500+', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Average Rating', value: '4.9 / 5', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Districts Covered', value: '15+', icon: MapPin, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const serviceCategories = [
    {
      title: 'Plumbing & Drainage',
      desc: 'Leak detection, pipe repairs, bathroom installations, geyser servicing, and clogged drain unblocking.',
      icon: '🔧',
      slug: 'plumber',
      highlight: 'Emergency 24/7 Available',
    },
    {
      title: 'Electrical & Power',
      desc: 'Wiring installations, short circuit diagnostics, switchboards, lighting fixtures, and circuit breakers.',
      icon: '⚡',
      slug: 'electrician',
      highlight: 'Certified Electricians',
    },
    {
      title: 'Carpentry & Woodwork',
      desc: 'Custom furniture repair, door/window frame fixing, lock installations, and modular cabinetry.',
      icon: '🪚',
      slug: 'carpenter',
      highlight: 'Precision Craftsmanship',
    },
    {
      title: 'AC & Refrigeration',
      desc: 'AC gas refill, cooling diagnostics, filter deep-cleaning, thermostat repairs, and seasonal maintenance.',
      icon: '❄️',
      slug: 'ac-repairer',
      highlight: 'Genuine Spare Parts',
    },
    {
      title: 'House Cleaning & Sanitization',
      desc: 'Deep home cleaning, sofa and carpet shampooing, kitchen de-greasing, and post-renovation cleanup.',
      icon: '✨',
      slug: 'cleaner',
      highlight: 'Eco-Friendly Chemicals',
    },
    {
      title: 'Painting & Waterproofing',
      desc: 'Interior/exterior wall painting, dampness sealing, putty finishing, texture coatings, and touch-ups.',
      icon: '🎨',
      slug: 'painter',
      highlight: 'Flawless Finish Guarantee',
    },
    {
      title: 'Computer & Device Repair',
      desc: 'Hardware upgrades, OS installation, motherboard troubleshooting, virus removal, and network setup.',
      icon: '💻',
      slug: 'computer-technician',
      highlight: 'On-site Diagnostics',
    },
    {
      title: 'Vehicle & Appliance Care',
      desc: 'Motorcycle & car servicing, washing machine maintenance, microwave repairs, and general mechanics.',
      icon: '🚗',
      slug: 'mechanic',
      highlight: 'Experienced Mechanics',
    },
  ];

  const coreValues = [
    {
      title: 'Rigorous Verification',
      description: 'Every professional undergoes mandatory government NID verification, certificate evaluation, and background checks before taking jobs.',
      icon: ShieldCheck,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Transparent Pricing',
      description: 'No hidden surprise fees. Clear starting rates, itemized estimates, and final invoice confirmations ensure total financial clarity.',
      icon: Award,
      color: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'Authentic Customer Reviews',
      description: 'Only clients with verified completed bookings can rate and review providers, protecting the community from fake testimonials.',
      icon: Star,
      color: 'from-amber-500 to-orange-500',
    },
    {
      title: 'Community Empowerment',
      description: 'We connect skilled independent technicians directly with nearby clients, creating sustainable livelihoods and local economic growth.',
      icon: HeartHandshake,
      color: 'from-rose-500 to-pink-600',
    },
  ];

  const howItWorksCustomer = [
    {
      step: '01',
      title: 'Browse & Compare',
      desc: 'Search by service category, city, or district. Compare verified ratings, hourly prices, and past customer reviews.',
      icon: Search,
    },
    {
      step: '02',
      title: 'Schedule Booking',
      desc: 'Describe your issue, attach photos, and choose your preferred date and time slot with instant status tracking.',
      icon: Calendar,
    },
    {
      step: '03',
      title: 'Expert Delivery',
      desc: 'The assigned certified professional arrives on time, inspects the problem, and executes the repair with high standards.',
      icon: Wrench,
    },
    {
      step: '04',
      title: 'Rate & Review',
      desc: 'Confirm job completion, settle the agreed payment transparently, and publish your feedback to guide fellow neighbors.',
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 pb-6 sm:pb-8">
      {/* 1. HERO SECTION */}
      <section className="relative pt-16 pb-20 overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100/90 text-indigo-800 text-xs font-extrabold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>About SewaSathi Platform</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Connecting Homes With <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-700">
                Verified Local Craftsmen
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              SewaSathi is the all-in-one local services platform built to eliminate the stress of hiring technicians. We bring trust, background verification, transparent pricing, and instant scheduling to every doorstep.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link to="/find-service">
                <Button variant="primary" size="lg" icon={Search} className="shadow-lg shadow-indigo-200">
                  Find a Service Professional
                </Button>
              </Link>
              <Link to="/become-provider">
                <Button variant="outline" size="lg" icon={Sparkles}>
                  Join as a Provider
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-100/60 flex flex-col items-center text-center space-y-2 hover:-translate-y-1 transition-transform"
                >
                  <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">{stat.value}</div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. OUR STORY & MISSION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Our Vision & Mission</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Making Quality Home Care Safe, Dependable, and Effortless
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Finding a reliable plumber during a midnight pipe burst or an electrician for critical wiring has historically meant asking around or taking chances with unverified contacts. Price gouging, missed appointments, and unverified backgrounds were widespread.
            </p>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              SewaSathi was engineered to solve this fundamentally. By pairing a strict administrative verification pipeline (verifying citizenship cards, vocational certificates, and service track records) with an intuitive real-time booking system, we guarantee peace of mind for clients and dignified, flourishing businesses for technicians.
            </p>

            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-slate-800">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Government NID & identity validation on all approved providers</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-slate-800">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Real reviews linked strictly to verified completed job IDs</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-slate-800">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Transparent starting rates with detailed estimate breakdowns</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-gradient-to-tr from-indigo-900 via-slate-900 to-indigo-950 p-8 sm:p-10 text-white shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold">The SewaSathi Standard</h4>
                    <p className="text-xs text-indigo-200">Guaranteed Quality Assurance</p>
                  </div>
                </div>
                <Badge variant="success">Verified Ecosystem</Badge>
              </div>

              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <p>
                  "Our platform is not just a directory — it is a trust network. When you book on SewaSathi, you know who is entering your home, what they are certified to do, and what the fair cost is before work begins."
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-center">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-xl font-black text-indigo-400">100%</div>
                  <div className="text-[10px] text-slate-300 uppercase font-semibold">Pre-Screened Pros</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-xl font-black text-emerald-400">0%</div>
                  <div className="text-[10px] text-slate-300 uppercase font-semibold">Hidden Booking Fees</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPREHENSIVE SERVICES CATALOG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>What We Offer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Full-Spectrum Services For Home & Office
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            From minor household touch-ups to complex electrical repairs and commercial maintenance, explore our top service categories.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {serviceCategories.map((item, idx) => (
            <Link
              key={idx}
              to={`/find-service?category=${item.slug}`}
              className="group p-6 rounded-3xl bg-white border border-slate-100 hover:border-indigo-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 text-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                    {item.highlight}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                    {item.desc}
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600 group-hover:text-indigo-700">
                <span>Find Providers</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. HOW SEWASATHI WORKS */}
      <section className="bg-slate-900 py-20 text-white rounded-3xl max-w-7xl mx-auto px-6 sm:px-12">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            How SewaSathi Works For You
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Experience smooth end-to-end service from searching to confirmation and final feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {howItWorksCustomer.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-black text-white/15">{step.step}</span>
                </div>

                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CORE PILLARS & VALUES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
            <Award className="w-3.5 h-3.5 text-indigo-600" />
            <span>Our Foundation</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Why Thousands Choose SewaSathi
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Built on core principles of safety, accountability, and empowerment for both clients and providers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreValues.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-100/50 space-y-4 hover:-translate-y-1 transition-transform"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${val.color} text-white flex items-center justify-center shadow-md`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{val.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{val.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. DUAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Customer CTA */}
          <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-black">Need a Service Today?</h3>
              <p className="text-xs text-indigo-100 leading-relaxed">
                Browse our directory of top-rated plumbers, electricians, carpenters, cleaners, and more. Hire with confidence in minutes.
              </p>
            </div>
            <Link to="/find-service">
              <Button variant="secondary" size="md" className="w-full bg-white text-indigo-900 hover:bg-indigo-50 font-bold" icon={ArrowRight}>
                Find Service Professionals
              </Button>
            </Link>
          </div>

          {/* Provider CTA */}
          <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-black">Are You a Skilled Professional?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Grow your business, receive direct client booking requests, set your own service area, and build a verified online reputation.
              </p>
            </div>
            {!isUserProvider ? (
              <Link to="/become-provider">
                <Button variant="primary" size="md" className="w-full font-bold shadow-md shadow-indigo-600/30" icon={ArrowRight}>
                  Apply to Become a Provider
                </Button>
              </Link>
            ) : (
              <Link to="/provider-dashboard">
                <Button variant="primary" size="md" className="w-full font-bold shadow-md shadow-indigo-600/30" icon={ArrowRight}>
                  Go to Provider Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
