"use client";

import { useEffect, useState } from "react";
import { BarChart3, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApiError, fetchFromApi } from "@/lib/api";
import { ChartPlan, PaperItem } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
    papers: PaperItem[];
    onCreated: () => Promise<void> | void;
}

export function ChartComposerDialog({ open, onOpenChange, projectId, papers, onCreated }: Props) {
    const t = useTranslations("chartComposer");
    const [prompt, setPrompt] = useState("");
    const [paperIds, setPaperIds] = useState<string[]>([]);
    const [plan, setPlan] = useState<ChartPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [proposalError, setProposalError] = useState<string | null>(null);
    const [generationError, setGenerationError] = useState<string | null>(null);

    useEffect(() => {
        if (open) setPaperIds(papers.map(paper => paper.id));
    }, [open, papers]);

    const propose = async () => {
        if (!prompt.trim() || paperIds.length === 0) return;
        setProposalError(null);
        setLoading(true);
        try {
            const response = await fetchFromApi("/api/projects/charts/propose", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ project_id: projectId, prompt, paper_ids: paperIds }),
            });
            setPlan(response.plan);
            setGenerationError(null);
        } catch (error) {
            // A 400 explains what to change in the request, e.g. why the planner declined.
            if (error instanceof ApiError && error.status === 400) {
                setProposalError(error.message);
            } else {
                console.error("Failed to propose chart", error);
                toast.error(t("proposeFailed"));
            }
        } finally { setLoading(false); }
    };

    const generate = async () => {
        if (!plan) return;
        setGenerationError(null);
        setLoading(true);
        try {
            await fetchFromApi("/api/projects/charts", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ project_id: projectId, prompt, paper_ids: paperIds, plan }),
            });
            toast.success(t("generationStarted"));
            onOpenChange(false);
            setPlan(null);
            await onCreated();
        } catch (error) {
            setGenerationError(error instanceof Error ? error.message : t("generateFailed"));
        } finally { setLoading(false); }
    };

    /** Rename an axis. The key is the plan's identifier — `fields` entries and
     * `calculation.inputs` refer to it — so editing the label leaves it alone.
     * Re-deriving it from the label meant every keystroke renamed the field and
     * everything pointing at it had to be rewritten in lockstep. */
    const updateField = (name: "x" | "y", label: string) => {
        setGenerationError(null);
        if (!plan) return;
        const { key } = plan[name];
        setPlan({
            ...plan,
            [name]: { ...plan[name], label },
            fields: plan.fields.map(field => (field.key === key ? { ...field, label } : field)),
        });
    };

    /** Set the unit the y axis is drawn in. This is not cosmetic: every paper's
     * number is converted into it during extraction, so changing it here is how
     * a chart of latencies is redrawn in ms rather than s. Papers whose values
     * cannot be expressed in it leave the chart with a stated reason. */
    const updateUnit = (unit: string) => {
        setGenerationError(null);
        if (!plan) return;
        const { key } = plan.y;
        setPlan({
            ...plan,
            y: { ...plan.y, unit },
            fields: plan.fields.map(field => (field.key === key ? { ...field, unit } : field)),
        });
    };

    return <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
                <DialogTitle>{t("title")}</DialogTitle>
                <DialogDescription>{t("description")}</DialogDescription>
            </DialogHeader>
            {!plan ? (
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="chart-request">{t("requestLabel")}</Label>
                        <Textarea
                            id="chart-request"
                            className="mt-2"
                            value={prompt}
                            onChange={event => setPrompt(event.target.value)}
                            placeholder={t("requestPlaceholder")}
                        />
                    </div>
                    <div>
                        <Label>{t("paperScope")}</Label>
                        <div className="mt-2 max-h-36 space-y-2 overflow-y-auto rounded border p-2">
                            {papers.map(paper => (
                                <label key={paper.id} className="flex gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={paperIds.includes(paper.id)}
                                        onChange={() => setPaperIds(ids => (
                                            ids.includes(paper.id)
                                                ? ids.filter(id => id !== paper.id)
                                                : [...ids, paper.id]
                                        ))}
                                    />
                                    {paper.title}
                                </label>
                            ))}
                        </div>
                    </div>
                    {proposalError && <Notice>{proposalError}</Notice>}
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
                        <Button onClick={propose} disabled={loading || !prompt.trim() || paperIds.length === 0}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t("designChart")}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <p className="rounded bg-muted p-2 text-xs text-muted-foreground">
                        {t("reviewPlanNote")}
                    </p>
                    <div>
                        <Label htmlFor="chart-title">{t("titleLabel")}</Label>
                        <Input
                            id="chart-title"
                            className="mt-1"
                            value={plan.title}
                            onChange={event => {
                                setGenerationError(null);
                                setPlan({ ...plan, title: event.target.value });
                            }}
                        />
                    </div>
                    <div>
                        <Label>{t("chartType")}</Label>
                        <Select
                            value={plan.chart_type}
                            onValueChange={(value: ChartPlan["chart_type"]) => {
                                setGenerationError(null);
                                setPlan({ ...plan, chart_type: value });
                            }}
                        >
                            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="bar">{t("typeBar")}</SelectItem>
                                <SelectItem value="line">{t("typeLine")}</SelectItem>
                                <SelectItem value="scatter">{t("typeScatter")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label htmlFor="chart-x">{t("xAxis")}</Label>
                            <Input
                                id="chart-x"
                                className="mt-1"
                                value={plan.x.label}
                                onChange={event => updateField("x", event.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="chart-y">{t("yAxis")}</Label>
                            <Input
                                id="chart-y"
                                className="mt-1"
                                value={plan.y.label}
                                onChange={event => updateField("y", event.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="chart-unit">{t("yUnit")}</Label>
                        <Input
                            id="chart-unit"
                            className="mt-1"
                            placeholder="none"
                            value={plan.y.unit ?? ""}
                            onChange={event => updateUnit(event.target.value)}
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t("yUnitHint")}
                        </p>
                    </div>
                    {plan.calculation && (
                        <p className="text-xs text-muted-foreground">
                            {t("calculatedY")}: {plan.calculation.spec}
                        </p>
                    )}
                    {generationError && <Notice>{generationError}</Notice>}
                    <div className="flex justify-between gap-2">
                        <Button variant="ghost" onClick={() => setPlan(null)}>{t("back")}</Button>
                        <Button onClick={generate} disabled={loading || !plan.title.trim()}>
                            {loading
                                ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                : <BarChart3 className="mr-2 h-4 w-4" />}
                            {t("generateChart")}
                        </Button>
                    </div>
                </div>
            )}
        </DialogContent>
    </Dialog>;
}

function Notice({ children }: { children: string }) {
    return <p
        role="alert"
        className="rounded border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
    >
        {children}
    </p>;
}
