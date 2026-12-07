import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const iconDim = size === 'sm' ? 'w-7 h-7 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textDim = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div
        className={`${iconDim} bg-gradient-to-br from-[#FF6B8B] to-[#E11D48] flex items-center justify-center shadow-[0_6px_16px_rgba(240,82,115,0.28)] shrink-0`}
      >
        <svg viewBox="0 0 64 64" className="w-[68%] h-[68%]">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.3" />
          <path
            d="M14 33h8l5-12 7 22 6-14 4 4h6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className={`${textDim} font-extrabold tracking-tight leading-none`}>
        <span className="text-[#111827]">Fit</span>
        <span className="text-[#F05273]">AI</span>
      </span>
    </div>
  );
};
