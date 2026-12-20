"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Team, TeamInvitation } from "@/lib/schema";
import { Check, CircleCheck, Copy } from "lucide-react";

interface TeamSetupCompleteProps {
    team: Team;
    invitations: TeamInvitation[];
    onDone: () => void;
}

export function TeamSetupComplete({ team, invitations, onDone }: TeamSetupCompleteProps) {
    const t = useTranslations("teamComplete");
    const [copied, setCopied] = useState(false);
    const joinUrl = `${window.location.origin}/team`;
    const message = t("inviteMessage", { name: team.name, joinUrl });

    const copy = async () => {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="rounded-lg border p-6 space-y-6">
            <div className="flex items-start gap-3">
                <CircleCheck className="h-6 w-6 text-green-600 shrink-0" />
                <div className="space-y-1">
                    <h2 className="text-xl font-semibold">{t("readyTitle", { name: team.name })}</h2>
                    <p className="text-sm text-muted-foreground">
                        {invitations.length > 0
                            ? t("invitationsSent", { count: invitations.length })
                            : t("noInvitations")}
                    </p>
                </div>
            </div>

            {invitations.length > 0 && (
                <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t("letTeamKnow")}</h3>
                    <p className="text-sm text-muted-foreground">
                        {t("letTeamKnowBody")}
                    </p>
                    <div className="rounded-md bg-muted p-3 text-sm">{message}</div>
                    <Button variant="outline" size="sm" onClick={copy}>
                        {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                        {copied ? t("copied") : t("copyMessage")}
                    </Button>
                </div>
            )}

            <Button onClick={onDone}>{t("goToTeam")}</Button>
        </section>
    );
}
