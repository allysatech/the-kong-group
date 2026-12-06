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
  const spotlightRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const headingLinesRef = useRef<HTMLSpanElement[]>([]);
  const taglineLinesRef = useRef<HTMLSpanElement[]>([]);
  const factBarRef = useRef<HTMLDivElement>(null);
  const mobileExtrasRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const compact = isLowPowerMobile();

    const ctx = gsap.context(() => {
      // Spotlight bloom & fade-in
      gsap.from(spotlightRef.current, {
        scale: 0.84,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        clearProps: 'opacity',
      });

      // Official logo fade & subtle lift
      gsap.from(logoWrapRef.current, {
        y: 14,
        opacity: 0,
        duration: 0.9,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Corporate eyebrow fade-in
      if (eyebrowRef.current) {
        gsap.from(eyebrowRef.current, {
          y: 12,
          opacity: 0,
          duration: 0.65,
          delay: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      // Progressive reveal for "THE KONG" and "GROUP"
      gsap.from(headingLinesRef.current, {
        y: compact ? 18 : 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Staggered fade-in for supporting tagline
      gsap.from(taglineLinesRef.current, {
        y: 14,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        delay: 0.42,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      // Corporate fact bar smooth fade-up
      if (factBarRef.current) {
        gsap.from(factBarRef.current, {
          y: 14,
          opacity: 0,
          duration: 0.65,
          delay: 0.62,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      if (mobileExtrasRef.current.length > 0) {
        gsap.from(mobileExtrasRef.current, {
          y: 14,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          delay: 0.68,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      // Soft breathing expand/contract loop for spotlight
      gsap.to(spotlightRef.current, {
        scale: compact ? 1.05 : 1.08,
        duration: 4.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1.1,
      });

      // Subtle mouse-responsive spotlight shift on desktop
      if (!compact && spotlightRef.current && sectionRef.current) {
        const moveX = gsap.quickTo(spotlightRef.current, 'x', {
          duration: 0.75,
          ease: 'power3.out',
        });
        const moveY = gsap.quickTo(spotlightRef.current, 'y', {
          duration: 0.75,
          ease: 'power3.out',
        });

        const handleMouseMove = (e: MouseEvent) => {
          const rect = sectionRef.current?.getBoundingClientRect();
          if (!rect) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          moveX(nx * 36);
          moveY(ny * 26);
        };

        const handleMouseLeave = () => {
          moveX(0);
          moveY(0);
        };

        const el = sectionRef.current;
        el.addEventListener('mousemove', handleMouseMove);
        el.addEventListener('mouseleave', handleMouseLeave);

        return () => {
          el.removeEventListener('mousemove', handleMouseMove);
          el.removeEventListener('mouseleave', handleMouseLeave);
        };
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
        <div className="hero-section__logo-zone">
          <div
            ref={spotlightRef}
            className="hero-section__spotlight"
            aria-hidden="true"
          />
          <div ref={logoWrapRef} className="hero-section__logo-wrap">
            <FadeInImage
              src="/assets/logo/the-kong-group-logo.png"
              width={807}
              height={487}
              alt="The Kong Group"
              className="hero-section__logo-img"
              fetchPriority="high"
              decoding="sync"
              draggable={false}
            />
          </div>
        </div>

        <div className="hero-section__copy-zone">
          <p ref={eyebrowRef} className="hero-section__eyebrow">
            Malaysian Food &amp; Beverage Group
          </p>

          <h1 className="hero-section__heading" aria-label="THE KONG GROUP">
            {['THE KONG', 'GROUP'].map((line, i) => (
              <span
                key={line}
                ref={(el) => {
                  if (el) headingLinesRef.current[i] = el;
                }}
                className="hero-section__heading-line"
              >
                {line}
              </span>
            ))}
          </h1>

          <p className="hero-section__tagline">
            {[
              'FOUR DISTINCT CONCEPTS.',
              'ONE SHARED LOVE',
              'OF BRINGING PEOPLE TOGETHER.',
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

          <div ref={factBarRef} className="hero-section__fact-bar">
            <span>04 CONCEPTS</span>
            <span className="hero-section__fact-sep" aria-hidden="true" />
            <span>MALAYSIA</span>
            <span className="hero-section__fact-sep" aria-hidden="true" />
            <span>HOSPITALITY GROUP</span>
          </div>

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
      </div>
    </section>
  );
};
