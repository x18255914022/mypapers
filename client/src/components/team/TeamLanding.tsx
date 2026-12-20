"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/hooks/useSubscription";
import { BarChart3, CreditCard, GraduationCap, MailCheck } from "lucide-react";
import { formatPrice, perSeatMonthly, TeamInterval, TeamPricing, teamPriceTotal } from "./teamPricing";

const VALUE_POINTS = [
    { icon: CreditCard, titleKey: "value1Title", bodyKey: "value1Body" },
    { icon: MailCheck, titleKey: "value2Title", bodyKey: "value2Body" },
    { icon: BarChart3, titleKey: "value3Title", bodyKey: "value3Body" },
    { icon: GraduationCap, titleKey: "value4Title", bodyKey: "value4Body" },
];

const FAQ = ["1", "2", "3", "4", "5"];

function SeatComparison({ pricing }: { pricing: TeamPricing }) {
    const t = useTranslations("teamLanding");
    const { team, researcher } = pricing.limits;
    const rows: [string, string, string][] = [
        [t("rowPapers"), team.paper_uploads.toLocaleString(), researcher.paper_uploads.toLocaleString()],
        [t("rowStorage"), formatFileSize(team.knowledge_base_size), formatFileSize(researcher.knowledge_base_size)],
        [t("rowChatCredits"), team.chat_credits_weekly.toLocaleString(), researcher.chat_credits_weekly.toLocaleString()],
        [t("rowProjectPapers"), team.project_papers.toLocaleString(), researcher.project_papers.toLocaleString()],
        [t("rowDataTables"), team.data_tables_weekly.toLocaleString(), researcher.data_tables_weekly.toLocaleString()],
        [t("rowAudioOverviews"), team.audio_overviews_weekly.toLocaleString(), researcher.audio_overviews_weekly.toLocaleString()],
        [t("rowDiscover"), team.discover_searches_weekly.toLocaleString(), researcher.discover_searches_weekly.toLocaleString()],
    ];
    return (
        <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                    <tr>
                        <th className="text-left font-medium p-3">{t("seatComparisonTitle")}</th>
                        <th className="text-right font-medium p-3">{t("colTeam")}</th>
                        <th className="text-right font-medium p-3 text-muted-foreground">{t("colResearcher")}</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rows.map(([label, teamValue, researcherValue]) => (
                        <tr key={label}>
                            <td className="p-3">{label}</td>
                            <td className="p-3 text-right font-medium tabular-nums">{teamValue}</td>
                            <td className="p-3 text-right text-muted-foreground tabular-nums">{researcherValue}</td>
                        </tr>
                    ))}
                    <tr>
                        <td className="p-3" colSpan={3}>
                            <span className="text-muted-foreground">{t("comparisonPlus")}</span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

function CostCalculator({ pricing }: { pricing: TeamPricing }) {
    const t = useTranslations("teamLanding");
    const [people, setPeople] = useState(8);
    const [interval, setBillingInterval] = useState<TeamInterval>("year");
    const total = teamPriceTotal(pricing, people, interval);
    const yearlySavings = teamPriceTotal(pricing, people, "month") * 12 - teamPriceTotal(pricing, people, "year");

    return (
        <div className="rounded-lg border p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
                <label htmlFor="calculator-people" className="text-sm font-medium">
                    {t("calculatorPeopleLabel", { count: people })}
                </label>
                <div className="flex rounded-md border p-0.5 gap-0.5">
                    {(["year", "month"] as const).map((option) => (
                        <Button
                            key={option}
                            size="sm"
                            variant={interval === option ? "default" : "ghost"}
                            className="h-7"
                            onClick={() => setBillingInterval(option)}
                        >
                            {option === "year" ? t("yearly") : t("monthly")}
                        </Button>
                    ))}
                </div>
            </div>
            <input
                id="calculator-people"
                type="range"
                min={1}
                max={30}
                value={people}
                onChange={(e) => setPeople(parseInt(e.target.value, 10))}
                className="w-full accent-primary"
            />
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
                <div>
                    <span className="text-3xl font-semibold tabular-nums">{formatPrice(total)}</span>
                    <span className="text-muted-foreground">{t("perInterval", { interval })}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                    {t("perPersonMonth", { price: formatPrice(Math.round(perSeatMonthly(pricing, interval) * 100) / 100) })}
                    {interval === "year" && yearlySavings > 0 && t("savingsNote", { price: formatPrice(yearlySavings) })}
                </p>
            </div>
        </div>
    );
}

export function TeamLanding({ pricing, onStart }: { pricing: TeamPricing | null; onStart: () => void }) {
    const t = useTranslations("teamLanding");
    return (
        <div className="space-y-12">
            <section className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">{t("heroTitle")}</h1>
                <p className="text-lg text-muted-foreground max-w-xl">
                    {t("heroBody")}
                </p>
                <div className="flex items-center gap-4 flex-wrap">
                    <Button size="lg" onClick={onStart}>{t("setUpTeam")}</Button>
                    {pricing && (
                        <span className="text-sm text-muted-foreground">
                            {t("perPersonMonthYearly", { price: formatPrice(Math.round(perSeatMonthly(pricing, "year") * 100) / 100) })}
                        </span>
                    )}
                </div>
            </section>

            <section className="grid gap-6 sm:grid-cols-2">
                {VALUE_POINTS.map(({ icon: Icon, titleKey, bodyKey }) => (
                    <div key={titleKey} className="space-y-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <h2 className="font-medium">{t(titleKey)}</h2>
                        <p className="text-sm text-muted-foreground">{t(bodyKey)}</p>
                    </div>
                ))}
            </section>

            {pricing && (
                <>
                    <section className="space-y-3">
                        <h2 className="text-lg font-medium">{t("whatEachSeatGets")}</h2>
                        <SeatComparison pricing={pricing} />
                    </section>
                    <section className="space-y-3">
                        <h2 className="text-lg font-medium">{t("whatItCosts")}</h2>
                        <CostCalculator pricing={pricing} />
                    </section>
                </>
            )}

            <section className="space-y-3">
                <h2 className="text-lg font-medium">{t("questions")}</h2>
                <Accordion type="single" collapsible className="w-full">
                    {FAQ.map((n) => (
                        <AccordionItem key={n} value={n}>
                            <AccordionTrigger className="text-left">{t(`faq${n}q`)}</AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">{t(`faq${n}a`)}</AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>

            <section className="rounded-lg bg-muted/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="font-medium">{t("ctaTitle")}</h2>
                    <p className="text-sm text-muted-foreground">{t("ctaBody")}</p>
                </div>
                <Button onClick={onStart}>{t("setUpTeam")}</Button>
            </section>
        </div>
    );
}
