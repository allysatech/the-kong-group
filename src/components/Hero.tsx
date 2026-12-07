import React, { useEffect, useRef } from 'react';
import {
  ensureGsapRegistered,
  isLowPowerMobile,
  prefersReducedMotion,
} from '../utils/gsapSetup';
import { FadeInImage } from './FadeInImage';

interface HeroProps {
  onExploreBrands?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreBrands }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const taglineLinesRef = useRef<HTMLSpanElement[]>([]);
  const mobileExtrasRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const compact = isLowPowerMobile();

    const ctx = gsap.context(() => {
      if (logoWrapRef.current) {
        gsap.from(logoWrapRef.current, {
          scale: 0.96,
          y: compact ? 10 : 14,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      gsap.from(taglineLinesRef.current, {
        y: 14,
        opacity: 0,
        duration: 0.72,
        stagger: 0.12,
        delay: 0.25,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      if (mobileExtrasRef.current.length > 0) {
        gsap.from(mobileExtrasRef.current, {
          y: 14,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          delay: 0.48,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="hero-section"
      aria-label="The Kong Group Hero"
    >
      <div className="hero-section__inner">
        <h1 className="sr-only">THE KONG GROUP</h1>

        <div ref={logoWrapRef} className="hero-section__logo-wrap">
          <FadeInImage
            src="/assets/logo/the-kong-group-horizontal-white.png"
            width={1024}
            height={106}
            alt="The Kong Group"
            className="hero-section__logo-desktop"
            fetchPriority="high"
            decoding="sync"
            draggable={false}
          />
          <FadeInImage
            src="/assets/logo/the-kong-group-logo-white.png"
            width={1024}
            height={614}
            alt="The Kong Group"
            className="hero-section__logo-mobile"
            fetchPriority="high"
            decoding="sync"
            draggable={false}
          />
        </div>

        <p className="hero-section__tagline">
          {[
            'Four distinct concepts.',
            'One shared love of bringing people together.',
          ].map((line, i) => (
            <span
              key={line}
              ref={(el) => {
                if (el) taglineLinesRef.current[i] = el;
              }}
              className="hero-section__tagline-line"
            >
              {line}
            </span>
          ))}
        </p>

        <div
          ref={(el) => {
            if (el) mobileExtrasRef.current[0] = el;
          }}
        >
          <a
            href="#brands"
            className="hero-section__mobile-cta"
            onClick={(e) => {
              if (onExploreBrands) {
                e.preventDefault();
                onExploreBrands();
              }
            }}
          >
            <span>Explore Our Brands</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div
          ref={(el) => {
            if (el) mobileExtrasRef.current[1] = el;
          }}
          className="hero-section__scroll-cue"
          aria-hidden="true"
        >
          <span>SCROLL TO EXPLORE</span>
          <span>↓</span>
        </div>
      </div>
    </section>
  );
};
