'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from '../contexts/TranslationContext';
import LanguageSwitcher from './LanguageSwitcher';
import '../app/neumorphic.css';

export default function NeumorphicNav() {
    const pathname = usePathname();
    const t = useTranslations('nav');
    const locale = useLocale();

    const navItems = [
        { href: '/', label: t('home') },
        { href: '/prices', label: t('prices') },
        { href: '/negotiation', label: t('negotiation') },
        { href: '/alerts', label: t('alerts') },
        { href: '/profile', label: t('profile') },
    ];

    return (
        <nav className="neumo-nav">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3">
                        <div className="neumo-icon" style={{ width: '50px', height: '50px', marginBottom: 0 }}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                            </svg>
                        </div>
                        <div>
                            <div className="font-bold text-lg" style={{ color: 'var(--neumo-text-primary)' }}>
                                {t('brand')}
                            </div>
                            <div className="text-xs" style={{ color: 'var(--neumo-text-muted)' }}>
                                {t('tagline')}
                            </div>
                        </div>
                    </Link>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`neumo-nav-item ${pathname === item.href ? 'neumo-nav-item-active' : ''}`}
                            >
                                {item.label}
                            </Link>
                        ))}

                        {/* Language Switcher */}
                        <div style={{ marginLeft: '1rem' }}>
                            <LanguageSwitcher currentLocale={locale} />
                        </div>

                        {/* Login/Profile */}
                        <Link
                            href="/login"
                            className="neumo-button-primary neumo-button"
                            style={{ padding: '0.75rem 1.5rem', marginLeft: '0.5rem' }}
                        >
                            <span className="relative z-10">{t('login')}</span>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden neumo-button" style={{ padding: '0.75rem' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '24px', height: '24px' }}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
}
