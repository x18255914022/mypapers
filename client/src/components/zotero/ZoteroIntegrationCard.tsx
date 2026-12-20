"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { refreshActivePapers, useActivePapers } from "@/hooks/useActivePapers";
import { isPaidPlan, isPaperUploadAtLimit, useSubscription } from "@/hooks/useSubscription";
import { fetchFromApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Loader2, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ZoteroGuideModal } from "./ZoteroGuideModal";
import { ZoteroLibraryModal } from "./ZoteroLibraryModal";
import {
	ZoteroImportResponse,
	ZoteroImportStatusItem,
	ZoteroLibraryItem,
	ZoteroLibraryResponse,
	ZoteroStatus,
	ZoteroSyncResponse,
} from "./types";
import {
	computeImportProgress,
	defaultZoteroSelection,
	describeFailureGroup,
	FailureGroup,
	formatZoteroLastSynced,
	groupFailures,
} from "./utils";

function toastFailureGroups(heading: string, groups: FailureGroup[]) {
	toast.error(heading, {
		description: (
			<ul className="mt-1 space-y-2 list-none">
				{groups.map((group) => (
					<li key={group.message}>
						<span className="block">{group.message}</span>
						<span className="block text-xs mt-0.5 opacity-75">
							{describeFailureGroup(group)}
						</span>
					</li>
				))}
			</ul>
		),
		duration: 15000,
	});
}

export function ZoteroIntegrationCard() {
	const t = useTranslations("zoteroCard");
	const { user } = useAuth();
	const router = useRouter();
	const searchParams = useSearchParams();

	const { subscription, refetch: refetchSubscription } = useSubscription();
	const { papers } = useActivePapers();
	const atPaperLimit = isPaperUploadAtLimit(subscription);
	const paperUploadsRemaining = subscription?.usage?.paper_uploads_remaining ?? null;
	const paperUploadsTotal = subscription?.limits?.paper_uploads ?? null;
	const paperUploadsUsed = subscription?.usage?.paper_uploads ?? null;
	const hasAutoSync = isPaidPlan(subscription?.plan);
	const [zoteroStatus, setZoteroStatus] = useState<ZoteroStatus | null>(null);
	const [zoteroLoading, setZoteroLoading] = useState(true);
	const [zoteroActionLoading, setZoteroActionLoading] = useState(false);
	const [zoteroImportLoading, setZoteroImportLoading] = useState(false);
	const [zoteroSyncLoading, setZoteroSyncLoading] = useState(false);
	const [recentImports, setRecentImports] = useState<ZoteroImportStatusItem[]>([]);
	const [recentImportsLoaded, setRecentImportsLoaded] = useState(false);
	const [importProgress, setImportProgress] = useState<number | null>(null);
	const [importTotal, setImportTotal] = useState<number | null>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const importDoneRef = useRef(false);
	const importingKeysRef = useRef<Set<string>>(new Set());

	const [showZoteroGuide, setShowZoteroGuide] = useState(false);
	const [showLibraryModal, setShowLibraryModal] = useState(false);
	const [libraryLoading, setLibraryLoading] = useState(false);
	const [libraryItems, setLibraryItems] = useState<ZoteroLibraryItem[]>([]);
	const [libraryRemainingSlots, setLibraryRemainingSlots] = useState(0);
	const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

	const fetchZoteroStatus = useCallback(async () => {
		setZoteroLoading(true);
		try {
			const data = await fetchFromApi("/api/auth/zotero/status");
			setZoteroStatus(data);
		} catch (error) {
			console.error("Failed to fetch Zotero status:", error);
			setZoteroStatus({ connected: false });
		} finally {
			setZoteroLoading(false);
		}
	}, []);

	const fetchRecentImports = useCallback(async () => {
		try {
			const data = await fetchFromApi("/api/zotero/import/status");
			setRecentImports(data.items ?? []);
		} catch {
			setRecentImports([]);
		} finally {
			setRecentImportsLoaded(true);
		}
	}, []);

	useEffect(() => {
		if (user) {
			fetchZoteroStatus();
		}
	}, [user, fetchZoteroStatus]);

	useEffect(() => {
		refetchSubscription();
	}, [papers.length, refetchSubscription]);

	useEffect(() => {
		if (user) refetchSubscription();
	}, [user?.id, refetchSubscription]);

	useEffect(() => {
		if (user && zoteroStatus?.connected) {
			setRecentImportsLoaded(false);
			fetchRecentImports();
		} else if (user && zoteroStatus && !zoteroStatus.connected) {
			setRecentImports([]);
			setRecentImportsLoaded(false);
		}
	}, [user, zoteroStatus?.connected, zoteroStatus, fetchRecentImports]);

	const hasSyncableImports = useMemo(
		() =>
			recentImports.some(
				(i) =>
					i.status === "completed" &&
					i.paper_id &&
					i.import_source === "pdf_attachment"
			),
		[recentImports]
	);

	const showSyncAnnotations = recentImportsLoaded && hasSyncableImports;

	// The import toast is transient, but /import/status keeps the reason on each
	// failed row — so the explanation survives a dismissed toast or a reload.
	const failedImportGroups = useMemo(() => {
		const failures = recentImports
			.filter((i) => i.status === "failed" && i.error_message)
			.map((i) => ({
				zotero_item_key: i.zotero_item_key,
				message: i.error_message as string,
			}));
		const keyToTitle = new Map(
			recentImports.map((i) => [i.zotero_item_key, i.title])
		);
		return groupFailures(failures, (key) => keyToTitle.get(key));
	}, [recentImports]);

	useEffect(() => {
		const zoteroParam = searchParams.get("zotero");
		if (!zoteroParam) return;

		if (zoteroParam === "connected") {
			toast.success(t("connectedToast"));
			setRecentImports([]);
			setRecentImportsLoaded(false);
			fetchZoteroStatus();
		} else if (zoteroParam === "error") {
			toast.error(t("connectFailedToast"));
		}

		router.replace("/settings");
	}, [searchParams, router, fetchZoteroStatus]);

	const handleZoteroConnect = async () => {
		setZoteroActionLoading(true);
		try {
			const data = await fetchFromApi("/api/auth/zotero/connect");
			if (data.auth_url) {
				window.location.href = data.auth_url;
			} else {
				toast.error(t("startConnectFailed"));
			}
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : t("startConnectFailed")
			);
		} finally {
			setZoteroActionLoading(false);
		}
	};

	const handleOpenLibraryModal = async () => {
		setLibraryLoading(true);
		setShowLibraryModal(true);
		try {
			const data: ZoteroLibraryResponse = await fetchFromApi("/api/zotero/library");
			const items = data.items ?? [];
			const remainingSlots = data.remaining_slots ?? 0;
			setLibraryItems(items);
			setLibraryRemainingSlots(remainingSlots);
			setSelectedKeys(
				defaultZoteroSelection(items, remainingSlots, hasAutoSync)
			);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : t("libraryLoadFailed"));
			setShowLibraryModal(false);
		} finally {
			setLibraryLoading(false);
		}
	};

	const handleZoteroImport = async (keysToImport: string[]) => {
		setShowLibraryModal(false);
		setZoteroImportLoading(true);
		importingKeysRef.current = new Set(keysToImport);
		setImportTotal(keysToImport.length);
		setImportProgress(0);

		importDoneRef.current = false;

		const finishImport = async () => {
			if (importDoneRef.current) return;
			if (pollRef.current) {
				clearInterval(pollRef.current);
				pollRef.current = null;
			}
			importDoneRef.current = true;
			setZoteroImportLoading(false);
			setImportProgress(100);
			setTimeout(() => {
				setImportProgress(null);
				setImportTotal(null);
				importingKeysRef.current = new Set();
			}, 1500);
			await fetchRecentImports();
		};

		const statusQuery = keysToImport
			.map((k) => `item_keys=${encodeURIComponent(k)}`)
			.join("&");

		const pollImportStatus = async () => {
			if (importDoneRef.current) return;
			try {
				const data = await fetchFromApi(
					`/api/zotero/import/status?${statusQuery}`,
				);
				if (importDoneRef.current) return;
				const items: ZoteroImportStatusItem[] = data.items ?? [];
				setRecentImports(items);
				setRecentImportsLoaded(true);
				const { progress } = computeImportProgress(
					items,
					importingKeysRef.current,
					keysToImport.length,
				);
				setImportProgress(progress);
			} catch {
				// ignore poll errors
			}
		};

		pollRef.current = setInterval(pollImportStatus, 1500);
		void pollImportStatus();

		try {
			const data: ZoteroImportResponse = await fetchFromApi("/api/zotero/import", {
				method: "POST",
				body: JSON.stringify({ item_keys: keysToImport }),
			});
			const parts: string[] = [];
			if (data.imported_count > 0) {
				parts.push(t("importedParts", { count: data.imported_count }));
			}
			if (data.skipped_already_imported > 0) {
				parts.push(t("alreadyImportedParts", { count: data.skipped_already_imported }));
			}
		const errorCount = data.errors?.length ?? 0;
		const hasDetailToast = errorCount > 0 && !!data.errors?.length;
		if (errorCount > 0 && !hasDetailToast) {
			parts.push(t("failedParts", { count: errorCount }));
		}
		if (data.imported_count > 0) {
			toast.success(t("importProcessing", { parts: parts.join("; ") }));
		} else if (errorCount > 0 && !hasDetailToast) {
			toast.error(parts.join("; ") || t("importFailed"));
		} else if (parts.length > 0) {
			toast.success(t("importPlain", { parts: parts.join("; ") }));
		} else if (!hasDetailToast) {
			toast.info(t("nothingToImport"));
		}
		if (hasDetailToast) {
			const keyToTitle = new Map(libraryItems.map((i) => [i.zotero_item_key, i.title]));
			toastFailureGroups(
				t("importErrorsHeading", { count: errorCount }),
				groupFailures(
					data.errors.map((e) => ({ zotero_item_key: e.zotero_item_key, message: e.error })),
					(key) => keyToTitle.get(key),
				),
			);
		}
			await finishImport();
			await refreshActivePapers();
			await refetchSubscription();
		} catch (error) {
			const msg = error instanceof Error ? error.message : t("importFailedGeneric");
			if (msg.includes("Upload limit") || msg.includes("paper upload limit")) {
				toast.warning(msg);
			} else {
				toast.error(msg);
			}
			await finishImport();
		}
	};

	const handleZoteroDisconnect = async () => {
		setZoteroActionLoading(true);
		try {
			const data = await fetchFromApi("/api/auth/zotero/disconnect", {
				method: "DELETE",
			});
			if (data.success) {
				toast.success(t("disconnectedToast"));
				setRecentImports([]);
				setRecentImportsLoaded(false);
				await fetchZoteroStatus();
			} else {
				toast.error(data.message || t("disconnectFailed"));
			}
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : t("disconnectFailed")
			);
		} finally {
			setZoteroActionLoading(false);
		}
	};

	const handleZoteroSync = async () => {
		setZoteroSyncLoading(true);
		try {
			const data: ZoteroSyncResponse = await fetchFromApi("/api/zotero/sync", { method: "POST" });
			const errors = data.errors ?? [];
			if (data.new_annotations_count > 0) {
				toast.success(
					t("syncResult", { annotations: data.new_annotations_count, papers: data.synced_papers_count })
				);
			} else if (errors.length === 0) {
				toast.success(t("syncUpToDate"));
			}
			if (errors.length > 0) {
				const keyToTitle = new Map(errors.map((e) => [e.zotero_item_key, e.title ?? undefined]));
				toastFailureGroups(
					t("syncErrorsHeading", { count: errors.length }),
					groupFailures(
						errors.map((e) => ({ zotero_item_key: e.zotero_item_key, message: e.error })),
						(key) => keyToTitle.get(key),
					),
				);
			}
			await fetchZoteroStatus();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : t("syncFailed")
			);
		} finally {
			setZoteroSyncLoading(false);
		}
	};

	return (
		<>
				<div id="zotero" className="rounded-lg border p-4 space-y-3 scroll-mt-6">
					<div className="flex items-start justify-between gap-4">
						<div className="space-y-1">
							<img
								src="/logos/zotero_logo.svg"
								alt="Zotero"
								className="h-5 w-auto dark:brightness-0 dark:invert"
							/>
							{!zoteroLoading && zoteroStatus?.connected && (
								<p className="text-sm text-muted-foreground">
									{t("lastSynced")}{" "}
									{zoteroStatus.last_synced_at
										? formatZoteroLastSynced(zoteroStatus.last_synced_at)
										: t("notYet")}
								</p>
							)}
						{!zoteroLoading && !zoteroStatus?.connected && (
							<p className="text-sm text-muted-foreground">
								{t("tagline")}
							</p>
						)}
						{!zoteroLoading && (
							<p className="text-sm text-muted-foreground">
								<button
									type="button"
									onClick={() => setShowZoteroGuide(true)}
									className="underline underline-offset-2 hover:text-foreground transition-colors"
								>
									{t("instructions")}
								</button>
							</p>
						)}
						</div>
						{zoteroLoading ? (
							<Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
						) : zoteroStatus?.connected ? (
							<div className="flex items-center gap-2 shrink-0">
								{showSyncAnnotations && (
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="h-7 w-7"
										onClick={handleZoteroSync}
										disabled={zoteroSyncLoading || zoteroImportLoading || zoteroActionLoading}
										title={t("syncAnnotations")}
										aria-label={t("syncAnnotations")}
									>
										<RefreshCw className={`h-4 w-4 ${zoteroSyncLoading ? "animate-spin" : ""}`} />
									</Button>
								)}
								<Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-400">
									{t("connected")}
								</Badge>
							</div>
						) : null}
					</div>

				{zoteroLoading ? (
					<p className="text-sm text-muted-foreground">{t("checking")}</p>
				) : zoteroStatus?.connected ? (
				<div className="space-y-3">
				<p className="text-sm text-muted-foreground">
					{t("intro")}{" "}
					{hasAutoSync
						? t("autoSyncNote")
						: <>{t("manualSyncNote")} <a href="/pricing" className="underline underline-offset-2 hover:text-foreground transition-colors">{t("upgradeLink")}</a> {t("upgradeSuffix")}</>
					}
				</p>
					{paperUploadsRemaining !== null && paperUploadsTotal !== null && paperUploadsUsed !== null && (
						<p className="text-xs text-muted-foreground">
							{atPaperLimit
								? t("paperLimitReached", { used: paperUploadsUsed, total: paperUploadsTotal })
								: t("slotsLeft", { count: paperUploadsRemaining, used: paperUploadsUsed, total: paperUploadsTotal })}
						</p>
					)}
			<div className="flex flex-wrap gap-2">
				<Button
					type="button"
					onClick={handleOpenLibraryModal}
					disabled={zoteroImportLoading || zoteroActionLoading || atPaperLimit}
				>
					{zoteroImportLoading ? (
						<Loader2 className="h-4 w-4 animate-spin mr-2" />
					) : null}
					{t("import")}
				</Button>
				<Button
					type="button"
					variant="outline"
					onClick={handleZoteroDisconnect}
					disabled={zoteroActionLoading || zoteroImportLoading}
				>
					{zoteroActionLoading ? (
						<Loader2 className="h-4 w-4 animate-spin mr-2" />
					) : null}
					{t("disconnect")}
				</Button>
			</div>
					{importProgress !== null && importTotal !== null && (
						<Progress value={importProgress} />
					)}
					{failedImportGroups.length > 0 && (
						<div className="rounded-md bg-muted p-3 space-y-2">
							<p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
								{t("someFailed")}
							</p>
							<ul className="space-y-2 list-none">
								{failedImportGroups.map((group) => (
									<li key={group.message}>
										<p className="text-sm">{group.message}</p>
										<p className="text-xs text-muted-foreground">
											{describeFailureGroup(group)}
										</p>
									</li>
								))}
							</ul>
						</div>
					)}
					</div>
					) : (
						<div className="space-y-3">
							<p className="text-sm text-muted-foreground">
								{t("description")}
							</p>
							<p className="text-sm text-muted-foreground">
								{t("oneWayLead")}
								<span className="font-medium text-foreground">{t("oneWayTerm")}</span>
								{t("oneWayTail")}
							</p>
							<Button
								type="button"
								onClick={() => setShowZoteroGuide(true)}
								disabled={zoteroActionLoading}
							>
								{zoteroActionLoading ? (
									<Loader2 className="h-4 w-4 animate-spin mr-2" />
								) : null}
								{t("connect")}
							</Button>
						</div>
					)}
				</div>
		<ZoteroLibraryModal
			open={showLibraryModal}
			onOpenChange={setShowLibraryModal}
			loading={libraryLoading}
			items={libraryItems}
			remainingSlots={libraryRemainingSlots}
			selectedKeys={selectedKeys}
			onSelectionChange={setSelectedKeys}
			onImport={handleZoteroImport}
		/>
		<ZoteroGuideModal
			open={showZoteroGuide}
			onOpenChange={setShowZoteroGuide}
			onConnect={zoteroStatus?.connected ? undefined : handleZoteroConnect}
			connecting={zoteroActionLoading}
		/>
		</>
	);
}
