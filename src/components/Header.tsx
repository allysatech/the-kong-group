import React, { useEffect, useRef, useState } from 'react';
import { BRANDS, NAV_ITEMS, NavItem } from '../data/brands';

export type ActiveNavKey = 'HOME' | 'ABOUT' | 'OUR BRANDS' | 'CAREERS';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string, sectionId?: string) => void;
  lightSurfaceOverride?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  lightSurfaceOverride = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeKey, setActiveKey] = useState<ActiveNavKey>(
    currentPath.startsWith('/careers') ? 'CAREERS' : 'HOME'
  );
  const [isLightSurface, setIsLightSurface] = useState(lightSurfaceOverride);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const capsuleRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    if (currentPath.startsWith('/careers')) {
      setActiveKey('CAREERS');
      setIsLightSurface(
        currentPath.startsWith('/careers/apply') || lightSurfaceOverride
      );
      return;
    }

    setIsLightSurface(false);

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const aboutEl = document.getElementById('about');
      const brandsEl = document.getElementById('brands');
      const careersEl = document.getElementById('careers');

      const probeY = y + 120;
      if (careersEl && probeY >= careersEl.offsetTop) {
        setActiveKey('CAREERS');
        setIsLightSurface(true);
      } else if (brandsEl && probeY >= brandsEl.offsetTop) {
        setActiveKey('OUR BRANDS');
        setIsLightSurface(false);
      } else if (aboutEl && probeY >= aboutEl.offsetTop) {
        setActiveKey('ABOUT');
        setIsLightSurface(true);
      } else {
        setActiveKey('HOME');
        setIsLightSurface(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath, lightSurfaceOverride]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (currentPath === '/careers') {
        const positionsEl = document.getElementById('open-positions');
        if (positionsEl && window.scrollY + 90 >= positionsEl.offsetTop) {
          setIsLightSurface(true);
        } else {
          setIsLightSurface(false);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  // Sliding active pill indicator
  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = linkRefs.current[activeKey];
      const capsuleEl = capsuleRef.current;
      if (!activeEl || !capsuleEl) return;

      const capsuleRect = capsuleEl.getBoundingClientRect();
      const linkRect = activeEl.getBoundingClientRect();
      setIndicatorStyle({
        left: linkRect.left - capsuleRect.left,
        width: linkRect.width,
        opacity: 1,
      });
    };

    const raf = requestAnimationFrame(updateIndicator);
    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeKey, scrolled]);

  const handleItemClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    event.preventDefault();
    setMenuOpen(false);
    if (item.route === 'careers') {
      onNavigate('/careers');
    } else {
      onNavigate('/', item.sectionId);
    }
  };

  const logoSrc = isLightSurface
    ? '/assets/logo/the-kong-group-logo.png'
    : '/assets/logo/the-kong-group-logo-white.png';

  return (
    <header
      className={`glass-nav${scrolled ? ' glass-nav--scrolled' : ''}${
        isLightSurface ? ' glass-nav--light-surface' : ''
      }`}
      role="banner"
    >
      {/* Desktop Floating Liquid Glass Capsule Bar */}
      <div className="glass-nav__desktop-row">
        <a
          href="/"
          className="glass-nav__brand-slot glass-nav__brand-slot--visible"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/', 'home');
          }}
          aria-label="The Kong Group — Return to home"
        >
          <img
            src={logoSrc}
            width={807}
            height={487}
            alt="The Kong Group"
            className="glass-nav__logo"
            decoding="sync"
            draggable={false}
          />
        </a>

        <nav className="glass-nav__capsule-wrap" aria-label="Primary navigation">
          <div ref={capsuleRef} className="glass-nav__capsule">
            <span
              className="glass-nav__indicator"
              aria-hidden="true"
              style={{
                width: `${indicatorStyle.width}px`,
                transform: `translate3d(${indicatorStyle.left}px, 0, 0)`,
                opacity: indicatorStyle.opacity,
              }}
            />
            <ul className="glass-nav__list">
              {NAV_ITEMS.map((item) => {
                const isActive = activeKey === item.label;
                return (
                  <li key={item.label}>
                    <a
                      ref={(el) => {
                        linkRefs.current[item.label] = el;
                      }}
                      href={item.href}
                      onClick={(e) => handleItemClick(e, item)}
                      className={`glass-nav__link${
                        isActive ? ' glass-nav__link--active' : ''
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="glass-nav__right-slot">
          <a
            href="#inquiries"
            className="glass-nav__inquiries-btn"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('inquiries')?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'auto'
                  : 'smooth',
                block: 'start',
              });
            }}
          >
            INQUIRIES
          </a>
        </div>
      </div>

      {/* Mobile Header + Glass Hamburger Drawer */}
      <div className="glass-nav__mobile-bar">
        <a
          href="/"
          className="glass-nav__mobile-brand"
          aria-label="The Kong Group — Return to home"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            onNavigate('/', 'home');
          }}
        >
          <img
            src={logoSrc}
            width={807}
            height={487}
            alt="The Kong Group"
            className="glass-nav__logo glass-nav__logo--mobile"
            decoding="sync"
            draggable={false}
          />
        </a>

        <button
          type="button"
          className={`glass-nav__menu-btn${
            menuOpen ? ' glass-nav__menu-btn--open' : ''
          }`}
          aria-expanded={menuOpen}
          aria-controls="mobile-glass-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span>MENU</span>
          <span className="glass-nav__menu-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-glass-drawer"
          className="glass-nav__mobile-drawer"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <ul className="glass-nav__mobile-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeKey === item.label;
              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={`glass-nav__mobile-link${
                      isActive ? ' glass-nav__mobile-link--active' : ''
                    }`}
                    onClick={(e) => handleItemClick(e, item)}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="glass-nav__mobile-divider" aria-hidden="true" />
          <p className="glass-nav__mobile-brands-label">OUR BRANDS</p>
          <ul className="glass-nav__mobile-brands">
            {BRANDS.map((brand) => (
              <li key={brand.id}>
                <a
                  href={brand.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-nav__mobile-brand-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{brand.name}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};
