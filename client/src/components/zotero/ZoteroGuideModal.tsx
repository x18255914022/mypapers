"use client"

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

export function ZoteroGuideModal({
	open,
	onOpenChange,
	onConnect,
	connecting,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConnect?: () => void;
	connecting?: boolean;
}) {
	const t = useTranslations("zoteroGuide");
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>{t("title")}</DialogTitle>
				</DialogHeader>
				<ol className="space-y-4 text-sm">
					<li className="flex gap-3">
						<span className="font-semibold shrink-0">1.</span>
						<div>
							<p className="font-medium">{t("step1Title")}</p>
							<p className="text-muted-foreground mt-0.5">
								{t.rich("step1Body", {
									link: (chunks) => (
										<a
											href="https://www.zotero.org/user/login"
											target="_blank"
											rel="noopener noreferrer"
											className="underline underline-offset-2 hover:text-foreground"
										>
											{chunks}
										</a>
									),
								})}
							</p>
						</div>
					</li>
				<li className="flex gap-3">
					<span className="font-semibold shrink-0">2.</span>
					<div className="space-y-2">
						<p className="font-medium">{t("step2Title")}</p>
						<p className="text-muted-foreground mt-0.5">
							{t("step2Body")}
						</p>
						<img
							src="/zotero-desktop-sync-button.png"
							alt={t("step2ImageAlt")}
							className="border w-full object-cover"
						/>
					</div>
				</li>
					<li className="flex gap-3">
						<span className="font-semibold shrink-0">3.</span>
						<div>
							<p className="font-medium">{t("step3Title")}</p>
							<p className="text-muted-foreground mt-0.5">
								{t("step3Body")}
							</p>
						</div>
					</li>
				</ol>
				<DialogFooter>
					{onConnect ? (
						<>
							<Button variant="outline" onClick={() => onOpenChange(false)} disabled={connecting}>
								{t("cancel")}
							</Button>
							<Button onClick={onConnect} disabled={connecting}>
								{connecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
								{t("connect")}
							</Button>
						</>
					) : (
						<Button onClick={() => onOpenChange(false)}>{t("gotIt")}</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
