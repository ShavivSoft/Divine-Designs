import React from 'react';

const Logo = ({ className = '', size = 'md' }) => {
  const sizes = { sm: 'h-10', md: 'h-14', lg: 'h-20', xl: 'h-28' };
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        className={`${sizes[size]} w-auto`}
        viewBox="0 0 300 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Border */}
        <rect x="1" y="1" width="298" height="118" rx="4" stroke="#1e3a5f" strokeWidth="1.5" fill="none" />
        {/* DIVINE text */}
        <text x="24" y="72" fontFamily="Playfair Display, Georgia, serif" fontSize="32" fontWeight="400" fill="#1e3a5f" letterSpacing="3">
          DIVINE
        </text>
        {/* DESIGNS text */}
        <text x="175" y="72" fontFamily="Playfair Display, Georgia, serif" fontSize="32" fontWeight="400" fill="#1e3a5f" letterSpacing="3">
          DESIGNS
        </text>
        {/* Dove SVG in center */}
        <g transform="translate(130, 18) scale(0.85)">
          {/* Dove body */}
          <path d="M45 55 C35 45 20 50 15 60 C10 70 20 80 30 75 C40 70 50 65 55 55 C60 45 55 35 45 30 C35 25 25 35 30 45 C35 55 45 55 45 55Z" stroke="#1e3a5f" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          {/* Wing */}
          <path d="M35 45 C25 30 10 25 5 35 C0 45 15 50 25 48 C35 46 35 45 35 45Z" stroke="#1e3a5f" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          {/* Tail */}
          <path d="M15 60 C5 65 0 75 5 80 C10 85 15 75 15 60Z" stroke="#1e3a5f" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          {/* Beak */}
          <path d="M55 50 L65 48 L58 53Z" stroke="#1e3a5f" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
          {/* Eye */}
          <circle cx="52" cy="45" r="2" fill="#1e3a5f"/>
          {/* Olive branch */}
          <path d="M65 48 C75 42 85 38 90 32" stroke="#1e3a5f" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
          <path d="M72 43 C74 38 79 36 78 40" stroke="#1e3a5f" strokeWidth="1" fill="none" strokeLinecap="round"/>
          <path d="M78 40 C80 35 85 33 84 37" stroke="#1e3a5f" strokeWidth="1" fill="none" strokeLinecap="round"/>
          <path d="M84 37 C86 32 91 30 90 34" stroke="#1e3a5f" strokeWidth="1" fill="none" strokeLinecap="round"/>
          {/* Leaf details */}
          <ellipse cx="75" cy="40" rx="3" ry="2" transform="rotate(-30 75 40)" stroke="#1e3a5f" strokeWidth="0.8" fill="none"/>
          <ellipse cx="81" cy="36" rx="3" ry="2" transform="rotate(-20 81 36)" stroke="#1e3a5f" strokeWidth="0.8" fill="none"/>
          <ellipse cx="87" cy="32" rx="3" ry="2" transform="rotate(-10 87 32)" stroke="#1e3a5f" strokeWidth="0.8" fill="none"/>
        </g>
      </svg>
    </div>
  );
};

export default Logo;
