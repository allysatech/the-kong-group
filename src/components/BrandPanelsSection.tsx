import React, { useEffect, useRef } from 'react';
import { BRANDS } from '../data/brands';
import { BrandPanel } from './BrandPanel';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

export const BrandPanelsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      const validCards = cardRefs.current.filter(
        (c): c is HTMLAnchorElement => c !== null
      );
      if (validCards.length > 0) {
        gsap.from(validCards, {
          y: 34,
          opacity: 0,
          duration: 0.75,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        });
      }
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
        <p className="brands-section__mobile-eyebrow">03 / OUR BRANDS</p>

        <h2
          id="brands-heading"
          ref={headingRef}
          className="brands-section__heading"
        >
          KONG FAMILY
        </h2>

        <p className="brands-section__mobile-subtitle">
          Four concepts. One shared table.
        </p>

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

        <p className="brands-section__mobile-footer-note">EXPLORE OUR BRANDS</p>
      </div>
    </section>
  );
};
