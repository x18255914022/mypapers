"use client";

import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { locales, type Locale } from "@/i18n/config";

// Switches UI language without localized routes: writes the op_locale cookie and
// refreshes the current page so server components re-render with new messages.
export function LanguageSwitcher({ className }: { className?: string }) {
	const current = useLocale() as Locale;
	const router = useRouter();
	const [pending, startTransition] = useTransition();
	const [open, setOpen] = useState(false);

	const setLocale = (next: Locale) => {
		document.cookie = `op_locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
		setOpen(false);
		startTransition(() => router.refresh());
	};

	return (
		<div className="relative">
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				disabled={pending}
				className={className}
				aria-haspopup="menu"
				aria-expanded={open}
			>
				{current.toUpperCase()}
			</button>
			{open && (
				<ul role="menu" className="absolute right-0 z-50 mt-1 min-w-24 rounded-md border bg-popover p-1 text-popover-foreground shadow">
					{locales.map((l) => (
						<li key={l}>
							<button
								type="button"
								role="menuitem"
								onClick={() => setLocale(l)}
								className={`flex w-full items-center rounded-sm px-2 py-1 text-sm hover:bg-accent ${l === current ? "font-medium" : ""}`}
							>
								{l === "ru" ? "Русский" : "English"}
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
