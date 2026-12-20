"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fetchFromApi } from "@/lib/api";
import { Team, TeamInvitation } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { Check, Loader2, Minus, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { TeamCheckoutSheet } from "./TeamCheckoutSheet";
import { formatPrice, perSeatMonthly, TeamInterval, TeamPricing, teamPriceTotal } from "./teamPricing";

const STEPS = ['name', 'people', 'review'] as const;
type Step = 0 | 1 | 2;

// Loose on purpose: the server validates, this only catches obvious typos.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parseEmails = (text: string) =>
    Array.from(new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean)));

interface TeamSetupWizardProps {
    pricing: TeamPricing | null;
    // Resuming a team that was created but never paid for.
    existingTeam?: Team;
    existingInvitations?: TeamInvitation[];
    // The admin still pays for a personal plan of their own.
    paysPersonally?: boolean;
    onCancel?: () => void;
}

export function TeamSetupWizard({ pricing, existingTeam, existingInvitations = [], paysPersonally = false, onCancel }: TeamSetupWizardProps) {
    const t = useTranslations("teamWizard");
    const [step, setStep] = useState<Step>(existingTeam ? 1 : 0);
    const [team, setTeam] = useState<Team | null>(existingTeam ?? null);
    const [name, setName] = useState(existingTeam?.name ?? "");
    const [people, setPeople] = useState<string[]>(existingInvitations.map((i) => i.email));
    // Invitations saved on the server, which removing someone has to retract.
    const [saved, setSaved] = useState<TeamInvitation[]>(existingInvitations);
    const [draft, setDraft] = useState("");
    const [spareSeats, setSpareSeats] = useState(0);
    const [interval, setBillingInterval] = useState<TeamInterval>("year");
    const [submitting, setSubmitting] = useState(false);
    const [checkoutOpen, setCheckoutOpen] = useState(false);

    const alreadyInvited = new Set(saved.map((i) => i.email));
    const invalid = people.filter((email) => !EMAIL_PATTERN.test(email));
    const seats = 1 + people.length + spareSeats;

    const addDraft = () => {
        const added = parseEmails(draft);
        if (added.length === 0) return;
        setPeople((current) => Array.from(new Set([...current, ...added])));
        setDraft("");
    };

    const removePerson = async (email: string) => {
        const invitation = saved.find((i) => i.email === email);
        if (invitation && team) {
            try {
                await fetchFromApi(`/api/organization/${team.id}/invitations/${invitation.id}`, { method: "DELETE" });
            } catch (error) {
                toast.error(error instanceof Error ? error.message : t("errRemovePerson"));
                return;
            }
            setSaved((current) => current.filter((i) => i.id !== invitation.id));
        }
        setPeople((current) => current.filter((e) => e !== email));
    };

    // Create the team (first time through) and save the invitations. Nobody is
    // emailed until checkout goes through.
    const continueToPayment = async () => {
        setSubmitting(true);
        try {
            let current = team;
            if (!current) {
                current = (await fetchFromApi("/api/organization", {
                    method: "POST",
                    body: JSON.stringify({ name: name.trim() }),
                })) as Team;
                setTeam(current);
            }
            const toInvite = people.filter((email) => !alreadyInvited.has(email));
            if (toInvite.length > 0) {
                const result: { invited: TeamInvitation[]; failed: { email: string; error: string }[] } = await fetchFromApi(
                    `/api/organization/${current.id}/invitations`,
                    { method: "POST", body: JSON.stringify({ emails: toInvite }) },
                );
                setSaved((existing) => [...existing, ...result.invited]);
                if (result.failed.length > 0) {
                    for (const failure of result.failed) toast.error(`${failure.email}: ${failure.error}`);
                    setStep(1);
                    return;
                }
            }
            setCheckoutOpen(true);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("errGeneric"));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-8">
            <ol className="flex items-center gap-2 text-sm">
                {STEPS.map((label, index) => (
                    <li key={label} className="flex items-center gap-2">
                        <span
                            className={cn(
                                "flex h-6 w-6 items-center justify-center rounded-full border text-xs",
                                index < step && "bg-primary border-primary text-primary-foreground",
                                index === step && "border-primary text-primary font-medium",
                                index > step && "text-muted-foreground",
                            )}
                        >
                            {index < step ? <Check className="h-3.5 w-3.5" /> : index + 1}
                        </span>
                        <span className={cn(index === step ? "font-medium" : "text-muted-foreground")}>{t(`step${label.charAt(0).toUpperCase()}${label.slice(1)}`)}</span>
                        {index < STEPS.length - 1 && <span className="w-6 h-px bg-border" />}
                    </li>
                ))}
            </ol>

            {step === 0 && (
                <form
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (name.trim()) setStep(1);
                    }}
                >
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold">{t("nameHeading")}</h2>
                        <p className="text-sm text-muted-foreground">{t("nameSubheading")}</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="team-name">{t("teamNameLabel")}</Label>
                        <Input
                            id="team-name"
                            placeholder={t("teamNamePlaceholder")}
                            value={name}
                            maxLength={120}
                            autoFocus
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={!name.trim()}>{t("continue")}</Button>
                        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>{t("cancel")}</Button>}
                    </div>
                </form>
            )}

            {step === 1 && (
                <div className="space-y-6">
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold">{t("peopleHeading", { name: name.trim() || t("peopleHeadingDefault") })}</h2>
                        <p className="text-sm text-muted-foreground">
                            {t("peopleSubheading")}
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="team-people">{t("emailsLabel")}</Label>
                        <Textarea
                            id="team-people"
                            placeholder={t("emailsPlaceholder")}
                            value={draft}
                            rows={3}
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={addDraft}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    addDraft();
                                }
                            }}
                        />
                    </div>

                    <ul className="flex flex-wrap gap-2">
                        <li className="rounded-full bg-muted px-3 py-1 text-sm">{t("youChip")}</li>
                        {people.map((email) => (
                            <li
                                key={email}
                                className={cn(
                                    "flex items-center gap-1 rounded-full border px-3 py-1 text-sm",
                                    !EMAIL_PATTERN.test(email) && "border-destructive text-destructive",
                                )}
                            >
                                {email}
                                <button
                                    type="button"
                                    onClick={() => removePerson(email)}
                                    aria-label={t("removePersonAria", { email })}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                    {invalid.length > 0 && (
                        <p className="text-sm text-destructive">{t("invalidEmails", { count: invalid.length })}</p>
                    )}

                    <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
                        <div>
                            <p className="text-sm font-medium">{t("spareSeats")}</p>
                            <p className="text-sm text-muted-foreground">{t("spareSeatsHint")}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button size="icon" variant="outline" className="h-8 w-8" aria-label={t("fewerSeats")} disabled={spareSeats === 0} onClick={() => setSpareSeats((n) => n - 1)}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-6 text-center tabular-nums">{spareSeats}</span>
                            <Button size="icon" variant="outline" className="h-8 w-8" aria-label={t("moreSeats")} onClick={() => setSpareSeats((n) => n + 1)}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {!existingTeam && <Button variant="ghost" onClick={() => setStep(0)}>{t("back")}</Button>}
                        <Button
                            disabled={invalid.length > 0}
                            onClick={() => {
                                const pending = parseEmails(draft);
                                if (pending.length > 0) {
                                    // Add what's still in the box; stay so they can check it.
                                    addDraft();
                                    if (pending.some((email) => !EMAIL_PATTERN.test(email))) return;
                                }
                                setStep(2);
                            }}
                        >
                            {people.length + parseEmails(draft).length === 0
                                ? t("continueWithMe")
                                : t("continueWithSeats", { count: seats + parseEmails(draft).filter((e) => !people.includes(e)).length })}
                        </Button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6">
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold">{t("reviewHeading")}</h2>
                        <p className="text-sm text-muted-foreground">{t("reviewSubheading")}</p>
                        {paysPersonally && (
                            <p className="text-sm text-muted-foreground">
                                {t("paysPersonallyNote")}
                            </p>
                        )}
                    </div>

                    {pricing ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {(["year", "month"] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setBillingInterval(option)}
                                    className={cn(
                                        "flex flex-col items-start rounded-lg border p-4 text-left transition-colors",
                                        interval === option ? "border-primary ring-1 ring-primary" : "hover:bg-accent",
                                    )}
                                >
                                    <p className="font-medium">{option === "year" ? t("yearly") : t("monthly")}</p>
                                    <p className="text-2xl font-semibold tabular-nums mt-1">
                                        {formatPrice(teamPriceTotal(pricing, seats, option))}
                                        <span className="text-sm font-normal text-muted-foreground">{t("perMonthSuffix", { interval: option })}</span>
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t("perPersonMonth", { price: formatPrice(Math.round(perSeatMonthly(pricing, option) * 100) / 100) })}
                                        {option === "year" && t("twoMonthsFree")}
                                    </p>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    )}

                    <dl className="rounded-lg border divide-y text-sm">
                        <div className="flex justify-between p-3">
                            <dt className="text-muted-foreground">{t("teamRow")}</dt>
                            <dd className="font-medium">{name.trim()}</dd>
                        </div>
                        <div className="flex justify-between p-3">
                            <dt className="text-muted-foreground">{t("seatsRow")}</dt>
                            <dd className="font-medium">
                                {t("seatsValue", {
                                    count: seats,
                                    invited: people.length > 0 ? t("seatsInvited", { count: people.length }) : "",
                                    spare: spareSeats > 0 ? t("seatsSpare", { count: spareSeats }) : "",
                                })}
                            </dd>
                        </div>
                    </dl>

                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => setStep(1)}>{t("back")}</Button>
                        <Button disabled={!pricing || submitting} onClick={continueToPayment}>
                            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t("continueToPayment")}
                        </Button>
                    </div>

                    {team && pricing && (
                        <TeamCheckoutSheet
                            open={checkoutOpen}
                            onOpenChange={setCheckoutOpen}
                            teamId={team.id}
                            teamName={team.name}
                            seats={seats}
                            interval={interval}
                            pricing={pricing}
                        />
                    )}
                </div>
            )}
        </div>
    );
}
