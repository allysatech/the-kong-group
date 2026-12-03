import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

interface AboutSectionProps {
  onMeetFamily?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onMeetFamily }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const statementRefs = useRef<HTMLSpanElement[]>([]);
  const supportingRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 28,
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

      gsap.from(introRef.current, {
        y: 22,
        opacity: 0,
        duration: 0.7,
        delay: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });

      gsap.from(statementRefs.current, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: statementRefs.current[0] || sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from(supportingRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.7,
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
        <p className="about-section__eyebrow">02 / ABOUT THE KONG GROUP</p>

        <h2 id="about-heading" ref={headingRef} className="about-section__heading">
          ABOUT US
        </h2>

        <p ref={introRef} className="about-section__intro">
          The Kong Group is a Malaysian lifestyle, food and beverage group
          bringing together distinctive dining concepts and memorable
          experiences.
        </p>

        <div className="about-section__mobile-rule" aria-hidden="true" />

        <div className="about-section__statements">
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

        <p ref={supportingRef} className="about-section__supporting">
          <span className="about-section__supporting-line">
            Kingu Kongu, Lucky Kong, Kingu Ramen and Double Cheese Please.
          </span>
          <span className="about-section__supporting-line">
            Different personalities. A shared place at the table.
          </span>
        </p>

        <a
          href="#brands"
          className="about-section__mobile-cta"
          onClick={(e) => {
            if (onMeetFamily) {
              e.preventDefault();
              onMeetFamily();
            }
          }}
        >
          <span>Meet the Family</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
};
