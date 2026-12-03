import React from 'react';
import { BRANDS, SOCIAL_LINKS } from '../data/brands';

interface FooterProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <img
              src="/assets/logo/the-kong-group-logo-white.png"
              width={807}
              height={487}
              alt="The Kong Group"
              className="site-footer__logo"
              decoding="async"
              draggable={false}
            />
            <p className="site-footer__desc">
              A Malaysian lifestyle, food and beverage group bringing together
              distinctive dining concepts and memorable experiences.
            </p>
            <p className="site-footer__tagline">See you at the table.</p>
          </div>

          <nav
            className="site-footer__nav-links"
            aria-label="Footer navigation"
          >
            <a
              href="/"
              className="site-footer__nav-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', 'home');
              }}
            >
              HOME
            </a>
            <a
              href="#about"
              className="site-footer__nav-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', 'about');
              }}
            >
              ABOUT
            </a>
            <a
              href="#brands"
              className="site-footer__nav-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', 'brands');
              }}
            >
              OUR BRANDS
            </a>
            <a
              href="/careers"
              className="site-footer__nav-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/careers');
              }}
            >
              CAREERS
            </a>
            <a
              href={SOCIAL_LINKS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__nav-link site-footer__nav-link--instagram"
            >
              Instagram ↗
            </a>
          </nav>
        </div>

        <div className="site-footer__brands-strip">
          <span className="site-footer__brands-label">OUR CONCEPTS</span>
          <div className="site-footer__brands-list">
            {BRANDS.map((brand) => (
              <a
                key={brand.id}
                href={brand.url}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__brand-link"
              >
                {brand.name}
              </a>
            ))}
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            © {currentYear} The Kong Group. All rights reserved.
          </p>
          <a
            href="/admin"
            className="site-footer__admin-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
          >
            Admin Login
          </a>
        </div>
      </div>
    </footer>
  );
};
