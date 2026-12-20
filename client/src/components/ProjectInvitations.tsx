"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { Mail, Check, X, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ProjectInvitation } from "@/lib/schema";
import { fetchFromApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useSubscription, isProjectAtLimit } from "@/hooks/useSubscription";

interface ProjectInvitationsProps {
	onInvitationAccepted?: () => void;
	defaultOpen?: boolean;
}

export function ProjectInvitations({ onInvitationAccepted, defaultOpen = false }: ProjectInvitationsProps) {
	const t = useTranslations("invitations");
	const [open, setOpen] = useState(defaultOpen);
	const [invitations, setInvitations] = useState<ProjectInvitation[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
	const [acceptedIds, setAcceptedIds] = useState<Set<string>>(new Set());
	const { subscription } = useSubscription();
	const { user } = useAuth();

	const atProjectLimit = subscription ? isProjectAtLimit(subscription) : false;

	const pendingCount = invitations.filter(inv => !inv.accepted_at).length;

	const fetchInvitations = async () => {
		setIsLoading(true);
		try {
			const data = await fetchFromApi('/api/projects/invitations/user');
			setInvitations(data.invitations || []);
		} catch (error) {
			console.error('Failed to fetch invitations:', error);
			if (user) {
				toast.error(t('loadFailed'));
			}
			setInvitations([]);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchInvitations();
	}, []);

	const handleAccept = async (invitationId: string) => {
		if (atProjectLimit) {
			toast.error("You&apos;ve reached your project limit. Upgrade your plan to accept more project invitations.");
			return;
		}

		setProcessingIds(prev => new Set(prev).add(invitationId));

		try {
			await fetchFromApi(`/api/projects/invitations/modify/${invitationId}/accept`, {
				method: 'POST',
			});

			setAcceptedIds(prev => new Set(prev).add(invitationId));
			toast.success(t("acceptedToast"));

			// Update the invitation status locally
			setInvitations(prev =>
				prev.map(inv =>
					inv.id === invitationId ? { ...inv, accepted_at: new Date().toISOString() } : inv
				)
			);

			if (onInvitationAccepted) {
				onInvitationAccepted();
			}
		} catch (error) {
			console.error('Failed to accept invitation:', error);
			if (user) {
				toast.error(error instanceof Error ? error.message : t('acceptFailed'));
			}
		} finally {
			setProcessingIds(prev => {
				const next = new Set(prev);
				next.delete(invitationId);
				return next;
			});
		}
	};

	const handleReject = async (invitationId: string) => {
		setProcessingIds(prev => new Set(prev).add(invitationId));

		try {
			await fetchFromApi(`/api/projects/invitations/modify/${invitationId}/reject`, {
				method: 'POST',
			});

			toast.success(t("rejectedToast"));

			// Remove the rejected invitation from the list
			setInvitations(prev => prev.filter(inv => inv.id !== invitationId));
		} catch (error) {
			console.error('Failed to reject invitation:', error);
			if (user) {
				toast.error(error instanceof Error ? error.message : t('rejectFailed'));
			}
		} finally {
			setProcessingIds(prev => {
				const next = new Set(prev);
				next.delete(invitationId);
				return next;
			});
		}
	};

	if (pendingCount === 0) {
		return null;
	}

	return (
		<>
			<Button
				variant="outline"
				className="relative"
				onClick={() => setOpen(true)}
				title={atProjectLimit ? t("limitTitle") : undefined}
			>
				<Mail className="mr-2 h-4 w-4" />
				{pendingCount > 0 && (
					<Badge
						className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-green-500 text-white border-2 border-background rounded-full text-xs"
					>
						{pendingCount}
					</Badge>
				)}
			</Button>

			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>{t("title")}</DialogTitle>
						<DialogDescription>
							{atProjectLimit
								? <>{t("limitDescription")}<Link href="/pricing" className="text-blue-600 hover:text-blue-700 underline">{t("upgradeLink")}</Link>{t("limitSuffix")}</>
								: pendingCount > 0
									? t("pendingCount", { count: pendingCount })
									: t("noPending")}
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-3 mt-4">
						{isLoading ? (
							<div className="flex items-center justify-center py-8">
								<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
							</div>
							) : invitations.length === 0 ? (
							<div className="text-center py-8 text-muted-foreground">
								<Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
								<p>{t("empty")}</p>
							</div>
						) : (
							invitations.map((invitation) => {
								const isProcessing = processingIds.has(invitation.id);
								const isAccepted = acceptedIds.has(invitation.id) || invitation.accepted_at !== null;
								const isPending = invitation.accepted_at === null;

								return (
									<div
										key={invitation.id}
										className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
									>
										<div className="flex-1 min-w-0 mr-4">
											<div className="flex items-center gap-2 mb-1">
												{isAccepted ? (
													<Link
														href={`/projects/${invitation.project_id}`}
														className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
													>
														{invitation.project_name}
													</Link>
												) : (
													<h3 className="font-semibold truncate">
														{invitation.project_name}
													</h3>
												)}
												{isAccepted && (
													<Badge variant="secondary" className="bg-green-100 text-green-700">
														{t("accepted")}
													</Badge>
												)}
											</div>
											<p className="text-sm text-muted-foreground">
												{t("invitedBy", { name: invitation.invited_by })}
											</p>
											<p className="text-xs text-muted-foreground">
												{new Date(invitation.invited_at).toLocaleDateString()}
											</p>
											<Badge variant={'secondary'} className="text-xs mt-1">
												{invitation.role}
											</Badge>
										</div>

										<div className="flex items-center gap-2 flex-shrink-0">
											{isAccepted ? (
												<Link href={`/projects/${invitation.project_id}`}>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8"
													>
														<ArrowRight className="h-4 w-4" />
													</Button>
												</Link>
											) : isPending ? (
												<>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
														onClick={() => handleAccept(invitation.id)}
														disabled={isProcessing || atProjectLimit}
													>
														{isProcessing ? (
															<Loader2 className="h-4 w-4 animate-spin" />
														) : (
															<Check className="h-4 w-4" />
														)}
													</Button>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
														onClick={() => handleReject(invitation.id)}
														disabled={isProcessing}
													>
														{isProcessing ? (
															<Loader2 className="h-4 w-4 animate-spin" />
														) : (
															<X className="h-4 w-4" />
														)}
													</Button>
												</>
											) : null}
										</div>
									</div>
								);
							})
						)}
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}
