import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Pure SVG Logo Icon for SewaSathi
 * Features the signature House, Cleaning Gear (Broom & Duster), 
 * and dynamic 3D Aqua Swirl Ribbon.
 */
export const LogoIcon = ({ className = 'w-10 h-10', variant = 'badge' }) => {
  const isBadge = variant === 'badge';

  return (
    <svg
      viewBox="0 0 512 512"
      className={`${className} flex-shrink-0 transition-transform duration-300`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SewaSathi Logo"
    >
      <defs>
        {/* Background Squircle Gradient */}
        <linearGradient id="hpBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>

        {/* Roof Gradient */}
        <linearGradient id="hpRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="50%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        {/* Roof Highlight Ridge */}
        <linearGradient id="hpRoofHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>

        {/* House Wall Gradient */}
        <linearGradient id="hpWallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        {/* Window Glass Gradient */}
        <linearGradient id="hpGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="40%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Front Door Gradient */}
        <linearGradient id="hpDoorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        {/* Wood Handles Gradient */}
        <linearGradient id="hpWoodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="80%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Swirl 3D Ring Main Gradient */}
        <linearGradient id="hpSwirlGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="25%" stopColor="#00D2FF" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="80%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        {/* Swirl Inner Rim Glow */}
        <linearGradient id="hpSwirlRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#A5F3FC" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.3" />
        </linearGradient>

        {/* Swirl Ambient Shadow */}
        <linearGradient id="hpSwirlShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* Optional Outer Squircle Card */}
      {isBadge && (
        <>
          <rect
            x="24"
            y="24"
            width="464"
            height="464"
            rx="108"
            fill="url(#hpBgGrad)"
            stroke="#CBD5E1"
            strokeWidth="3.5"
          />
          <rect
            x="28"
            y="28"
            width="456"
            height="456"
            rx="104"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeOpacity="0.9"
          />
        </>
      )}

      {/* LAYER 1: BACK ELEMENTS (BEHIND HOUSE) */}
      <g transform="rotate(-15 195 285)">
        <rect x="190" y="160" width="12" height="30" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
        <circle cx="196" cy="164" r="2.5" fill="#FFFFFF" opacity="0.6" />
        <rect x="193" y="190" width="6" height="155" rx="3" fill="url(#hpWoodGrad)" stroke="#92400E" strokeWidth="1.5" />
        <line x1="194.5" y1="190" x2="194.5" y2="345" stroke="#FEF08A" strokeWidth="1" opacity="0.6" />
      </g>

      <g transform="rotate(15 318 285)">
        <rect x="312" y="152" width="12" height="32" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
        <circle cx="318" cy="156" r="2.5" fill="#FFFFFF" opacity="0.6" />
        <rect x="315" y="184" width="6" height="160" rx="3" fill="url(#hpWoodGrad)" stroke="#92400E" strokeWidth="1.5" />
        <line x1="316.5" y1="184" x2="316.5" y2="344" stroke="#FEF08A" strokeWidth="1" opacity="0.6" />
      </g>

      {/* Back Swirl Arc */}
      <path
        d="M 376 300 C 400 280, 408 240, 390 205 C 375 175, 340 160, 305 162"
        fill="none"
        stroke="url(#hpSwirlGrad)"
        strokeWidth="22"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* LAYER 2: HOUSE STRUCTURE */}
      <g>
        {/* Chimney */}
        <rect x="206" y="132" width="28" height="52" rx="3" fill="#CBD5E1" stroke="#1E3A8A" strokeWidth="3.5" />
        <rect x="202" y="126" width="36" height="10" rx="3" fill="#94A3B8" stroke="#1E3A8A" strokeWidth="3.5" />
        <line x1="210" y1="144" x2="230" y2="144" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />

        {/* House Walls */}
        <path
          d="M 196 200 L 316 200 L 316 350 L 196 350 Z"
          fill="url(#hpWallGrad)"
          stroke="#1E3A8A"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Attic Gable */}
        <path
          d="M 256 128 L 334 200 L 178 200 Z"
          fill="url(#hpWallGrad)"
          stroke="#1E3A8A"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Roof Fascia */}
        <path
          d="M 256 118 L 348 204 L 338 214 L 256 138 L 174 214 L 164 204 Z"
          fill="url(#hpRoofGrad)"
          stroke="#1E3A8A"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Roof Highlight Ridge */}
        <path d="M 256 124 L 340 202" stroke="url(#hpRoofHighlight)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 256 124 L 172 202" stroke="url(#hpRoofHighlight)" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="256" cy="120" r="4.5" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.5" />

        {/* WINDOW 1: Upper Left */}
        <g transform="translate(208, 214)">
          <rect x="0" y="0" width="34" height="34" rx="4" fill="#1E3A8A" />
          <rect x="2" y="2" width="30" height="30" rx="3" fill="#0F172A" />
          <rect x="4" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="4" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <path d="M 5 13 L 13 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 13 L 28 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 5 28 L 13 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 28 L 28 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <rect x="-2" y="32" width="38" height="4" rx="1.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.5" />
        </g>

        {/* WINDOW 2: Upper Right */}
        <g transform="translate(270, 214)">
          <rect x="0" y="0" width="34" height="34" rx="4" fill="#1E3A8A" />
          <rect x="2" y="2" width="30" height="30" rx="3" fill="#0F172A" />
          <rect x="4" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="4" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <path d="M 5 13 L 13 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 13 L 28 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 5 28 L 13 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 28 L 28 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <rect x="-2" y="32" width="38" height="4" rx="1.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.5" />
        </g>

        {/* WINDOW 3: Lower Left */}
        <g transform="translate(208, 280)">
          <rect x="0" y="0" width="34" height="34" rx="4" fill="#1E3A8A" />
          <rect x="2" y="2" width="30" height="30" rx="3" fill="#0F172A" />
          <rect x="4" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="4" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="4" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <rect x="19" y="19" width="11" height="11" rx="2" fill="url(#hpGlassGrad)" />
          <path d="M 5 13 L 13 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 13 L 28 5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 5 28 L 13 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M 20 28 L 28 20" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <rect x="-2" y="32" width="38" height="4" rx="1.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.5" />
        </g>

        {/* ENTRANCE PORCH & DOOR */}
        <g>
          <path
            d="M 264 256 L 318 256 L 324 266 L 258 266 Z"
            fill="url(#hpRoofGrad)"
            stroke="#1E3A8A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 260 264 L 322 264" stroke="#60A5FA" strokeWidth="2" />
          <rect x="264" y="266" width="6" height="82" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="312" y="266" width="6" height="82" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="270" y="268" width="42" height="80" rx="3" fill="#1E3A8A" />
          <rect x="273" y="271" width="17" height="74" rx="2" fill="url(#hpDoorGrad)" />
          <rect x="292" y="271" width="17" height="74" rx="2" fill="url(#hpDoorGrad)" />
          <rect x="275" y="275" width="13" height="30" rx="2" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="275" y="310" width="13" height="30" rx="2" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="294" y="275" width="13" height="30" rx="2" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="294" y="310" width="13" height="30" rx="2" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
          <line x1="291" y1="271" x2="291" y2="345" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="287" y="306" width="2" height="8" rx="1" fill="#FEF08A" stroke="#B45309" strokeWidth="1" />
          <rect x="293" y="306" width="2" height="8" rx="1" fill="#FEF08A" stroke="#B45309" strokeWidth="1" />
          <rect x="260" y="348" width="62" height="6" rx="2" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="254" y="354" width="74" height="6" rx="2" fill="#CBD5E1" stroke="#1E3A8A" strokeWidth="2.5" />
        </g>
      </g>

      {/* LAYER 3: TOOL HEADS */}
      <g transform="rotate(-15 195 285)">
        <path d="M 188 344 L 204 344 L 208 354 L 184 354 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="170" y="354" width="52" height="14" rx="3" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="2.5" />
        <path d="M 172 368 L 220 368 L 222 378 L 170 378 Z" fill="#94A3B8" stroke="#1E3A8A" strokeWidth="2" />
        <line x1="178" y1="368" x2="177" y2="377" stroke="#64748B" strokeWidth="1.5" />
        <line x1="186" y1="368" x2="185" y2="377" stroke="#64748B" strokeWidth="1.5" />
        <line x1="196" y1="368" x2="196" y2="377" stroke="#64748B" strokeWidth="1.5" />
        <line x1="206" y1="368" x2="207" y2="377" stroke="#64748B" strokeWidth="1.5" />
        <line x1="214" y1="368" x2="215" y2="377" stroke="#64748B" strokeWidth="1.5" />
      </g>

      <g transform="rotate(15 318 285)">
        <rect x="312" y="338" width="12" height="8" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
        <path
          d="M 304 346 C 300 360, 298 376, 298 386 C 310 384, 326 384, 338 386 C 338 376, 336 360, 332 346 Z"
          fill="#334155"
          stroke="#1E3A8A"
          strokeWidth="2.5"
        />
        <path d="M 308 348 C 305 362, 304 374, 304 384" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <path d="M 314 348 C 314 362, 314 374, 314 384" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <path d="M 320 348 C 320 362, 320 374, 320 384" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <path d="M 326 348 C 327 362, 328 374, 328 384" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* LAYER 4: 3D DYNAMIC CLEAN FRESH SWIRL RING */}
      <path
        d="M 128 360 C 130 405, 200 435, 275 430 C 350 425, 410 385, 420 340 C 418 358, 350 442, 260 442 C 180 442, 126 395, 128 360 Z"
        fill="url(#hpSwirlShadow)"
      />
      <path
        d="M 126 352 C 120 408, 195 440, 280 432 C 365 424, 422 376, 424 330 C 426 300, 410 286, 396 286 C 385 286, 380 298, 384 316 C 388 348, 344 394, 274 402 C 204 410, 154 382, 152 342 C 150 318, 168 296, 185 284 C 172 284, 130 310, 126 352 Z"
        fill="url(#hpSwirlGrad)"
        stroke="#0284C7"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M 134 354 C 130 398, 198 428, 276 422 C 354 416, 408 372, 412 334 C 404 362, 350 404, 276 410 C 202 416, 150 392, 142 358 Z"
        fill="#00D2FF"
        opacity="0.85"
      />
      <path
        d="M 148 358 C 146 388, 202 416, 276 412 C 350 408, 398 368, 404 336"
        fill="none"
        stroke="url(#hpSwirlRim)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M 170 376 C 205 398, 252 405, 305 400"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* LAYER 5: CLEAN SPARKLES */}
      <g transform="translate(382, 192) scale(1.1)">
        <path d="M 0 -16 Q 0 0 16 0 Q 0 0 0 16 Q 0 0 -16 0 Q 0 0 0 -16 Z" fill="#38BDF8" />
        <path d="M 0 -11 Q 0 0 11 0 Q 0 0 0 11 Q 0 0 -11 0 Q 0 0 0 -11 Z" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="2.5" fill="#FFFFFF" />
      </g>

      <g transform="translate(132, 290) scale(0.85)">
        <path d="M 0 -14 Q 0 0 14 0 Q 0 0 0 14 Q 0 0 -14 0 Q 0 0 0 -14 Z" fill="#00D2FF" />
        <path d="M 0 -9 Q 0 0 9 0 Q 0 0 0 9 Q 0 0 -9 0 Q 0 0 0 -9 Z" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
      </g>

      <g transform="translate(398, 360) scale(0.75)">
        <path d="M 0 -12 Q 0 0 12 0 Q 0 0 0 12 Q 0 0 -12 0 Q 0 0 0 -12 Z" fill="#38BDF8" />
        <path d="M 0 -8 Q 0 0 8 0 Q 0 0 0 8 Q 0 0 -8 0 Q 0 0 0 -8 Z" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
      </g>

      <g transform="translate(295, 120) scale(0.55)">
        <path d="M 0 -12 Q 0 0 12 0 Q 0 0 0 12 Q 0 0 -12 0 Q 0 0 0 -12 Z" fill="#60A5FA" />
        <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/**
 * Full Brand Logo Component with Typography and Subtext options
 */
export const Logo = ({
  to = '/',
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  variant = 'badge',
  showText = true,
  theme = 'light', // 'light' | 'dark'
  subtext = 'Local Service Platform',
  className = '',
}) => {
  const sizeMap = {
    sm: {
      icon: 'w-8 h-8',
      text: 'text-lg',
      sub: 'text-[9px]',
    },
    md: {
      icon: 'w-10 h-10',
      text: 'text-xl',
      sub: 'text-[10px]',
    },
    lg: {
      icon: 'w-12 h-12',
      text: 'text-2xl',
      sub: 'text-[11px]',
    },
    xl: {
      icon: 'w-16 h-16',
      text: 'text-3xl',
      sub: 'text-xs',
    },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const isDark = theme === 'dark';

  const content = (
    <div className={`flex items-center gap-2.5 group select-none ${className}`}>
      <div className="relative transform group-hover:scale-105 group-hover:-rotate-1 transition-all duration-300 drop-shadow-sm">
        <LogoIcon className={currentSize.icon} variant={variant} />
      </div>

      {showText && (
        <div className="flex flex-col justify-center">
          <span
            className={`font-black tracking-tight leading-none ${currentSize.text} ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Sewa
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500">
              Sathi
            </span>
          </span>
          {subtext && (
            <span
              className={`uppercase font-bold tracking-widest leading-none mt-1 ${currentSize.sub} ${
                isDark ? 'text-slate-400' : 'text-slate-400'
              }`}
            >
              {subtext}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
};
