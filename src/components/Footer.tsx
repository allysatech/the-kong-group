import React from 'react';
import { BRANDS, SOCIAL_LINKS } from '../data/brands';

interface FooterProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

const INQUIRY_DESKS = [
  {
    label: '01 / Real Estate',
    title: 'Leasing',
    email: 'leasing@thekonggroup.my',
  },
  {
    label: '02 / Commercial',
    title: 'Partnerships',
    email: 'partners@thekonggroup.my',
  },
  {
    label: '03 / Press',
    title: 'Media',
    email: 'corporate@thekonggroup.my',
  },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="inquiries" className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div className="site-footer__inquiries">
          {INQUIRY_DESKS.map((desk) => (
            <div key={desk.title} className="site-footer__inquiry-tile">
              <p className="site-footer__inquiry-label">{desk.label}</p>
              <h3 className="site-footer__inquiry-title">{desk.title}</h3>
              <a
                href={`mailto:${desk.email}`}
                className="site-footer__inquiry-email"
              >
                {desk.email}
              </a>
            </div>
          ))}
        </div>

        <div className="site-footer__grid">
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
              Malaysian lifestyle, food and beverage group bringing together
              distinctive dining concepts and memorable experiences.
            </p>
            <p className="site-footer__tagline">See you at the table.</p>
          </div>

          <nav
            className="site-footer__col"
            aria-label="Footer navigation"
          >
            <p className="site-footer__col-title">Navigation</p>
            <ul className="site-footer__col-list">
              <li>
                <a
                  href="/"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'home');
                  }}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'about');
                  }}
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="#brands"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'brands');
                  }}
                >
                  Our Brands
                </a>
              </li>
              <li>
                <a
                  href="/careers"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/careers');
                  }}
                >
                  Careers
                </a>
              </li>
            </ul>
          </nav>

          <div className="site-footer__col">
            <p className="site-footer__col-title">Brands</p>
            <ul className="site-footer__col-list">
              {BRANDS.map((brand) => (
                <li key={brand.id}>
                  <a
                    href={brand.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-footer__link"
                  >
                    {brand.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <p className="site-footer__col-title">Connect</p>
            <ul className="site-footer__col-list">
              <li>
                <a
                  href={SOCIAL_LINKS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-footer__link"
                >
                  Instagram {SOCIAL_LINKS.instagramHandle}
                </a>
              </li>
              <li>
                <a
                  href="/careers"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/careers');
                  }}
                >
                  Careers Portal
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  className="site-footer__link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                >
                  Admin Login
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            © {currentYear} The Kong Group. All rights reserved.
          </p>
          <span className="site-footer__country">Malaysia</span>
        </div>
      </div>
    </footer>
  );
};
