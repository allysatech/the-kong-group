import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const statementsCardRef = useRef<HTMLDivElement>(null);
  const statementRefs = useRef<HTMLSpanElement[]>([]);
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
        delay: 0.08,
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
        delay: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: supportingRef.current || sectionRef.current,
          start: 'top 86%',
          once: true,
        },
      });

      if (statementsCardRef.current) {
        gsap.from(statementsCardRef.current, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: statementsCardRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }

      gsap.from(statementRefs.current, {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: statementsCardRef.current || sectionRef.current,
          start: 'top 85%',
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
        <div className="about-section__top">
          <div className="about-section__copy-col">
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
              Kingu Kongu, Lucky Kong, Kingu Ramen and Double Cheese Please.
              Different personalities. A shared place at the table.
            </p>
          </div>

          <div ref={statementsCardRef} className="about-section__statements">
            <span
              ref={(el) => {
                if (el) statementRefs.current[0] = el;
              }}
              className="about-section__statement about-section__statement--red"
            >
              GOOD FOOD.
            </span>
            <span
              ref={(el) => {
                if (el) statementRefs.current[1] = el;
              }}
              className="about-section__statement about-section__statement--blue"
            >
              GOOD COMPANY.
            </span>
            <span
              ref={(el) => {
                if (el) statementRefs.current[2] = el;
              }}
              className="about-section__statement about-section__statement--red"
            >
              ONE KONG FAMILY
              <span className="about-section__final-dot">.</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
