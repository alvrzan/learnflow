import React from "react";

export function SunnyMascotSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g stroke="#f59e0b" strokeWidth="4" strokeLinecap="round">
        <line x1="32" y1="5" x2="32" y2="12" />
        <line x1="32" y1="52" x2="32" y2="59" />
        <line x1="5" y1="32" x2="12" y2="32" />
        <line x1="52" y1="32" x2="59" y2="32" />
        <line x1="12.9" y1="12.9" x2="17.9" y2="17.9" />
        <line x1="46.1" y1="46.1" x2="51.1" y2="51.1" />
        <line x1="51.1" y1="12.9" x2="46.1" y2="17.9" />
        <line x1="17.9" y1="46.1" x2="12.9" y2="51.1" />
      </g>
      <circle cx="32" cy="32" r="17" fill="#facc15" stroke="#d97706" strokeWidth="2.5" />
      <circle cx="26" cy="29" r="2.2" fill="#451a03" />
      <circle cx="38" cy="29" r="2.2" fill="#451a03" />
      <ellipse cx="22.5" cy="33.5" rx="3" ry="1.8" fill="#fb7185" opacity="0.65" />
      <ellipse cx="41.5" cy="33.5" rx="3" ry="1.8" fill="#fb7185" opacity="0.65" />
      <path d="M26 35.5c1.8 3.2 10.2 3.2 12 0" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function SmilingCloudSvg({ className = "h-12 w-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 72" fill="none" className={className} aria-hidden="true">
      <path
        d="M28 58h64c12.15 0 22-9.4 22-21s-9.85-21-22-21c-2.2 0-4.3.3-6.3.9C81.8 7.5 72.6 2 62 2c-13.2 0-24.1 9.6-26.2 22.2C33.4 23.4 30.8 23 28 23 15.85 23 6 30.9 6 40.5S15.85 58 28 58Z"
        fill="#fff"
        stroke="#fde68a"
        strokeWidth="3"
      />
      <circle cx="48" cy="40" r="2.6" fill="#57534e" />
      <circle cx="70" cy="40" r="2.6" fill="#57534e" />
      <ellipse cx="41" cy="44" rx="4" ry="2.2" fill="#fda4af" opacity="0.6" />
      <ellipse cx="77" cy="44" rx="4" ry="2.2" fill="#fda4af" opacity="0.6" />
      <path d="M53 44.5c2 2.8 10 2.8 12 0" stroke="#57534e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function RainbowArchSvg({ className = "h-20 w-36" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 92" fill="none" className={className} aria-hidden="true">
      <path d="M14 82C14 44.4 43.5 14 80 14s66 30.4 66 68" stroke="#fb7185" strokeWidth="12" strokeLinecap="round" />
      <path d="M28 82c0-29.8 23.3-54 52-54s52 24.2 52 54" stroke="#fbbf24" strokeWidth="12" strokeLinecap="round" />
      <path d="M42 82c0-22.1 17-40 38-40s38 17.9 38 40" stroke="#34d399" strokeWidth="12" strokeLinecap="round" />
      <path d="M56 82c0-14.4 10.7-26 24-26s24 11.6 24 26" stroke="#38bdf8" strokeWidth="12" strokeLinecap="round" />
      <circle cx="18" cy="80" r="10" fill="#fff" stroke="#fde68a" strokeWidth="2" />
      <circle cx="142" cy="80" r="10" fill="#fff" stroke="#fde68a" strokeWidth="2" />
    </svg>
  );
}

export function BuildingBlocksSvg({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="34" width="22" height="22" rx="5" fill="#fb7185" stroke="#be123c" strokeWidth="2" />
      <text x="19" y="50" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="sans-serif">A</text>
      <rect x="34" y="34" width="22" height="22" rx="5" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
      <text x="45" y="50" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="sans-serif">B</text>
      <rect x="21" y="9" width="22" height="22" rx="5" fill="#facc15" stroke="#d97706" strokeWidth="2" />
      <text x="32" y="25" textAnchor="middle" fill="#78350f" fontSize="13" fontWeight="800" fontFamily="sans-serif">C</text>
    </svg>
  );
}

export function CrayonPencilSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g transform="rotate(-35 32 32)">
        <rect x="14" y="22" width="28" height="20" rx="3" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
        <rect x="8" y="22" width="8" height="20" rx="3" fill="#fb7185" stroke="#9f1239" strokeWidth="2.5" />
        <path d="M42 22l14 10-14 10V22Z" fill="#fde68a" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M51 28.5l5 3.5-5 3.5v-7Z" fill="#451a03" />
      </g>
    </svg>
  );
}

export function SparkleStarSvg({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 4l5.2 12.6L42.8 18 32.5 27.1 35.6 40.5 24 33.4 12.4 40.5 15.5 27.1 5.2 18l13.6-1.4L24 4Z"
        fill="#facc15"
        stroke="#d97706"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaperPlaneSvg({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M6 30L56 10L42 54L30 37L6 30Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 37L56 10L24 35L30 37Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 48c4-1 8-2 11-6" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 4" />
    </svg>
  );
}

export function OpenBookKidSvg({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M8 18c8-4 18-3 24 2v32c-6-4-16-5-24-2V18Z" fill="#fef08a" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M56 18c-8-4-18-3-24 2v32c6-4 16-5 24-2V18Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="20" cy="31" r="2" fill="#451a03" />
      <circle cx="44" cy="31" r="2" fill="#0c4a6e" />
      <path d="M16 37c2.5 2 5.5 2 8 0" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 37c2.5 2 5.5 2 8 0" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TrophySunSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M18 14h28v14c0 9-6.3 16-14 16s-14-7-14-16V14Z" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
      <path d="M18 20h-6c0 8 4 12 8 12M46 20h6c0 8-4 12-8 12" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="28" y="44" width="8" height="7" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
      <rect x="20" y="51" width="24" height="6" rx="3" fill="#d97706" />
      <circle cx="32" cy="26" r="4" fill="#fff7ed" />
    </svg>
  );
}

export function GoogleLogoSvg({ className = "h-4.5 w-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.89l-3.88-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.21 7.21 0 0 1 0-4.6V6.59H1.27a12 12 0 0 0 0 10.82l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.59l4.01 3.11C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}
