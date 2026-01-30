'use client';

import { useState, useRef, useEffect } from 'react';
import { locales, localeNames, type Locale } from '../i18n/config';
import { useTranslation } from '../contexts/TranslationContext';
import '../app/neumorphic.css';

interface LanguageSwitcherProps {
    currentLocale?: string;
}

export default function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { locale, setLocale } = useTranslation();

    // Use context locale or prop
    const activeLocale = (currentLocale as Locale) || locale;

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const switchLocale = (newLocale: Locale) => {
        setLocale(newLocale);
        setIsOpen(false);
    };

    const currentLocaleData = localeNames[activeLocale as Locale] || localeNames.en;

    return (
        <div className="neumo-language-switcher" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="neumo-language-button"
                aria-label="Change language"
                aria-expanded={isOpen}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="neumo-language-icon"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
                </svg>
                <span className="neumo-language-text">{currentLocaleData.nativeName}</span>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    className={`neumo-language-chevron ${isOpen ? 'rotate' : ''}`}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
            </button>

            {isOpen && (
                <div className="neumo-language-dropdown">
                    {locales.map((loc) => {
                        const isActive = activeLocale === loc;
                        const localeData = localeNames[loc];

                        return (
                            <button
                                key={loc}
                                onClick={() => switchLocale(loc)}
                                className={`neumo-language-option ${isActive ? 'active' : ''}`}
                            >
                                <div className="neumo-language-option-text">
                                    <span className="neumo-language-option-native">{localeData.nativeName}</span>
                                    <span className="neumo-language-option-name">{localeData.name}</span>
                                </div>
                                {isActive && (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={3}
                                        stroke="currentColor"
                                        className="neumo-language-check"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
