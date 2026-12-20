"use client"

import { useState } from "react";
import { useTranslations } from "next-intl";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { fetchFromApi } from "@/lib/api";
import { TeamMember, TeamUsageResponse } from "@/lib/schema";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

interface TeamMembersSectionProps {
    teamId: string;
    teamName: string;
    members: TeamMember[];
    // Present for admins only.
    usage: TeamUsageResponse | null;
    currentUserId: string;
    isAdmin: boolean;
    onChanged: () => void;
    onLeft: () => void;
}

type PendingRemoval = { member: TeamMember; isSelf: boolean } | null;

const DAY_MS = 24 * 60 * 60 * 1000;

type Translator = (key: string, values?: Record<string, string | number>) => string;

export function formatLastActive(iso: string | null, t: Translator): string {
    if (!iso) return t("notYet");
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS);
    if (days < 1) return t("today");
    if (days === 1) return t("yesterday");
    if (days < 30) return t("daysAgo", { count: days });
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function TeamMembersSection({
    teamId,
    teamName,
    members,
    usage,
    currentUserId,
    isAdmin,
    onChanged,
    onLeft,
}: TeamMembersSectionProps) {
    const t = useTranslations("teamMembers");
    const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval>(null);
    const usageByUser = new Map((usage?.members ?? []).map((u) => [u.user_id, u]));
    // A team always keeps an admin, so its only admin can't leave or step down.
    const soleAdminId = members.filter((m) => m.role === "admin").length === 1
        ? members.find((m) => m.role === "admin")?.user_id
        : undefined;
    const creditShare = (used: number) =>
        usage && usage.chat_credits_per_seat > 0 ? Math.round((used / usage.chat_credits_per_seat) * 100) : 0;

    const setRole = async (member: TeamMember, role: "admin" | "member") => {
        try {
            await fetchFromApi(`/api/organization/${teamId}/members/${member.user_id}/role`, {
                method: "PUT",
                body: JSON.stringify({ role }),
            });
            onChanged();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("errRole"));
        }
    };

    const remove = async () => {
        if (!pendingRemoval) return;
        const { member, isSelf } = pendingRemoval;
        try {
            await fetchFromApi(`/api/organization/${teamId}/members/${member.user_id}`, { method: "DELETE" });
            if (isSelf) {
                onLeft();
            } else {
                onChanged();
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("errRemove"));
        } finally {
            setPendingRemoval(null);
        }
    };

    return (
        <section className="space-y-4">
            <div className="space-y-1">
                <h2 className="text-lg font-medium">{t("title")}</h2>
                {isAdmin && (
                    <p className="text-sm text-muted-foreground">
                        {t("usageHint")}
                    </p>
                )}
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("colMember")}</TableHead>
                        {isAdmin && <TableHead>{t("colLastActive")}</TableHead>}
                        {isAdmin && <TableHead className="text-right hidden sm:table-cell" title={t("questionsTitle")}>{t("colQuestions")}</TableHead>}
                        {isAdmin && <TableHead className="text-right hidden sm:table-cell" title={t("papersTitle")}>{t("colPapers")}</TableHead>}
                        {isAdmin && <TableHead className="text-right hidden md:table-cell" title={t("creditsTitle")}>{t("colCredits")}</TableHead>}
                        <TableHead className="w-10" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {members.map((member) => {
                        const isSelf = member.user_id === currentUserId;
                        const isSoleAdmin = member.user_id === soleAdminId;
                        const memberUsage = usageByUser.get(member.user_id);
                        return (
                            <TableRow key={member.user_id}>
                                <TableCell>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="min-w-0">
                                            <p className="font-medium truncate">
                                                {member.name || member.email}
                                                {isSelf && <span className="text-muted-foreground font-normal"> {t("youSuffix")}</span>}
                                            </p>
                                            {member.name && (
                                                <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                                            )}
                                        </div>
                                        {member.role === "admin" && <Badge variant="secondary">{t("adminBadge")}</Badge>}
                                    </div>
                                </TableCell>
                                {isAdmin && (
                                    <TableCell className="text-muted-foreground whitespace-nowrap">
                                        {memberUsage ? formatLastActive(memberUsage.last_active_at, t) : "—"}
                                    </TableCell>
                                )}
                                {isAdmin && (
                                    <TableCell className="text-right tabular-nums hidden sm:table-cell">
                                        {memberUsage ? memberUsage.questions_this_week.toLocaleString() : "—"}
                                    </TableCell>
                                )}
                                {isAdmin && (
                                    <TableCell className="text-right tabular-nums hidden sm:table-cell">
                                        {memberUsage ? memberUsage.papers_opened_this_month.toLocaleString() : "—"}
                                    </TableCell>
                                )}
                                {isAdmin && (
                                    <TableCell className="text-right tabular-nums hidden md:table-cell">
                                        {memberUsage ? `${creditShare(memberUsage.chat_credits_used)}%` : "—"}
                                    </TableCell>
                                )}
                                <TableCell>
                                    {(isAdmin || isSelf) && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm" aria-label={t("actionsAria", { name: member.name || member.email || "" })}>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {isAdmin && member.role === "member" && (
                                                    <DropdownMenuItem onClick={() => setRole(member, "admin")}>{t("makeAdmin")}</DropdownMenuItem>
                                                )}
                                                {isAdmin && member.role === "admin" && (
                                                    <DropdownMenuItem disabled={isSoleAdmin} onClick={() => setRole(member, "member")}>{t("removeAdmin")}</DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    disabled={isSoleAdmin}
                                                    onClick={() => setPendingRemoval({ member, isSelf })}
                                                >
                                                    {isSelf ? t("leaveTeam") : t("removeFromTeam")}
                                                </DropdownMenuItem>
                                                {isSoleAdmin && (
                                                    <p className="max-w-56 px-2 py-1.5 text-xs text-muted-foreground">
                                                        {members.length > 1
                                                            ? t("soleAdminMulti")
                                                            : t("soleAdminSolo")}
                                                    </p>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>

            <AlertDialog open={pendingRemoval !== null} onOpenChange={(open) => !open && setPendingRemoval(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {pendingRemoval?.isSelf
                                ? t("leaveDialogTitle", { teamName })
                                : t("removeDialogTitle", { name: pendingRemoval?.member.name || pendingRemoval?.member.email || "" })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {pendingRemoval?.isSelf
                                ? t("leaveDialogBody")
                                : t("removeDialogBody")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                        <AlertDialogAction onClick={remove}>
                            {pendingRemoval?.isSelf ? t("leave") : t("remove")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    );
}
