import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  value: string;
  placeholder: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  variant?: 'filter' | 'form';
  allowEmpty?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  value,
  placeholder,
  options,
  onChange,
  ariaLabel,
  variant = 'filter',
  allowEmpty = true,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const allOptions = useMemo<CustomSelectOption[]>(
    () => (allowEmpty ? [{ value: '', label: placeholder }, ...options] : options),
    [allowEmpty, placeholder, options]
  );

  const selectedOption = allOptions.find((opt) => opt.value === value);
  const selectedLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !value;

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const currentIdx = allOptions.findIndex((opt) => opt.value === value);
        setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return next;
    });
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        const currentIdx = allOptions.findIndex((opt) => opt.value === value);
        setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
        setOpen(true);
      } else {
        setActiveIndex((prev) => Math.min(allOptions.length - 1, prev + 1));
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        const currentIdx = allOptions.findIndex((opt) => opt.value === value);
        setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
        setOpen(true);
      } else {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (open && activeIndex >= 0 && allOptions[activeIndex]) {
        event.preventDefault();
        handleSelect(allOptions[activeIndex].value);
      } else if (!open) {
        event.preventDefault();
        handleToggle();
      }
    } else if (event.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`custom-select custom-select--${variant}${
        open ? ' custom-select--open' : ''
      }`}
    >
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={`custom-select__trigger custom-select__trigger--${variant}${
          isPlaceholder ? ' custom-select__trigger--placeholder' : ''
        }`}
      >
        <span className="custom-select__label">{selectedLabel}</span>
        <svg
          className="custom-select__chevron"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.25 4.5L6 8.25L9.75 4.5"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="custom-select__menu"
        >
          {allOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={opt.value || '__default'}
                role="option"
                aria-selected={isSelected}
                className={`custom-select__option${
                  isSelected ? ' custom-select__option--selected' : ''
                }${
                  isHighlighted ? ' custom-select__option--active' : ''
                }`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleSelect(opt.value)}
              >
                <span>{opt.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
