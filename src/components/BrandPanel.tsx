import React, { useRef } from 'react';
import { BrandItem } from '../data/brands';
import { isLowPowerMobile, prefersReducedMotion } from '../utils/gsapSetup';

interface BrandPanelProps {
  brand: BrandItem;
  cardRef?: (el: HTMLAnchorElement | null) => void;
}

export const BrandPanel: React.FC<BrandPanelProps> = ({ brand, cardRef }) => {
  const localRef = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion() || isLowPowerMobile() || !localRef.current) {
      return;
    }
    const rect = localRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = x * 5;
    const rotateX = -y * 4;
    localRef.current.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
  };

  const handleMouseLeave = () => {
    if (localRef.current) {
      localRef.current.style.transform = '';
    }
  };

  return (
    <a
      ref={(el) => {
        localRef.current = el;
        cardRef?.(el);
      }}
      href={brand.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`brand-glass-card brand-glass-card--${brand.id}`}
      aria-label={`${brand.name} — Visit Website (opens in a new tab)`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="brand-glass-card__top">
        <h3 className="brand-glass-card__title">
          {brand.titleLines.map((line) => (
            <span key={line} className="brand-glass-card__title-line">
              {line}
            </span>
          ))}
        </h3>
      </div>

      <div className="brand-glass-card__media">
        <img
          src={brand.image}
          width={brand.imageWidth}
          height={brand.imageHeight}
          alt={brand.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="brand-glass-card__img"
        />
        <div className="brand-glass-card__media-shade" aria-hidden="true" />
      </div>

      <div className="brand-glass-card__bottom">
        <span className="brand-glass-card__visit-pill">
          <span>Visit Website</span>
          <span className="brand-glass-card__visit-arrow" aria-hidden="true">
            ↗
          </span>
        </span>
      </div>
    </a>
  );
};
