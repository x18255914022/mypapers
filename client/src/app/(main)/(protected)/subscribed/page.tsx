'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { fetchFromApi } from '@/lib/api'
import { CheckCircle, XCircle, Upload, MessageSquare, Sparkles, ArrowLeft, Gift } from 'lucide-react'
import confetti from 'canvas-confetti'
import LoadingIndicator from '@/components/utils/Loading'
import Link from 'next/link'
import { ReferralDialog } from '@/components/ReferralDialog'
import { useTranslations } from 'next-intl'

interface SessionStatusResponse {
    status: string
    customer_email: string | null
    backend_subscription_found: boolean
    backend_subscription_status: string | null
}

function SubscribedPageContent() {
    const t = useTranslations("subscribed")
    const searchParams = useSearchParams()
    const router = useRouter()
    const sessionId = searchParams.get('session_id')

    const [sessionStatus, setSessionStatus] = useState<SessionStatusResponse | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>('')
    const [confettiTriggered, setConfettiTriggered] = useState(false)
    const [referralOpen, setReferralOpen] = useState(false)

    const triggerConfetti = () => {
        const duration = 5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min: number, max: number) =>
            Math.random() * (max - min) + min;

        const interval = window.setInterval(() => {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
            });
        }, 250);
    }

    useEffect(() => {
        if (!sessionId) {
            setError(t('errNoSession'))
            setLoading(false)
            return
        }

        const fetchSessionStatus = async () => {
            try {
                const response = await fetchFromApi(`/api/subscription/session-status?session_id=${sessionId}`)
                setSessionStatus(response)
            } catch (err) {
                setError(t('errFetch'))
                console.error('Error fetching session status:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchSessionStatus()
    }, [sessionId])

    // Trigger confetti when subscription is successfully activated
    useEffect(() => {
        if (sessionStatus &&
            sessionStatus.status === 'complete' &&
            sessionStatus.backend_subscription_found &&
            !confettiTriggered) {
            triggerConfetti()
            setConfettiTriggered(true)
        }
    }, [sessionStatus, confettiTriggered])

    const getStatusMessage = () => {
        if (!sessionStatus) return null

        if (sessionStatus.status === 'complete' && sessionStatus.backend_subscription_found) {
            return {
                title: t('titleActivated'),
                description: sessionStatus.customer_email ? t('descActivatedEmail', { email: sessionStatus.customer_email }) : t('descActivated'),
                variant: 'success' as const
            }
        } else if (sessionStatus.status === 'complete' && !sessionStatus.backend_subscription_found) {
            return {
                title: t('titleProcessed'),
                description: t('descProcessed'),
                variant: 'processing' as const
            }
        } else if (sessionStatus.status === 'open') {
            return {
                title: t('titlePending'),
                description: t('descPending'),
                variant: 'pending' as const
            }
        } else {
            return {
                title: t('titleIssue'),
                description: t('descIssue'),
                variant: 'error' as const
            }
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
                <LoadingIndicator />
                <p className="mt-4 text-muted-foreground">{t("verifying")}</p>
            </div>
        )
    }

    if (error || !sessionId) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center max-w-2xl mx-auto">
                <div className="relative mb-8">
                    <div className="relative w-32 h-32 mx-auto">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent rounded-full blur-2xl" />
                        <div className="relative w-full h-full bg-gradient-to-br from-red-500/5 to-red-500/10 dark:from-red-500/10 dark:to-red-500/20 rounded-2xl flex items-center justify-center border border-red-500/10 shadow-sm">
                            <XCircle className="w-14 h-14 text-red-500" strokeWidth={1.5} />
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-3">
                    {t("errorHeading")}
                </h2>
                <p className="text-muted-foreground mb-8 max-w-md">
                    {error || t('noSessionFallback')}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                    <Button
                        size="lg"
                        className="flex-1 bg-primary hover:bg-primary/90"
                        onClick={() => router.push('/pricing')}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        {t("backToPricing")}
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="flex-1"
                        asChild
                    >
                        <Link href="/">
                            {t("continueToApp")}
                        </Link>
                    </Button>
                </div>

                <p className="text-sm text-muted-foreground mt-8">
                    {t.rich('supportError', {
                        supportLink: (chunks) => (
                            <a href="mailto:saba@openpaper.ai" className="text-primary hover:underline">
                                {chunks}
                            </a>
                        ),
                    })}
                </p>
            </div>
        )
    }

    const statusMessage = getStatusMessage()
    const isSuccess = sessionStatus?.status === 'complete' && sessionStatus?.backend_subscription_found
    const isError = sessionStatus?.status !== 'complete' && sessionStatus?.status !== 'open'

    // Error state (payment failed or expired)
    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center max-w-2xl mx-auto">
                <div className="relative mb-8">
                    <div className="relative w-32 h-32 mx-auto">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent rounded-full blur-2xl" />
                        <div className="relative w-full h-full bg-gradient-to-br from-red-500/5 to-red-500/10 dark:from-red-500/10 dark:to-red-500/20 rounded-2xl flex items-center justify-center border border-red-500/10 shadow-sm">
                            <XCircle className="w-14 h-14 text-red-500" strokeWidth={1.5} />
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-3">
                    {statusMessage?.title}
                </h2>
                <p className="text-muted-foreground mb-8 max-w-md">
                    {statusMessage?.description}{t("appendRetry")}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                    <Button
                        size="lg"
                        className="flex-1 bg-primary hover:bg-primary/90"
                        onClick={() => router.push('/pricing')}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        {t("backToPricing")}
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="flex-1"
                        asChild
                    >
                        <Link href="/">
                            {t("continueToApp")}
                        </Link>
                    </Button>
                </div>

                <p className="text-sm text-muted-foreground mt-8">
                    {t.rich('supportTrouble', {
                        supportLink: (chunks) => (
                            <a href="mailto:saba@openpaper.ai" className="text-primary hover:underline">
                                {chunks}
                            </a>
                        ),
                    })}
                </p>
            </div>
        )
    }

    // Success state
    if (isSuccess) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-10 text-center max-w-2xl mx-auto">
                {/* Success Icon */}
                <div className="relative mb-6">
                    <div className="relative w-24 h-24 mx-auto">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-primary/5 to-transparent rounded-full blur-2xl" />
                        <div className="relative w-full h-full bg-gradient-to-br from-green-500/5 to-primary/10 dark:from-green-500/10 dark:to-primary/20 rounded-2xl flex items-center justify-center border border-green-500/10 shadow-sm">
                            <CheckCircle className="w-12 h-12 text-green-500" strokeWidth={1.5} />
                        </div>
                        <div className="absolute -top-1.5 -right-1.5 w-9 h-9 bg-background dark:bg-card rounded-xl flex items-center justify-center border border-green-500/20 shadow-md">
                            <Sparkles className="w-5 h-5 text-green-500" strokeWidth={2} />
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-2">
                    {t("successHeading")}
                </h2>
                <p className="text-muted-foreground mb-8 max-w-xl">
                    {sessionStatus?.customer_email ? t('successSubEmail', { email: sessionStatus.customer_email }) : t('successSub')}
                </p>

                {/* Feature highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 w-full max-w-lg">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500/10 text-blue-500 mb-3">
                            <Upload className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-medium">{t("featMorePapers")}</p>
                        <p className="text-xs text-muted-foreground">{t("featMorePapersDesc")}</p>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-3">
                            <MessageSquare className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-medium">{t("featChat")}</p>
                        <p className="text-xs text-muted-foreground">{t("featChatDesc")}</p>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-green-500/10 text-green-500 mb-3">
                            <Sparkles className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-medium">{t("featArtifacts")}</p>
                        <p className="text-xs text-muted-foreground">{t("featArtifactsDesc")}</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                    <Button
                        size="lg"
                        className="flex-1 bg-primary hover:bg-primary/90"
                        onClick={() => router.push('/')}
                    >
                        <Upload className="h-4 w-4 mr-2" />
                        {t("uploadPapers")}
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="flex-1"
                        asChild
                    >
                        <Link href="/projects">
                            {t("createProjects")}
                        </Link>
                    </Button>
                </div>

                <div className="mt-6 w-full max-w-md rounded-xl border bg-card p-4 flex items-center gap-3">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary shrink-0">
                        <Gift className="h-5 w-5" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                        <p className="text-sm font-semibold leading-tight">{t("referralTitle")}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{t("referralText")}</p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReferralOpen(true)}
                        className="shrink-0"
                    >
                        {t("share")}
                    </Button>
                </div>

                <div className="mt-6">
                    <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t("goToLibrary")}
                    </Link>
                </div>

                <ReferralDialog open={referralOpen} onOpenChange={setReferralOpen} />
            </div>
        )
    }

    // Processing/pending state (payment complete but subscription not yet ready, or payment still open)
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center max-w-2xl mx-auto">
            <div className="relative mb-8">
                <div className="relative w-32 h-32 mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-yellow-500/5 to-transparent rounded-full blur-2xl" />
                    <div className="relative w-full h-full bg-gradient-to-br from-yellow-500/5 to-yellow-500/10 dark:from-yellow-500/10 dark:to-yellow-500/20 rounded-2xl flex items-center justify-center border border-yellow-500/10 shadow-sm">
                        <LoadingIndicator />
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mb-3">
                {statusMessage?.title}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
                {statusMessage?.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                <Button
                    size="lg"
                    variant="outline"
                    className="flex-1"
                    onClick={() => window.location.reload()}
                >
                    {t("refreshStatus")}
                </Button>
                <Button
                    size="lg"
                    className="flex-1 bg-primary hover:bg-primary/90"
                    onClick={() => router.push('/')}
                >
                    Continue to App
                </Button>
            </div>

            <p className="text-sm text-muted-foreground mt-8">
                {t("processingNote")}
            </p>
        </div>
    )
}

function SubscribedPageSkeleton() {
    const t = useTranslations("subscribed")
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
            <LoadingIndicator />
            <p className="mt-4 text-muted-foreground">{t("loading")}</p>
        </div>
    )
}

export default function SubscribedPage() {
    return (
        <Suspense fallback={<SubscribedPageSkeleton />}>
            <SubscribedPageContent />
        </Suspense>
    )
}
