// Supported UI languages. Russian is the default; English is kept as a fallback
// so existing users and any locale-less context still render.
export const locales = ["ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ru";
