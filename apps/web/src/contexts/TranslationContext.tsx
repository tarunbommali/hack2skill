'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Translation type
type Messages = {
    nav: Record<string, string>;
    home: Record<string, string>;
    prices: Record<string, string>;
    breadcrumb: Record<string, string>;
    common: Record<string, string>;
};

type Locale = 'en' | 'hi' | 'te' | 'ta' | 'kn';

interface TranslationContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (path: string) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

// Import all translations
import enMessages from '../../messages/en.json';
import hiMessages from '../../messages/hi.json';
import teMessages from '../../messages/te.json';
import taMessages from '../../messages/ta.json';
import knMessages from '../../messages/kn.json';

const messages: Record<Locale, Messages> = {
    en: enMessages as Messages,
    hi: hiMessages as Messages,
    te: teMessages as Messages,
    ta: taMessages as Messages,
    kn: knMessages as Messages,
};

export function TranslationProvider({ children }: { children: ReactNode }) {
    const [locale, setLocale] = useState<Locale>('en');

    const t = (path: string): string => {
        const parts = path.split('.');
        let value: any = messages[locale];

        for (const part of parts) {
            value = value?.[part];
            if (value === undefined) return path;
        }

        return value as string;
    };

    return (
        <TranslationContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </TranslationContext.Provider>
    );
}

export function useTranslation() {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error('useTranslation must be used within TranslationProvider');
    }
    return context;
}

// Hook for specific namespace
export function useTranslations(namespace: string) {
    const { t } = useTranslation();
    return (key: string) => t(`${namespace}.${key}`);
}

// Hook for locale
export function useLocale() {
    const { locale } = useTranslation();
    return locale;
}
