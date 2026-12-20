"use client";

import { Globe2, Search, Filter, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useTranslations } from "next-intl";

interface ExampleBadgeProps {
    children: React.ReactNode
    onClick?: () => void
}

function ExampleBadge({ children, onClick }: ExampleBadgeProps) {
    return (
        <Badge
            variant="secondary"
            className="font-normal text-xs py-1.5 px-3 hover:bg-secondary/80 cursor-pointer transition-colors"
            onClick={onClick}
        >
            {children}
        </Badge>
    )
}

interface FinderIntroProps {
    onExampleClick: (example: string) => void
    onExampleFilterClick: (filter: string) => void
}

export function FinderIntro({ onExampleClick, onExampleFilterClick }: FinderIntroProps) {
    const t = useTranslations('finderIntro');
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-2xl mx-auto min-h-[60vh]">
            <h2 className="text-2xl font-bold text-foreground mb-3">
                {t("title")}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
                {t("subtitle")}
            </p>

            {/* Examples Section */}
            <div className="mb-12 w-full max-w-lg">
                <p className="text-sm text-muted-foreground mb-3">{t("tryExamples")}</p>
                <div className="flex flex-wrap gap-2 justify-center">
                    <ExampleBadge onClick={() => onExampleClick("Attention is All You Need")}>
                        {t("exampleTitle1")}
                    </ExampleBadge>
                    <ExampleBadge onClick={() => onExampleClick("large language models")}>
                        {t("exampleTitle2")}
                    </ExampleBadge>
                    <ExampleBadge onClick={() => onExampleClick("climate change impact")}>
                        {t("exampleTitle3")}
                    </ExampleBadge>
                    <ExampleBadge onClick={() => onExampleFilterClick("University of Illinois")}>
                        {t("exampleFilter")}
                    </ExampleBadge>
                </div>
            </div>

            {/* Feature highlights */}
            <div className="flex items-center justify-center gap-8 text-blue-500 mb-8">
                <div className="flex flex-col items-center gap-1 max-w-24">
                    <Search className="h-5 w-5" />
                    <span className="text-xs font-medium text-foreground">{t("featureSearch")}</span>
                    <span className="text-xs text-muted-foreground text-center">{t("featureSearchHint")}</span>
                </div>
                <div className="flex flex-col items-center gap-1 max-w-24">
                    <Filter className="h-5 w-5" />
                    <span className="text-xs font-medium text-foreground">{t("featureFilter")}</span>
                    <span className="text-xs text-muted-foreground text-center">{t("featureFilterHint")}</span>
                </div>
                <div className="flex flex-col items-center gap-1 max-w-24">
                    <Globe2 className="h-5 w-5" />
                    <span className="text-xs font-medium text-foreground">{t("featureOpenAccess")}</span>
                    <span className="text-xs text-muted-foreground text-center">{t("featureOpenAccessHint")}</span>
                </div>
            </div>

            {/* Powered by */}
            <p className="text-xs text-muted-foreground">
                {t("poweredBy")}{" "}
                <Link
                    href="https://openalex.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                    OpenAlex
                    <ExternalLink className="h-3 w-3" />
                </Link>
            </p>
        </div>
    );
}
