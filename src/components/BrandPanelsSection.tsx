import React, { useEffect, useRef } from 'react';
import { BRANDS } from '../data/brands';
import { BrandPanel } from './BrandPanel';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

export const BrandPanelsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const headerTargets = [headingRef.current, noteRef.current].filter(
        Boolean
      );
      if (headerTargets.length > 0) {
        gsap.from(headerTargets, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }

      const validCards = cardRefs.current.filter(
        (c): c is HTMLAnchorElement => c !== null
      );
      if (validCards.length > 0) {
        gsap.from(validCards, {
          y: 34,
          opacity: 0,
          duration: 0.78,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }

      gsap.from('.brand-glass-card__img', {
        opacity: 0,
        scale: 1.07,
        duration: 0.95,
        stagger: 0.12,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="brands"
      ref={sectionRef}
      className="brands-section"
      aria-labelledby="brands-heading"
    >
      <div className="brands-section__inner">
        <div className="brands-section__head">
          <h2
            id="brands-heading"
            ref={headingRef}
            className="brands-section__heading"
          >
            KONG FAMILY
          </h2>

          <p ref={noteRef} className="brands-section__note">
            Four Original Concepts &bull; Malaysia
          </p>
        </div>

        <div className="brands-section__grid" role="list">
          {BRANDS.map((brand, idx) => (
            <div key={brand.id} role="listitem">
              <BrandPanel
                brand={brand}
                cardRef={(el) => {
                  cardRefs.current[idx] = el;
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
