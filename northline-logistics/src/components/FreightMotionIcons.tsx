import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Animated picture-icon: High-speed semi truck with Electric Cyan + High-Energy Blue livery
 */
export const TruckSpeedPictureIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="nlTruckBlue" x1="12" y1="16" x2="56" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#00D4FF" />
        <stop offset="100%" stopColor="#0047FF" />
      </linearGradient>
      <linearGradient id="nlTrailerIce" x1="10" y1="18" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="100%" stopColor="#7DD3FC" />
      </linearGradient>
    </defs>

    {/* Animated Speed Streaks */}
    <line x1="6" y1="24" x2="17" y2="24" stroke="#00D8FF" strokeWidth="2.2" strokeLinecap="round" className="nl-icon-streak-1" />
    <line x1="3" y1="31" x2="15" y2="31" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" className="nl-icon-streak-2" />
    <line x1="7" y1="38" x2="17" y2="38" stroke="#0066FF" strokeWidth="1.8" strokeLinecap="round" className="nl-icon-streak-3" />

    {/* Semi Trailer + Cab */}
    <g className="nl-icon-truck-glide">
      <rect x="17" y="20" width="24" height="19" rx="2.5" fill="url(#nlTrailerIce)" fillOpacity="0.2" stroke="#BAE6FD" strokeWidth="1.8" />
      <line x1="21" y1="26" x2="36" y2="26" stroke="#00D8FF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="21" y1="31" x2="33" y2="31" stroke="#7DD3FC" strokeWidth="1.4" strokeLinecap="round" />
      {/* Tractor Cab */}
      <path
        d="M41 25H49.5C51.2 25 52.6 26.1 53.1 27.7L55 33.5V39H41V25Z"
        fill="url(#nlTruckBlue)"
        stroke="#E0F2FE"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Cab Windshield */}
      <path d="M44 27.5H49.8L51.5 32.5H44V27.5Z" fill="#040B1A" fillOpacity="0.88" />
      {/* Wheels */}
      <circle cx="24" cy="42" r="4" fill="#040B1A" stroke="#00D8FF" strokeWidth="2" />
      <circle cx="48" cy="42" r="4" fill="#040B1A" stroke="#00D8FF" strokeWidth="2" />
      <circle cx="24" cy="42" r="1.2" fill="#E0F2FE" />
      <circle cx="48" cy="42" r="1.2" fill="#E0F2FE" />
    </g>
  </svg>
);

/**
 * Animated picture-icon: Precision delivery chronometer in Cyan & Funnel Blue
 */
export const OnTimeClockPictureIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Stopwatch Crown & Arc */}
    <rect x="28" y="10" width="8" height="3.5" rx="1.2" fill="#00D8FF" />
    <circle
      cx="32"
      cy="34"
      r="17"
      fill="#040B1A"
      fillOpacity="0.72"
      stroke="#BAE6FD"
      strokeWidth="1.8"
    />
    {/* Animated Progress Arc */}
    <circle
      cx="32"
      cy="34"
      r="17"
      stroke="#0066FF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeDasharray="82 110"
      className="nl-icon-arc-spin"
    />

    {/* Clock Hands */}
    <line x1="32" y1="34" x2="32" y2="23" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
    <line
      x1="32"
      y1="34"
      x2="40"
      y2="30"
      stroke="#00D8FF"
      strokeWidth="2"
      strokeLinecap="round"
      className="nl-icon-clock-hand"
    />
    <circle cx="32" cy="34" r="2.2" fill="#00D8FF" />

    {/* Verified Badge */}
    <circle cx="46" cy="46" r="8" fill="#0047FF" stroke="#00D8FF" strokeWidth="1.5" />
    <path d="M42.5 46L45 48.5L49.8 43.5" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Animated picture-icon: Geographic location pin with Cyan/Blue ripple & hub grid
 */
export const RegionsLocationPictureIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Ground Horizon Ellipses */}
    <ellipse cx="32" cy="46" rx="16" ry="5" stroke="#BAE6FD" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="3 3" />
    <ellipse cx="32" cy="46" rx="9" ry="3" fill="#00D8FF" fillOpacity="0.28" className="nl-icon-pulse-soft" />

    {/* Floating Pin */}
    <g className="nl-icon-float">
      <path
        d="M32 13C24.27 13 18 19.27 18 27C18 36.25 29.4 45.1 31.3 46.5C31.72 46.8 32.28 46.8 32.7 46.5C34.6 45.1 46 36.25 46 27C46 19.27 39.73 13 32 13Z"
        fill="#0047FF"
        fillOpacity="0.45"
        stroke="#00D8FF"
        strokeWidth="2"
      />
      <circle cx="32" cy="27" r="5.5" fill="#00D8FF" />
      <circle cx="32" cy="27" r="2.2" fill="#040B1A" />
    </g>
  </svg>
);

/**
 * Animated picture-icon: Fleet shield & interstate highway lane emblem
 */
export const FleetShieldPictureIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 12L48 18.5V31.5C48 41.8 41.2 49.6 32 52.5C22.8 49.6 16 41.8 16 31.5V18.5L32 12Z"
      fill="#0026B8"
      fillOpacity="0.58"
      stroke="#00D8FF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Interstate Highway Lanes Inside Shield */}
    <path d="M25 41L29.5 23H34.5L39 41" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="32" y1="25" x2="32" y2="29" stroke="#00D8FF" strokeWidth="2" strokeLinecap="round" />
    <line x1="32" y1="33" x2="32" y2="39" stroke="#00D8FF" strokeWidth="2" strokeLinecap="round" />
    <circle cx="46" cy="20" r="3" fill="#00D8FF" className="nl-icon-pulse-soft" />
  </svg>
);
