import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Zap,
  Award,
} from 'lucide-react';
import { Button } from '../common/Button.jsx';

const SLIDES = [
  {
    id: 1,
    image:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1600&auto=format&fit=crop&q=80',
    badge: 'Verified & Certified Specialists',
    badgeIcon: ShieldCheck,
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    title: 'Book Certified Local Experts For Any Home & Tech Job',
    description:
      'From emergency electrical and plumbing repairs to AC servicing and deep cleaning — hire verified professionals with guaranteed transparent pricing.',
    ctaText: 'Explore Verified Pros',
    ctaAction: 'scroll',
    stats: [
      { label: 'Verified Pros', val: '100% ID Checked' },
      { label: 'Instant Booking', val: 'Direct Scheduling' },
      { label: 'Client Ratings', val: '4.8+ Avg Rating' },
    ],
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=1600&auto=format&fit=crop&q=80',
    badge: 'Transparent & Fair Pricing',
    badgeIcon: Zap,
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    title: 'Zero Hidden Charges, Guaranteed Upfront Pricing',
    description:
      'Get clear starting rates, verified problem assessments, and direct communication with technicians before your job begins.',
    ctaText: 'Browse Top Rated',
    ctaAction: 'scroll',
    stats: [
      { label: 'Upfront Pricing', val: 'Starting from Rs. 500' },
      { label: 'No Hidden Fees', val: 'Direct Hire' },
      { label: 'Customer Trust', val: 'Safe & Guaranteed' },
    ],
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=1600&auto=format&fit=crop&q=80',
    badge: 'Earn With SewaSathi',
    badgeIcon: Briefcase,
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    title: 'Are You a Skilled Specialist? Grow Your Business With Us',
    description:
      'Join hundreds of independent plumbers, electricians, technicians, and cleaners. Receive direct booking requests from clients across your district.',
    ctaText: 'Become a Provider Today',
    ctaLink: '/become-provider',
    stats: [
      { label: 'Direct Leads', val: 'Daily Job Requests' },
      { label: 'Digital Profile', val: 'Showcase Reviews' },
      { label: 'Fast Approval', val: 'Within 24 Hours' },
    ],
  },
  {
    id: 4,
    image:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1600&auto=format&fit=crop&q=80',
    badge: 'Strict Safety Standards',
    badgeIcon: Award,
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    title: 'Strict National ID & Trade Certificate Screening',
    description:
      'Every technician on SewaSathi undergoes manual administrative review of citizenship IDs and trade certificates for total peace of mind.',
    ctaText: 'Check Verified Services',
    ctaAction: 'scroll',
    stats: [
      { label: 'NID Screening', val: 'Front & Back Checked' },
      { label: 'Skill Diploma', val: 'Verified Trade Cert' },
      { label: 'Admin Approval', val: 'Manually Reviewed' },
    ],
  },
];

export const FindServicePromoBanner = ({ onExploreClick }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    if (isHovered) return;
    timerRef.current = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered, currentSlide]);

  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-2xl select-none group h-[360px] sm:h-[380px] w-full bg-slate-950"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. LAYERED BACKGROUND IMAGES WITH ULTRA-SMOOTH CROSS-FADE */}
      {SLIDES.map((slide, index) => {
        const isActive = currentSlide === index;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
            />
            {/* Multi-layer dark gradient overlays for high text legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/30" />
            <div className="absolute inset-0 bg-indigo-950/20 backdrop-blur-[0.5px]" />
          </div>
        );
      })}

      {/* 2. ABSOLUTELY POSITIONED SLIDE CONTENTS TO ELIMINATE ANY LAYOUT SHIFTS */}
      {SLIDES.map((slide, index) => {
        const isActive = currentSlide === index;
        const BadgeIcon = slide.badgeIcon || Sparkles;

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 p-7 sm:p-10 text-white flex flex-col justify-between transition-opacity duration-700 ease-in-out ${
              isActive
                ? 'opacity-100 z-10 pointer-events-auto'
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Top Tag & Slide Counter */}
            <div className="flex items-center justify-between">
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold border ${slide.badgeColor} backdrop-blur-md shadow-sm`}
              >
                <BadgeIcon className="w-3.5 h-3.5" />
                <span>{slide.badge}</span>
              </div>

              <span className="text-[11px] font-bold text-slate-300 bg-black/40 border border-white/10 px-3 py-1 rounded-full backdrop-blur-md">
                {currentSlide + 1} / {SLIDES.length}
              </span>
            </div>

            {/* Main Content (Title, Description, Stats) */}
            <div className="my-2 space-y-2.5 max-w-3xl">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                {slide.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed drop-shadow-sm font-medium line-clamp-2 sm:line-clamp-none">
                {slide.description}
              </p>

              {/* Stats Pills */}
              <div className="grid grid-cols-3 gap-2.5 pt-1.5 max-w-lg">
                {slide.stats.map((st, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/70 border border-white/15 p-2.5 rounded-2xl backdrop-blur-md shadow-sm"
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      {st.label}
                    </span>
                    <span className="text-xs font-extrabold text-white truncate block mt-0.5">
                      {st.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Call-To-Action Button */}
            <div className="pt-1">
              {slide.ctaLink ? (
                <Link to={slide.ctaLink}>
                  <Button
                    variant="primary"
                    size="md"
                    className="shadow-xl shadow-indigo-600/40 px-6 font-bold bg-indigo-600 hover:bg-indigo-500 text-white border-0"
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    {slide.ctaText}
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={onExploreClick}
                  className="shadow-xl shadow-indigo-600/40 px-6 font-bold bg-indigo-600 hover:bg-indigo-500 text-white border-0"
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  {slide.ctaText}
                </Button>
              )}
            </div>
          </div>
        );
      })}

      {/* 3. STATIC BOTTOM-RIGHT CAROUSEL CONTROLS */}
      <div className="absolute bottom-6 right-7 sm:right-10 z-20 flex items-center gap-3">
        {/* Dot Indicators */}
        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all duration-500 ${
                currentSlide === i
                  ? 'w-7 bg-indigo-400 shadow-md shadow-indigo-400/50'
                  : 'w-2 bg-white/40 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Prev / Next Buttons */}
        <div className="flex items-center gap-1.5 ml-2">
          <button
            type="button"
            onClick={prevSlide}
            className="p-2 rounded-xl bg-black/40 hover:bg-black/70 border border-white/10 text-white backdrop-blur-md transition-all focus:outline-none hover:scale-105 active:scale-95"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="p-2 rounded-xl bg-black/40 hover:bg-black/70 border border-white/10 text-white backdrop-blur-md transition-all focus:outline-none hover:scale-105 active:scale-95"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FindServicePromoBanner;
