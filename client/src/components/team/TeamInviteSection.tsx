"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fetchFromApi } from "@/lib/api";
import { TeamInvitation } from "@/lib/schema";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

interface TeamInviteSectionProps {
    teamId: string;
    invitations: TeamInvitation[];
    seatsLeft: number;
    onChanged: () => void;
}

const parseEmails = (text: string) =>
    Array.from(new Set(text.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean)));

export function TeamInviteSection({ teamId, invitations, seatsLeft, onChanged }: TeamInviteSectionProps) {
    const t = useTranslations("teamInvite");
    const [emailText, setEmailText] = useState("");
    const [sending, setSending] = useState(false);
    const [retracting, setRetracting] = useState<string | null>(null);

    const emails = parseEmails(emailText);

    const invite = async () => {
        setSending(true);
        try {
            const result: { invited: TeamInvitation[]; failed: { email: string; error: string }[] } =
                await fetchFromApi(`/api/organization/${teamId}/invitations`, {
                    method: "POST",
                    body: JSON.stringify({ emails }),
                });
            if (result.invited.length > 0) {
                toast.success(t("invitedToast", { count: result.invited.length }));
            }
            for (const failure of result.failed) {
                toast.error(`${failure.email}: ${failure.error}`);
            }
            // Keep only the addresses that didn't go through, so they can be fixed and retried.
            setEmailText(result.failed.map((f) => f.email).join("\n"));
            onChanged();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("errSend"));
        } finally {
            setSending(false);
        }
    };

    const retract = async (invitationId: string) => {
        setRetracting(invitationId);
        try {
            await fetchFromApi(`/api/organization/${teamId}/invitations/${invitationId}`, { method: "DELETE" });
            onChanged();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("errRetract"));
        } finally {
            setRetracting(null);
        }
    };

    return (
        <section className="space-y-4">
            <div className="space-y-1">
                <h2 className="text-lg font-medium">{t("title")}</h2>
                <p className="text-sm text-muted-foreground">
                    {seatsLeft > 0 ? t("subheadingSeats", { count: seatsLeft, n: seatsLeft }) : t("subheadingFull")}
                </p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="invite-emails">{t("emailsLabel")}</Label>
                <Textarea
                    id="invite-emails"
                    placeholder={t("emailsPlaceholder")}
                    value={emailText}
                    onChange={(e) => setEmailText(e.target.value)}
                    rows={3}
                />
            </div>
            <Button onClick={invite} disabled={sending || emails.length === 0 || seatsLeft === 0}>
                {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {emails.length > 1 ? t("inviteMany", { count: emails.length }) : t("invite")}
            </Button>

            {invitations.length > 0 && (
                <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t("pending")}</h3>
                    <ul className="divide-y rounded-lg border">
                        {invitations.map((invitation) => (
                            <li key={invitation.id} className="flex items-center justify-between px-4 py-2 text-sm">
                                <span className="truncate">{invitation.email}</span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={retracting === invitation.id}
                                    onClick={() => retract(invitation.id)}
                                    aria-label={t("retractAria", { email: invitation.email })}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}
