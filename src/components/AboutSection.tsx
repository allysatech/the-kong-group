import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const supportingRef = useRef<HTMLParagraphElement>(null);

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
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from(introRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.7,
        delay: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from(supportingRef.current, {
        y: 18,
        opacity: 0,
        duration: 0.7,
        delay: 0.18,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: supportingRef.current || sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="about-section__inner">
        <h2
          id="about-heading"
          ref={headingRef}
          className="about-section__heading"
        >
          ABOUT US
        </h2>

        <p ref={introRef} className="about-section__intro">
          The Kong Group is a Malaysian lifestyle, food and beverage group
          bringing together distinctive dining concepts and memorable
          experiences.
        </p>

        <p ref={supportingRef} className="about-section__supporting">
          <span className="about-section__supporting-line">
            Kingu Kongu, Lucky Kong, Kingu Ramen and Double Cheese Please.
          </span>
          <span className="about-section__supporting-line">
            Different personalities. A shared place at the table.
          </span>
        </p>
      </div>
    </section>
  );
};
