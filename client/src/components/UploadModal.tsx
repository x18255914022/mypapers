
"use client"

import { z } from "zod";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { PdfDropzone } from "@/components/PdfDropzone"
import { ZoteroUploadCta } from "@/components/zotero"
import PdfUploadTracker from "@/components/PdfUploadTracker"
import { MinimalJob } from "@/lib/schema"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { uploadFiles, uploadFromUrlWithFallback } from "@/lib/uploadUtils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import LoadingIndicator from "@/components/utils/Loading"

interface UploadModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    uploadLimit?: number;
    onUploadComplete?: (paperId: string) => void;
    /** Called when files are selected, allowing parent to handle upload with custom loading experience */
    onUploadStart?: (files: File[]) => void;
    /** Called when URL import is initiated, allowing parent to handle with custom loading experience */
    onUrlImportStart?: (url: string) => void;
}

function UrlImportDialog({
    open,
    onOpenChange,
    onImport,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onImport: (url: string) => void
}) {
    const t = useTranslations("uploadModal");
    
    const [url, setUrl] = useState("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const urlSchema = z.string().url({ message: t("invalidUrl") });

    const handleSubmit = () => {
        const result = urlSchema.safeParse(url);
        if (result.success) {
            onImport(url);
            onOpenChange(false);
            setUrl("");
            setErrorMessage(null);
        } else {
            setErrorMessage(result.error.issues[0].message);
        }
    }

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setUrl("");
            setErrorMessage(null);
        }
        onOpenChange(newOpen);
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("importFromUrl")}</DialogTitle>
                    <DialogDescription>
                        {t("importDescription")}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Input
                        placeholder={t("urlPlaceholder")}
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleSubmit()}
                    />
                    {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
                    <Button onClick={handleSubmit}>{t("import")}</Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

const DEFAULT_UPLOAD_LIMIT = 10;

export function UploadModal({ open, onOpenChange, uploadLimit = DEFAULT_UPLOAD_LIMIT, onUploadComplete, onUploadStart, onUrlImportStart }: UploadModalProps) {
    const t = useTranslations("uploadModal");
    const [jobs, setJobs] = useState<MinimalJob[]>([]);
    const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
    const [importError, setImportError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const UPLOAD_LIMIT = uploadLimit;

    const handleFileSelect = async (files: File[]) => {
        setImportError(null);
        if (jobs.length + files.length > UPLOAD_LIMIT) {
            setImportError(t("exceedsLimit", { limit: UPLOAD_LIMIT }));
            return;
        }

        // If parent wants to handle upload, close modal and delegate
        if (onUploadStart) {
            onOpenChange(false);
            onUploadStart(files);
            return;
        }

        setIsSubmitting(true);
        try {
            const newJobs = await uploadFiles(files);
            setJobs(prevJobs => [...prevJobs, ...newJobs]);
        } catch (error) {
            console.error("Failed to upload file", error);
            const errorMessage = error instanceof Error ? error.message : t("uploadFailed");
            setImportError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    }

    const onComplete = (paperId: string) => {
        onUploadComplete?.(paperId);
    }

    const onUrlClick = () => {
        if (jobs.length >= UPLOAD_LIMIT) {
            setImportError(t("atLimit", { limit: UPLOAD_LIMIT }));
            return;
        }
        setIsUrlDialogOpen(true);
    }

    const handleUrlImport = async (url: string) => {
        // If parent wants to handle upload, close modal and delegate
        if (onUrlImportStart) {
            onOpenChange(false);
            onUrlImportStart(url);
            return;
        }

        try {
            setImportError(null);
            if (jobs.length >= UPLOAD_LIMIT) {
                setImportError(t("atLimit", { limit: UPLOAD_LIMIT }));
                return;
            }
            setIsSubmitting(true);
            const newJob = await uploadFromUrlWithFallback(url);
            setJobs(prevJobs => [...prevJobs, newJob]);
        } catch (error) {
            console.error("Failed to import from URL", error);
            const errorMessage = error instanceof Error ? error.message : t("importFailed");
            setImportError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{t("title")}</DialogTitle>
                        <DialogDescription>
                            {t("description")}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {isSubmitting ? (
                            <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                <LoadingIndicator />
                                <p className="text-sm text-gray-600 dark:text-gray-400">{t("processing")}</p>
                            </div>
                        ) : (
                            <>
                                <PdfDropzone
                                    maxPapers={UPLOAD_LIMIT - jobs.length}
                                    disabled={jobs.length >= UPLOAD_LIMIT}
                                    onFileSelect={handleFileSelect}
                                    onUrlClick={onUrlClick}
                                />
                                <ZoteroUploadCta className="max-w-lg mx-auto w-full" />
                            </>
                        )}
                        {importError && (
                            <p className="text-red-500 text-sm mt-2">{importError}</p>
                        )}
                        <PdfUploadTracker initialJobs={jobs} onComplete={onComplete} />
                    </div>
                </DialogContent>
            </Dialog>
            <UrlImportDialog
                open={isUrlDialogOpen}
                onOpenChange={setIsUrlDialogOpen}
                onImport={handleUrlImport}
            />
        </>
    )
}
