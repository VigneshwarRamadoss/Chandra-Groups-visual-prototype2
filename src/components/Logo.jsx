import React from 'react';

// Base-aware path so assets resolve from site root ("/") or any configured base
export const LOGO_URL = `${import.meta.env.BASE_URL}the-dot-logo-black.png`;

// Square logo, shown at a fixed pixel height with proportional width (never stretched)
export default function Logo({ height, className = '' }) {
  return (
    <img
      src={LOGO_URL}
      alt="The Dot logo"
      height={height}
      width={height}
      style={{ height, width: height }}
      className={`inline-block shrink-0 object-contain ${className}`}
    />
  );
}

