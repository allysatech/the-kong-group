import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

interface AboutSectionProps {
  onMeetFamily?: () => void;
}

const ABOUT_PILLARS = [
  {
    title: 'Culinary Craft',
    text: 'Disciplined kitchen execution and consistent quality across every dining concept.',
  },
  {
    title: 'Distinct Identity',
    text: 'Four original F&B brands tailored for diverse dining occasions and urban audiences.',
  },
  {
    title: 'Hospitality Standard',
    text: 'Service culture rooted in reliability, warmth, and long-term operational stewardship.',
  },
];

export const AboutSection: React.FC<AboutSectionProps> = ({ onMeetFamily }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const statementsCardRef = useRef<HTMLDivElement>(null);
  const statementRefs = useRef<HTMLSpanElement[]>([]);
  const supportingRef = useRef<HTMLParagraphElement>(null);
  const pillarRefs = useRef<HTMLDivElement[]>([]);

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

      if (pillarRefs.current.length > 0) {
        gsap.from(pillarRefs.current, {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: pillarRefs.current[0] || sectionRef.current,
            start: 'top 86%',
            once: true,
          },
        });
      }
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

        <div className="about-section__pillars">
          {ABOUT_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.title}
              ref={(el) => {
                if (el) pillarRefs.current[idx] = el;
              }}
              className="about-section__pillar"
            >
              <h3 className="about-section__pillar-title">{pillar.title}</h3>
              <p className="about-section__pillar-text">{pillar.text}</p>
            </div>
          ))}
        </div>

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
