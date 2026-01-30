// Supported locales
export const locales = ['en', 'hi', 'te', 'ta', 'kn'] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, { name: string; nativeName: string }> = {
    en: { name: 'English', nativeName: 'English' },
    hi: { name: 'Hindi', nativeName: 'हिन्दी' },
    te: { name: 'Telugu', nativeName: 'తెలుగు' },
    ta: { name: 'Tamil', nativeName: 'தமிழ்' },
    kn: { name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
};

export const defaultLocale: Locale = 'en';
