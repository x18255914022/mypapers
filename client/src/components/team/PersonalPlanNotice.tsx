"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { fetchFromApi } from "@/lib/api";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PersonalPlanNoticeProps {
    teamName: string;
    // Ask right away, as someone becomes covered by the team.
    askNow?: boolean;
    onCanceled: () => void;
}

/**
 * Shown to someone a paid team covers while their personal plan still renews.
 * Canceling stops it renewing; they keep it to the end of the period they've paid for.
 */
export function PersonalPlanNotice({ teamName, askNow = false, onCanceled }: PersonalPlanNoticeProps) {
    const t = useTranslations("personalPlan");
    const [asking, setAsking] = useState(askNow);
    const [canceling, setCanceling] = useState(false);

    const cancel = async () => {
        setCanceling(true);
        try {
            const { current_period_end }: { current_period_end: string | null } = await fetchFromApi(
                "/api/organization/personal-plan/cancel",
                { method: "POST" },
            );
            const until = current_period_end
                ? t("toastUntil", { date: new Date(current_period_end).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) })
                : "";
            toast.success(t("toastSuccess", { until }));
            setAsking(false);
            onCanceled();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("toastError"));
        } finally {
            setCanceling(false);
        }
    };

    return (
        <>
            <Alert>
                <CreditCard className="h-4 w-4" />
                <AlertDescription className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <span>
                        {t("notice", { teamName })}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => setAsking(true)} className="shrink-0">
                        {t("cancelButton")}
                    </Button>
                </AlertDescription>
            </Alert>

            <AlertDialog open={asking} onOpenChange={(open) => !canceling && setAsking(open)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("dialogTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("dialogDescription", { teamName })}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={canceling}>{t("keepPaying")}</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={canceling}
                            onClick={(e) => {
                                e.preventDefault();
                                cancel();
                            }}
                        >
                            {canceling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t("confirmCancel")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
