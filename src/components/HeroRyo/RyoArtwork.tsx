import { useEffect, useState } from 'react';
import { assetUrl } from '../../utils/assets';

interface RyoArtworkProps {
  portraitImage?: string;
  alt: string;
  monogram?: string;
  className?: string;
  onImageError?: () => void;
}

/**
 * Foreground editorial portrait for the Hero section.
 * Renders the configured transparent PNG via `assetUrl()` with explicit intrinsic
 * dimensions (818x1024) to avoid layout shift, falling back cleanly to a tiny
 * geometric monogram if the image cannot be loaded.
 */
export function RyoArtwork({
  portraitImage,
  alt,
  monogram = 'NIEL',
  className = '',
  onImageError,
}: RyoArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = portraitImage?.trim() ?? '';

  useEffect(() => {
    setImgFailed(false);
  }, [customSrc]);

  if (customSrc && !imgFailed) {
    return (
      <div className={`ryo-artwork ryo-artwork--photo ${className}`}>
        <img
          src={assetUrl(customSrc)}
          alt={alt}
          width={818}
          height={1024}
          className="ryo-artwork__img"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={() => {
            setImgFailed(true);
            onImageError?.();
          }}
        />
      </div>
    );
  }

  return (
    <div className={`ryo-artwork ryo-artwork--fallback ${className}`}>
      <svg
        viewBox="0 0 360 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="ryo-artwork__svg"
        role="img"
        aria-label={alt}
      >
        <polygon
          points="56,28 332,28 304,412 28,412"
          fill="var(--bg-surface, #0C1C35)"
          stroke="var(--accent-blue, #176BFF)"
          strokeWidth="2.5"
        />
        <polygon
          points="72,44 316,44 290,396 46,396"
          stroke="var(--accent-cyan, #00D9FF)"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <line
          x1="46"
          y1="330"
          x2="296"
          y2="110"
          stroke="var(--accent-blue, #176BFF)"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <text
          x="180"
          y="236"
          textAnchor="middle"
          fill="var(--text-primary, #F4F7FF)"
          fontFamily="var(--font-display, 'Bebas Neue', sans-serif)"
          fontSize="92"
          letterSpacing="8"
        >
          {monogram.slice(0, 5).toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

interface RyoGhostSilhouetteProps {
  portraitImage?: string;
  onImageError?: () => void;
}

/**
 * Subtle faint ghosted portrait echo positioned behind/left of the oversized
 * display wordmark. Uses the same portrait PNG resolved via `assetUrl()`.
 */
export function RyoGhostSilhouette({
  portraitImage,
  onImageError,
}: RyoGhostSilhouetteProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = portraitImage?.trim() ?? '';

  useEffect(() => {
    setImgFailed(false);
  }, [customSrc]);

  if (!customSrc || imgFailed) {
    return null;
  }

  return (
    <img
      src={assetUrl(customSrc)}
      alt=""
      aria-hidden="true"
      width={818}
      height={1024}
      className="hero-ryo__ghost-img"
      loading="eager"
      decoding="async"
      onError={() => {
        setImgFailed(true);
        onImageError?.();
      }}
    />
  );
}

interface RyoCardEmblemProps {
  label?: string;
}

/**
 * Crisp minimalist monochrome editorial Laptop / PC workstation line-art SVG
 * for the bottom-left floating card. Uses `currentColor` for seamless adaptation
 * across Dark and Light modes.
 */
export function RyoCardEmblem({
  label = 'Laptop / Developer Workstation',
}: RyoCardEmblemProps) {
  return (
    <svg
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="hero-ryo__emblem-svg"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Modern thin-bezel laptop lid */}
        <rect x="24" y="13" width="72" height="46" rx="4" strokeWidth="1.8" />
        {/* Inner display viewport */}
        <rect x="28.5" y="17.5" width="63" height="37" rx="1.8" strokeWidth="1.15" />
        {/* Top webcam lens */}
        <circle cx="60" cy="15.3" r="0.9" fill="currentColor" stroke="none" />

        {/* Minimalist code editor top bar & window controls */}
        <circle cx="33" cy="21.5" r="0.95" fill="currentColor" stroke="none" />
        <circle cx="36.6" cy="21.5" r="0.95" fill="currentColor" stroke="none" />
        <circle cx="40.2" cy="21.5" r="0.95" fill="currentColor" stroke="none" />
        <line x1="28.5" y1="25.2" x2="91.5" y2="25.2" strokeWidth="0.9" strokeOpacity="0.5" />

        {/* Crisp centered </> developer code brackets */}
        <path d="M 51 34 L 44.5 39.5 L 51 45" strokeWidth="1.85" />
        <path d="M 62.6 32.5 L 57.4 46.5" strokeWidth="1.85" />
        <path d="M 69 34 L 75.5 39.5 L 69 45" strokeWidth="1.85" />

        {/* Subtle status/code accent lines inside screen */}
        <line x1="34" y1="49.8" x2="48" y2="49.8" strokeWidth="1.1" strokeOpacity="0.45" />
        <line x1="72" y1="49.8" x2="86" y2="49.8" strokeWidth="1.1" strokeOpacity="0.45" />

        {/* Sleek angled laptop keyboard deck / chassis base */}
        <path
          d="M 24 59 L 13 70.5 C 12 71.6, 12.8 73.5, 14.5 73.5 L 105.5 73.5 C 107.2 73.5, 108 71.6, 107 70.5 L 96 59 Z"
          strokeWidth="1.8"
        />
        {/* Front lip thickness underline */}
        <line x1="15.5" y1="76" x2="104.5" y2="76" strokeWidth="1.1" strokeOpacity="0.65" />

        {/* Crisp keyboard key rows */}
        <path
          d="M 26 62.8 H 37 M 40 62.8 H 53 M 56 62.8 H 69 M 72 62.8 H 84 M 87 62.8 H 94"
          strokeWidth="1.2"
        />
        <path
          d="M 23 66.2 H 35 M 38 66.2 H 55 M 58 66.2 H 74 M 77 66.2 H 97"
          strokeWidth="1.2"
        />

        {/* Centered precision trackpad */}
        <path d="M 51 69.4 H 69 L 70.5 71.6 H 49.5 Z" strokeWidth="1.15" />

        {/* Subtle editorial desk registration ticks */}
        <line x1="8" y1="76" x2="12.5" y2="76" strokeWidth="1" strokeOpacity="0.35" />
        <line x1="107.5" y1="76" x2="112" y2="76" strokeWidth="1" strokeOpacity="0.35" />
      </g>
    </svg>
  );
}
