import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CAREERS_MEDIA } from '../data/brands';
import {
  AVAILABLE_BRANDS,
  EMPLOYMENT_TYPES,
  fetchPublishedVacancies,
} from '../services/careersApi';
import type { Vacancy } from '../types/careers';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';
import { FadeInImage } from './FadeInImage';

interface CareersPageProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

const FILTER_STORAGE_KEY = 'tkg_careers_filters_v1';

interface SavedFilters {
  query: string;
  brand: string;
  location: string;
  type: string;
}

function loadSavedFilters(): SavedFilters {
  try {
    const raw = window.sessionStorage.getItem(FILTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedFilters>;
      return {
        query: parsed.query || '',
        brand: parsed.brand || '',
        location: parsed.location || '',
        type: parsed.type || '',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { query: '', brand: '', location: '', type: '' };
}

export const CareersPage: React.FC<CareersPageProps> = ({ onNavigate }) => {
  const initialFilters = useMemo(loadSavedFilters, []);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState(initialFilters.query);
  const [brandFilter, setBrandFilter] = useState(initialFilters.brand);
  const [locationFilter, setLocationFilter] = useState(initialFilters.location);
  const [typeFilter, setTypeFilter] = useState(initialFilters.type);

  const heroRef = useRef<HTMLElement>(null);
  const positionsRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchPublishedVacancies()
      .then((list) => {
        if (!active) return;
        setVacancies(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load vacancies.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Preserve selected filters when returning to listings
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        FILTER_STORAGE_KEY,
        JSON.stringify({
          query,
          brand: brandFilter,
          location: locationFilter,
          type: typeFilter,
        })
      );
    } catch {
      // Ignore
    }
  }, [query, brandFilter, locationFilter, typeFilter]);

  // GSAP hero & positions entrance
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.from('.careers-page-hero__bg-img', {
          opacity: 0,
          scale: 1.06,
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        gsap.from('.careers-page-hero__title, .careers-page-hero__tagline', {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      if (positionsRef.current) {
        gsap.from('.careers-positions__heading, .careers-filters', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: positionsRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const locationOptions = useMemo(() => {
    const unique = new Set<string>();
    vacancies.forEach((v) => {
      if (v.outlet_location.trim()) unique.add(v.outlet_location.trim());
    });
    return Array.from(unique).sort();
  }, [vacancies]);

  const brandOptions = useMemo(() => {
    const unique = new Set<string>(AVAILABLE_BRANDS);
    vacancies.forEach((v) => {
      if (v.brand.trim()) unique.add(v.brand.trim());
    });
    return Array.from(unique);
  }, [vacancies]);

  const filteredVacancies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vacancies.filter((v) => {
      if (q) {
        const hay = `${v.title} ${v.brand} ${v.outlet_location} ${v.employment_type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (brandFilter && v.brand !== brandFilter) return false;
      if (locationFilter && v.outlet_location !== locationFilter) return false;
      if (typeFilter && v.employment_type !== typeFilter) return false;
      return true;
    });
  }, [vacancies, query, brandFilter, locationFilter, typeFilter]);

  // Stagger vacancy rows on data/filter change
  useEffect(() => {
    if (
      prefersReducedMotion() ||
      loading ||
      !rowsRef.current ||
      filteredVacancies.length === 0
    ) {
      return;
    }
    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from('.careers-row', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, rowsRef);
    return () => ctx.revert();
  }, [loading, filteredVacancies]);

  const hasActiveFilters = Boolean(
    query.trim() || brandFilter || locationFilter || typeFilter
  );

  const resetFilters = () => {
    setQuery('');
    setBrandFilter('');
    setLocationFilter('');
    setTypeFilter('');
  };

  return (
    <div className="page-shell">
      {/* Dark Hero Banner */}
      <section
        ref={heroRef}
        className="careers-page-hero"
        aria-label="Careers at The Kong Group"
      >
        <div className="careers-page-hero__bg-wrap" aria-hidden="true">
          <FadeInImage
            src={CAREERS_MEDIA.heroTeam.src}
            width={CAREERS_MEDIA.heroTeam.width}
            height={CAREERS_MEDIA.heroTeam.height}
            alt={CAREERS_MEDIA.heroTeam.alt}
            decoding="async"
            draggable={false}
            className="careers-page-hero__bg-img"
          />
        </div>
        <div className="careers-page-hero__veil" aria-hidden="true" />

        <div className="careers-page-hero__inner">
          <h1 className="careers-page-hero__title">Careers</h1>
          <p className="careers-page-hero__tagline">
            FIND YOUR PLACE AT OUR TABLE.
          </p>
        </div>
      </section>

      {/* Soft White Open Positions Section (#F0F2F0) */}
      <section
        id="open-positions"
        ref={positionsRef}
        className="careers-positions"
        aria-labelledby="open-positions-heading"
      >
        <div className="careers-positions__inner">
          <h2
            id="open-positions-heading"
            className="careers-positions__heading"
          >
            OPEN POSITIONS
          </h2>

          {/* Search & Filters */}
          <div className="careers-filters" role="search" aria-label="Filter open positions">
            <label htmlFor="careers-search" className="sr-only">
              Search by position
            </label>
            <input
              id="careers-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search positions"
              className="careers-filter-input"
            />

            <label htmlFor="careers-brand-filter" className="sr-only">
              Filter by brand
            </label>
            <select
              id="careers-brand-filter"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="careers-filter-select"
            >
              <option value="">All brands</option>
              {brandOptions.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <label htmlFor="careers-location-filter" className="sr-only">
              Filter by outlet location
            </label>
            <select
              id="careers-location-filter"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="careers-filter-select"
            >
              <option value="">All locations</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <label htmlFor="careers-type-filter" className="sr-only">
              Filter by employment type
            </label>
            <select
              id="careers-type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="careers-filter-select"
            >
              <option value="">Employment type</option>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="careers-list-meta">
            <span>
              {loading
                ? 'LOADING OPEN POSITIONS…'
                : `${filteredVacancies.length} PUBLISHED VACANC${
                    filteredVacancies.length === 1 ? 'Y' : 'IES'
                  }`}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                className="careers-clear-btn"
                onClick={resetFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Vacancy Rows / States */}
          {loading ? (
            <div className="careers-state-box" role="status">
              <p className="careers-state-box__title">Loading vacancies…</p>
              <p className="careers-state-box__desc">
                Retrieving current career opportunities across The Kong Group.
              </p>
            </div>
          ) : error ? (
            <div className="careers-state-box" role="alert">
              <p className="careers-state-box__title">
                Unable to load open positions
              </p>
              <p className="careers-state-box__desc">{error}</p>
            </div>
          ) : vacancies.length === 0 ? (
            <div className="careers-state-box">
              <p className="careers-state-box__title">
                No published openings at this moment
              </p>
              <p className="careers-state-box__desc">
                All new roles are published directly from our recruitment
                portal. You can still submit a general application below and our
                team will keep your profile on file.
              </p>
            </div>
          ) : filteredVacancies.length === 0 ? (
            <div className="careers-state-box">
              <p className="careers-state-box__title">
                No matching roles found
              </p>
              <p className="careers-state-box__desc">
                Try adjusting your search or clearing the active filters, or
                submit a general application below.
              </p>
            </div>
          ) : (
            <div ref={rowsRef} className="careers-rows" role="list">
              {filteredVacancies.map((vacancy) => (
                <article
                  key={vacancy.id}
                  className="careers-row"
                  role="listitem"
                >
                  <div>
                    <h3 className="careers-row__title">{vacancy.title}</h3>
                    <p className="careers-row__mobile-meta">
                      {vacancy.brand} · {vacancy.outlet_location} ·{' '}
                      {vacancy.employment_type}
                    </p>
                  </div>

                  <div className="careers-row__brand">
                    <span>{vacancy.brand}</span>
                    <span className="careers-row__location">
                      {vacancy.outlet_location}
                    </span>
                  </div>

                  <div className="careers-row__type">
                    {vacancy.employment_type}
                  </div>

                  <a
                    href={`/careers/apply?vacancyId=${encodeURIComponent(
                      vacancy.id
                    )}`}
                    className="careers-row__btn"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(
                        `/careers/apply?vacancyId=${encodeURIComponent(
                          vacancy.id
                        )}`
                      );
                    }}
                  >
                    <span>View Job</span>
                    <span
                      className="careers-row__btn-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>
                </article>
              ))}
            </div>
          )}

          {/* General Application CTA */}
          <div className="careers-general-cta-wrap">
            <p className="careers-general-cta-prompt">
              Can&apos;t find the right role?
            </p>
            <a
              href="/careers/apply?type=general"
              className="careers-general-cta"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/careers/apply?type=general');
              }}
            >
              Can&apos;t find the right role? Submit your resume.
            </a>

            <a
              href="/"
              className="careers-return-home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', 'home');
              }}
            >
              Return to Home
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
