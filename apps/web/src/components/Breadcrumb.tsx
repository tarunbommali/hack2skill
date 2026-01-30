'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import '../app/neumorphic.css';

export interface BreadcrumbItem {
    label: string;
    labelHi?: string;
    href?: string;
    icon?: ReactNode;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
    return (
        <nav className="neumo-breadcrumb" aria-label="Breadcrumb">
            <ol className="neumo-breadcrumb-list">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    const showSeparator = index < items.length - 1;

                    return (
                        <li key={index} className="neumo-breadcrumb-item">
                            {isLast ? (
                                <span className="neumo-breadcrumb-current">
                                    {item.icon && (
                                        <span className="neumo-breadcrumb-icon">{item.icon}</span>
                                    )}
                                    <span className="neumo-breadcrumb-text">
                                        {item.labelHi ? (
                                            <>
                                                <span className="neumo-breadcrumb-text-main">{item.labelHi}</span>
                                                <span className="neumo-breadcrumb-text-secondary">{item.label}</span>
                                            </>
                                        ) : (
                                            <span className="neumo-breadcrumb-text-main">{item.label}</span>
                                        )}
                                    </span>
                                </span>
                            ) : (
                                <Link
                                    href={item.href || '/'}
                                    className={`neumo-breadcrumb-link ${!item.label && item.icon ? 'neumo-breadcrumb-home' : ''}`}
                                >
                                    {item.icon && (
                                        <span className="neumo-breadcrumb-icon">{item.icon}</span>
                                    )}
                                    {item.label && (
                                        <span className="neumo-breadcrumb-text">
                                            {item.labelHi ? (
                                                <>
                                                    <span className="neumo-breadcrumb-text-main">{item.labelHi}</span>
                                                    <span className="neumo-breadcrumb-text-secondary">{item.label}</span>
                                                </>
                                            ) : (
                                                <span className="neumo-breadcrumb-text-main">{item.label}</span>
                                            )}
                                        </span>
                                    )}
                                </Link>
                            )}

                            {showSeparator && (
                                <span className="neumo-breadcrumb-separator" aria-hidden="true">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

// Preset breadcrumb configurations for common pages
export const breadcrumbPresets = {
    home: {
        label: 'Home',
        labelHi: 'मुख्य',
        href: '/',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
        ),
    },
    prices: {
        label: 'Prices',
        labelHi: 'मूल्य',
        href: '/prices',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
        ),
    },
    alerts: {
        label: 'Alerts',
        labelHi: 'चेतावनी',
        href: '/alerts',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
        ),
    },
    negotiation: {
        label: 'Negotiation',
        labelHi: 'बातचीत',
        href: '/negotiation',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
            </svg>
        ),
    },
    profile: {
        label: 'Profile',
        labelHi: 'प्रोफ़ाइल',
        href: '/profile',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
        ),
    },
};
