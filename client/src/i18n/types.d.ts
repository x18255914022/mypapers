// next-intl is used untyped here: messages are extracted per area over time, so
// binding Messages to a partial ru.json would fail the build on every not-yet
// migrated key. t()/useTranslations return strings and unknown keys render the
// key itself, which is loud enough during manual passes.
export {};
