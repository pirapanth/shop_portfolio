import React, { useState, useEffect } from 'react';
import { extractDriveFileId, normalizeImageUrl } from '../services/catalogService';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" fill="none">
    <rect width="600" height="450" fill="#F8EBC6"/>
    <rect x="24" y="24" width="552" height="402" rx="16" fill="none" stroke="#9A7225" stroke-width="3"/>
    <rect x="34" y="34" width="532" height="382" rx="10" fill="none" stroke="#9A7225" stroke-width="1.5" stroke-opacity="0.6"/>
    <g transform="translate(245 145)" stroke="#9A7225" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="55,14 98,95 12,95" fill="none"/>
      <polygon points="55,34 78,78 32,78" fill="none" stroke="#ff4000" stroke-width="2"/>
    </g>
    <text x="300" y="302" text-anchor="middle" font-family="serif" font-size="22" font-weight="700" fill="#1A120B">
      RISH CREATIONS
    </text>
    <text x="300" y="330" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#5C4424">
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
