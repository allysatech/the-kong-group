import React, { useEffect, useRef } from 'react';
import { CAREERS_MEDIA } from '../data/brands';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';
import { FadeInImage } from './FadeInImage';

interface CareersSectionProps {
  onExploreCareers: () => void;
}

export const CareersSection: React.FC<CareersSectionProps> = ({
  onExploreCareers,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from(
        '.careers-home-section__heading, .careers-home-section__tagline, .careers-home-section__intro, .careers-home-section__cta',
        {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );

      if (photoRef.current) {
        gsap.from(photoRef.current, {
          scale: 1.08,
          opacity: 0,
          duration: 1.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="careers"
      ref={sectionRef}
      className="careers-home-section"
      aria-labelledby="careers-home-heading"
    >
      <div className="careers-home-section__inner">
        <div className="careers-home-section__copy-col">
          <h2
            id="careers-home-heading"
            className="careers-home-section__heading"
          >
            JOIN THE KONG FAMILY.
          </h2>
          <p className="careers-home-section__tagline">
            There’s a place for you at our table.
          </p>
          <p className="careers-home-section__intro">
            Build your hospitality career across our kitchen, floor, and group
            operations teams in a disciplined, people-first environment.
          </p>

          <a
            href="/careers"
            className="careers-home-section__cta"
            onClick={(e) => {
              e.preventDefault();
              onExploreCareers();
            }}
          >
            <span>Explore Careers</span>
            <span
              className="careers-home-section__cta-arrow"
              aria-hidden="true"
            >
              →
            </span>
          </a>
        </div>

        <div className="careers-home-section__media-col">
          <FadeInImage
            imgRef={photoRef}
            src={CAREERS_MEDIA.homepageTeam.src}
            width={CAREERS_MEDIA.homepageTeam.width}
            height={CAREERS_MEDIA.homepageTeam.height}
            alt={CAREERS_MEDIA.homepageTeam.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="careers-home-section__photo"
          />
        </div>
      </div>
    </section>
  );
};
