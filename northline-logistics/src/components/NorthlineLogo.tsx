import React from 'react';

interface NorthlineLogoProps {
  size?: 'sm' | 'md';
}

export const NorthlineLogo: React.FC<NorthlineLogoProps> = ({ size = 'sm' }) => (
  <img
    src="/assets/Northline%20Logistics%20Ribbon%20Logo.png"
    alt="Northline Logistics"
    className={`${size === 'md' ? 'h-16' : 'h-12'} w-auto max-w-[min(70vw,360px)] shrink-0 object-contain`}
  />
);
