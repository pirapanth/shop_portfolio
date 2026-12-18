import React, { useState, useEffect } from 'react';
import { extractDriveFileId, normalizeImageUrl } from '../services/catalogService';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" fill="none">
    <defs>
      <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FBE39A"/>
        <stop offset="100%" stop-color="#CAAF63"/>
      </linearGradient>
    </defs>
    <rect width="600" height="450" fill="#F8EBC6"/>
    <rect x="28" y="28" width="544" height="394" rx="28" fill="url(#cardGrad)" stroke="#E5CD87" stroke-width="4"/>
    <g transform="translate(245 145)" stroke="#0D0D07" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <rect x="8" y="42" width="94" height="72" rx="10" fill="#F8EBC6"/>
      <path d="M2 42h106v18H2z" fill="#FBE39A"/>
      <path d="M55 42v72"/>
      <path d="M55 42C44 26 24 22 22 33c-2 9 14 11 33 9z" fill="#F8EBC6"/>
      <path d="M55 42c11-16 31-20 33-9 2 9-14 11-33 9z" fill="#F8EBC6"/>
    </g>
    <text x="300" y="305" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#0D0D07">
      Rish Creations
    </text>
    <text x="300" y="335" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#0D0D07" opacity="0.78">
      Custom Gift &amp; Print Studio
    </text>
  </svg>
`);

export function SafeImage({ src, alt, className = '', ...rest }) {
  const normalized = normalizeImageUrl(src);
  const [imgSrc, setImgSrc] = useState(normalized || FALLBACK_SVG);
  const [triedAlternateDrive, setTriedAlternateDrive] = useState(false);

  useEffect(() => {
    const next = normalizeImageUrl(src);
    setImgSrc(next || FALLBACK_SVG);
    setTriedAlternateDrive(false);
  }, [src]);

  const handleError = () => {
    const driveId = extractDriveFileId(src);
    if (driveId && !triedAlternateDrive) {
      setTriedAlternateDrive(true);
      setImgSrc(`https://lh3.googleusercontent.com/d/${driveId}=w1200`);
      return;
    }
    if (imgSrc !== FALLBACK_SVG) {
      setImgSrc(FALLBACK_SVG);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt || 'Gift preview'}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={handleError}
      {...rest}
    />
  );
}
