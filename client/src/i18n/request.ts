import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "./config";

export default getRequestConfig(async () => {
	// Language is a user preference stored in a cookie; no localized routes.
	// Reading the cookie keeps every root layout server-rendered and lets the
	// choice survive reloads without putting the locale in the URL.
	const store = await cookies();
	const requested = store.get("op_locale")?.value as Locale | undefined;
	const locale: Locale = requested && locales.includes(requested) ? requested : defaultLocale;

	return {
		locale,
		// setRequestLocale in each root layout makes static rendering use this
		// locale instead of re-reading the cookie per render.
		requestLocale: locale,
		messages: (await import(`../../messages/${locale}.json`)).default,
	};
});
