"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    BookOpen,
    Info,
    Library,
    Loader2,
    PlusCircle,
    UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { ApiError, fetchFromApi } from "@/lib/api";
import { MinimalJob } from "@/lib/schema";
import { uploadFromUrlWithFallbackForProject } from "@/lib/uploadUtils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import AddFromLibrary from "@/components/AddFromLibrary";
import { PdfDropzone } from "@/components/PdfDropzone";
import { ZoteroUploadCta } from "@/components/zotero";
import {
    getProjectPaperHardLimit,
    isPaperUploadAtLimit,
    isProjectPaperAtLimit,
    isProjectPaperNearLimit,
    libraryPaperLimitMessage,
    useSubscription,
} from "@/hooks/useSubscription";
import { useProjectWorkspace } from "@/components/project/ProjectWorkspaceProvider";
import { useTranslations } from "next-intl";

const refusalMessage = (err: unknown): string | null =>
    err instanceof ApiError && err.status === 403 ? err.message : null;

// The full "add papers to project" flow: choose upload vs. library, drop PDFs,
// import from URL — with per-project and per-plan limit handling. Opened from
// anywhere in the workspace via setAddPapersOpen.
export function AddPapersSheet() {
    const t = useTranslations("addPapers");
    const {
        projectId,
        papers,
        refetchPapers,
        addPapersOpen,
        setAddPapersOpen,
        addPapersInitialView,
        addUploadJobs,
    } = useProjectWorkspace();
    const { subscription } = useSubscription();

    const [view, setView] = useState<"initial" | "upload" | "library">("initial");

    // Deep-link: land on the view the opener asked for (upload/library).
    useEffect(() => {
        if (addPapersOpen) {
            setView(addPapersInitialView);
        }
    }, [addPapersOpen, addPapersInitialView]);
    const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
    const [pdfUrl, setPdfUrl] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    // Paper limits are plan-dependent. While the subscription loads the limit is
    // unknown and nothing is gated; the limits apply once the plan is known.
    const paperHardLimit = getProjectPaperHardLimit(subscription);
    const currentPaperCount = papers.length;
    const isAtPaperWarningLimit = isProjectPaperNearLimit(subscription, currentPaperCount);
    const isAtPaperHardLimit = isProjectPaperAtLimit(subscription, currentPaperCount);
    const remainingPaperSlots = paperHardLimit === null ? null : Math.max(0, paperHardLimit - currentPaperCount);

    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen && isAtPaperHardLimit) {
            toast.error(t("projectMaxPapers", { max: paperHardLimit ?? 0 }));
            return;
        }
        setAddPapersOpen(isOpen);
        if (!isOpen) {
            setView("initial");
        }
    };

    const handleFileSelect = async (files: File[]) => {
        if (isAtPaperHardLimit) {
            toast.error(t("projectMaxPapers", { max: paperHardLimit ?? 0 }));
            return;
        }
        if (isPaperUploadAtLimit(subscription)) {
            setUploadError(libraryPaperLimitMessage(subscription));
            return;
        }
        if (remainingPaperSlots !== null && files.length > remainingPaperSlots) {
            toast.error(t("slotsOnly", { count: remainingPaperSlots, limit: paperHardLimit ?? 0 }));
            return;
        }
        setUploadError(null);
        const newJobs: MinimalJob[] = [];
        if (files.length > 0) {
            setAddPapersOpen(false);
        }
        for (const file of files) {
            const formData = new FormData();
            formData.append("file", file);

            try {
                const response = await fetchFromApi(`/api/paper/upload?project_id=${projectId}`, {
                    method: "POST",
                    body: formData,
                });
                newJobs.push({ jobId: response.job_id, fileName: file.name });
            } catch (err) {
                console.error(err);
                const refusal = refusalMessage(err);
                toast.error(refusal ?? t("uploadFailed", { name: file.name }));
                if (refusal) break;
            }
        }
        addUploadJobs(newJobs);
    };

    const handlePdfUrl = async (url: string) => {
        if (isAtPaperHardLimit) {
            toast.error(t("projectMaxPapers", { max: paperHardLimit ?? 0 }));
            setIsUrlDialogOpen(false);
            return;
        }
        if (isPaperUploadAtLimit(subscription)) {
            setUploadError(libraryPaperLimitMessage(subscription));
            setIsUrlDialogOpen(false);
            return;
        }
        setIsUploading(true);
        try {
            const job = await uploadFromUrlWithFallbackForProject(url, projectId);
            addUploadJobs([{ jobId: job.jobId, fileName: job.fileName }]);
            setAddPapersOpen(false);
        } catch (serverError) {
            console.error("Both client and server-side fetches failed:", serverError);
            setUploadError(refusalMessage(serverError) ?? t("urlUploadFailed", { url }));
        } finally {
            setIsUploading(false);
            setIsUrlDialogOpen(false);
        }
    };

    const handleDialogConfirm = async () => {
        if (pdfUrl) {
            await handlePdfUrl(pdfUrl);
        }
        setIsUrlDialogOpen(false);
        setPdfUrl("");
    };

    const viewTitle =
        view === "upload" ? t("titleUpload") : view === "library" ? t("titleLibrary") : t("titleInitial");
    const viewDescription =
        view === "upload"
            ? t("descUpload")
            : view === "library"
                ? t("descLibrary")
                : t("descInitial");

    return (
        <>
            <Sheet open={addPapersOpen} onOpenChange={handleOpenChange}>
                <SheetContent className="sm:max-w-[90vw]! w-[90vw] overflow-y-auto">
                    <SheetHeader className="border-b px-6 pb-3">
                        <div className="flex items-center gap-2">
                            {view !== "initial" && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="-ml-2 h-7 w-7"
                                    onClick={() => setView("initial")}
                                    aria-label={t("back")}
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            )}
                            <SheetTitle>{viewTitle}</SheetTitle>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {viewDescription}{" "}
                            {paperHardLimit !== null && (
                                <span className="text-muted-foreground/70">
                                    {t("papersInProject", { current: currentPaperCount, max: paperHardLimit })}
                                </span>
                            )}
                        </p>
                    </SheetHeader>
                    <div className="px-6">
                        {/* Limit callout only when it actually matters */}
                        {(isAtPaperHardLimit || isAtPaperWarningLimit) && (
                            <div className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-sm ${isAtPaperHardLimit ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300' : 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'}`}>
                                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                                {isAtPaperHardLimit ? (
                                    <p>{t("hardLimitWarning", { max: paperHardLimit ?? 0 })}</p>
                                ) : (
                                    <p>
                                        {t.rich("softLimitWarning", {
                                            slots: remainingPaperSlots ?? 0,
                                            plans: (chunks) => <Link href="/pricing" className="font-medium underline">{chunks}</Link>,
                                        })}
                                    </p>
                                )}
                            </div>
                        )}

                        {view === "initial" && (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <button
                                    onClick={() => setView("upload")}
                                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                                >
                                    <div className="relative">
                                        <UploadCloud className="w-12 h-12 text-gray-400 group-hover:text-blue-500 mb-4 transition-colors" />
                                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                            <span className="text-xs font-medium text-blue-600 dark:text-blue-300"><PlusCircle className="h-4 w-4" /></span>
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-semibold group-hover:text-blue-600 transition-colors">{t("uploadCardTitle")}</h3>
                                    <p className="text-sm text-gray-500 text-center mt-1">
                                        {t("uploadCardDesc")}
                                    </p>
                                    <p className="text-xs mt-2 font-medium">
                                        {t("uploadCardHint")}
                                    </p>
                                </button>
                                <button
                                    onClick={() => setView("library")}
                                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                                >
                                    <div className="relative">
                                        <Library className="w-12 h-12 text-gray-400 group-hover:text-blue-500 mb-4 transition-colors" />
                                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                            <span className="text-xs font-medium text-blue-600 dark:text-blue-300"><BookOpen className="h-4 w-4" /></span>
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-semibold group-hover:text-blue-600 transition-colors">{t("libraryCardTitle")}</h3>
                                    <p className="text-sm text-gray-500 text-center mt-1">
                                        {t("libraryCardDesc")}
                                    </p>
                                    <p className="text-xs mt-2 font-medium">
                                        {t("libraryCardHint")}
                                    </p>
                                </button>
                            </div>
                        )}

                        {view === "upload" && (
                            <div>
                                <PdfDropzone onFileSelect={handleFileSelect} onUrlClick={() => setIsUrlDialogOpen(true)} disabled={isPaperUploadAtLimit(subscription) || isAtPaperHardLimit} />
                                <ZoteroUploadCta className="max-w-lg mx-auto w-full mt-6" />
                                {isPaperUploadAtLimit(subscription) && (
                                    <Alert variant="destructive" className="mt-4">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertTitle>{t("uploadLimitTitle")}</AlertTitle>
                                        <AlertDescription>
                                            {libraryPaperLimitMessage(subscription)}{" "}
                                            {subscription?.plan !== "team" && (
                                                <Link href="/pricing" className="font-bold underline">
                                                    {t("seePlans")}
                                                </Link>
                                            )}
                                        </AlertDescription>
                                    </Alert>
                                )}
                                {uploadError && <p className="text-red-500 mt-4">{uploadError}</p>}
                            </div>
                        )}

                        {view === "library" && (
                            <AddFromLibrary projectId={projectId} onPapersAdded={refetchPapers} projectPaperIds={papers.map(p => p.id)} onUploadClick={() => setView("upload")} remainingPaperSlots={remainingPaperSlots ?? undefined} paperHardLimit={paperHardLimit ?? undefined} />
                        )}
                    </div>
                </SheetContent>
            </Sheet>

            <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t("urlDialogTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("urlDialogDesc")}
                        </DialogDescription>
                    </DialogHeader>
                    <Input
                        type="url"
                        placeholder="https://arxiv.org/pdf/1706.03762v7"
                        value={pdfUrl}
                        onChange={(e) => setPdfUrl(e.target.value)}
                        className="mt-4"
                    />
                    <div className="flex justify-end gap-2 mt-4">
                        <Button variant="secondary" onClick={() => setIsUrlDialogOpen(false)}>
                            {t("cancel")}
                        </Button>
                        <Button onClick={handleDialogConfirm} disabled={!pdfUrl || isUploading}>
                            {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {t("submit")}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
