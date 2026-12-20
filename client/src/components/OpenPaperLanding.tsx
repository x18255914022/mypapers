"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    CheckCircle,
    Clock,
    Search,
    Brain,
    Users,
    Volume2,
    FileText,
    Shield,
    GitBranch,
    Highlighter,
    MessageSquareText,
    Upload,
    Play,
    HandCoins,
    GithubIcon,
    Menu,
    Quote,
    Library,
    FolderKanban,
    Table2,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { useIsDarkMode } from "@/hooks/useDarkMode";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {Marquee} from "@/components/magicui/marquee";
import {BlogPostToast} from "@/components/BlogPostToast";

const logos = [
    { src: "/logos/stanford_logo.svg", alt: "Stanford University", width: 60, height: 40 },
    { src: "/logos/yale_logo.svg", alt: "Yale University", width: 60, height: 40 },
    { src: "/logos/google.svg", alt: "Google", width: 60, height: 40 },
    { src: "/logos/rice_logo.svg", alt: "Rice University", width: 60, height: 40 },
    { src: "/logos/umich_logo.svg", alt: "University of Michigan", width: 60, height: 40 },
    { src: "/logos/harvard_logo.svg", alt: "Harvard University", width: 60, height: 40 },
    { src: "/logos/uiuc_logo.svg", alt: "University of Illinois Urbana-Champaign", width: 60, height: 40 },
    { src: "/logos/mit_logo.svg", alt: "Massachusetts Institute of Technology", width: 60, height: 40 },
    { src: "/logos/jhu_logo.svg", alt: "Johns Hopkins University", width: 60, height: 40 },
    { src: "/logos/waterloo_logo.svg", alt: "University of Waterloo", width: 40, height: 36 },
    { src: "/logos/nih_logo.svg", alt: "National Institutes of Health", width: 40, height: 36 },
    { src: "/logos/columbia_logo.svg", alt: "Columbia University", width: 90, height: 60 },
    { src: "/logos/cmu_logo.svg", alt: "Carnegie Mellon University", width: 90, height: 60 },
    { src: "/logos/mayo_clinic_logo.svg", alt: "Mayo Clinic", width: 30, height: 20 },
    { src: "/logos/nhs_logo.svg", alt: "National Health Service", width: 60, height: 40 },
];

export default function OpenPaperLanding() {
    const isMobile = useIsMobile();
    const t = useTranslations("landing");
    const { darkMode } = useIsDarkMode();
    const mobileAndDark = isMobile && darkMode;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="flex flex-col min-h-screen">
            <BlogPostToast />
            {/* Header */}
            <header className="px-4 lg:px-6 h-16 flex items-center justify-between border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
                <Link href="/" className="flex items-center justify-center">
                    <Image
                        src="/openpaper.svg"
                        width={32}
                        height={32}
                        alt="Open Paper Logo"
                        className="mr-2"
                    />
                    <span className="text-xl font-bold text-primary">Open Paper</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex gap-4 sm:gap-6 items-center">
                    <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors text-muted-foreground">
                        {t("navFeatures")}
                    </Link>
                    <Link
                        href="#open-source"
                        className="text-sm font-medium hover:text-primary transition-colors text-muted-foreground"
                    >
                        {t("navOpenSource")}
                    </Link>
                    <Link href="/about" className="text-sm font-medium hover:text-primary transition-colors text-muted-foreground">
                        {t("navAbout")}
                    </Link>
                    <Link href="/pricing" className="text-sm font-medium hover:text-primary transition-colors text-muted-foreground">
                        {t("navPricing")}
                    </Link>
                    <Link href="/blog" className="text-sm font-medium hover:text-primary transition-colors text-muted-foreground">
                        {t("navBlog")}
                    </Link>
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                    >
                        <Link href="/login">{t("signIn")}</Link>
                    </Button>
                </nav>

                {/* Mobile Navigation */}
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="sm" className="md:hidden">
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">{t("toggleMenu")}</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="p-4">
                        <nav className="flex flex-col gap-6 mt-6">
                            <Link
                                href="#features"
                                className="text-lg font-medium hover:text-primary transition-colors text-muted-foreground"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t("navFeatures")}
                            </Link>
                            <Link
                                href="#open-source"
                                className="text-lg font-medium hover:text-primary transition-colors text-muted-foreground"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t("navOpenSource")}
                            </Link>
                            <Link
                                href="#about"
                                className="text-lg font-medium hover:text-primary transition-colors text-muted-foreground"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t("navAbout")}
                            </Link>
                            <Button
                                variant="outline"
                                size="lg"
                                asChild
                                className="mt-4"
                            >
                                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>{t("signIn")}</Link>
                            </Button>
                            <Link
                                href="/pricing"
                                className="text-lg font-medium hover:text-primary transition-colors text-muted-foreground"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {t("navPricing")}
                            </Link>
                        </nav>
                    </SheetContent>
                </Sheet>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="w-full py-12 md:py-24 lg:py-32 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-muted/5"></div>
                    <div className="container px-4 md:px-6 relative max-w-6xl mx-auto">
                        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
                            <div className="flex flex-col justify-center space-y-4">
                                <div className="space-y-2">
                                    <Badge variant="secondary" className="w-fit bg-accent/20 text-primary border-primary/30">
                                        <Shield className="w-3 h-3 mr-1" />
                                        {t("heroBadge")}
                                    </Badge>
                                    <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                                        {t("heroTitle1")}{" "}
                                        <span className="text-primary">
                                            {t("heroTitle2")}
                                        </span>
                                    </h1>
                                    <p className="max-w-[600px] text-muted-foreground md:text-xl">
                                        {t("heroSubtitle")}
                                    </p>
                                </div>
                                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                                    <Button size="lg" className="bg-blue-500 hover:bg-blue-600 w-full min-[400px]:w-auto" asChild>
                                        <Link href="/login">
                                            <Upload className="w-4 h-4 mr-2" />
                                            {t("heroUpload")}
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="w-full min-[400px]:w-auto"
                                        asChild
                                    >
                                        <Link href="#demo">
                                            <Volume2 className="w-4 h-4 mr-2" />
                                            {t("heroWatchDemo")}
                                        </Link>
                                    </Button>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                        <Library className="w-4 h-4 text-primary" />
                                        {t("heroPersonalLibrary")}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Quote className="w-4 h-4 text-primary" />
                                        {t("heroGroundedCitations")}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <GitBranch className="w-4 h-4 text-primary" />
                                        {t("heroOpenSource")}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-center">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-muted/20 rounded-lg blur-2xl"></div>

                                    {/* Animated border effect */}
                                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 via-blue-100 to-blue-500 rounded-lg blur-sm animate-pulse"></div>
                                    <div className="relative bg-card rounded-lg border border-border p-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-primary">
                                                <FileText className="w-5 h-5" />
                                                <span className="text-sm font-mono">{t("processingPaper")}</span>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="text-xs text-muted-foreground">
                                                    <p>{t("checkAnalyzed")}</p>
                                                    <p>{t("checkCitations")}</p>
                                                    <p>{t("checkAudio")}</p>
                                                    <p>{t("checkAnnotations")}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Social Proof - Institution Logos */}
                <section id="about" className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                                {t("trustedTitle1")} <span className="text-primary">{t("trustedTitle2")}</span>
                            </h2>
                            <p className="mt-4 text-muted-foreground md:text-lg max-w-3xl mx-auto">
                                {t("trustedSubtitle")}
                            </p>
                        </div>

                        {/* Institution Logos Marquee */}
                        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg bg-none">
                            <Marquee pauseOnHover className="[--duration:20s]">
                                {logos.map((logo, index) => (
                                    <div key={index} className={`flex items-center justify-center h-12 w-28 rounded-md ${mobileAndDark ? "dark:brightness-100 dark:bg-white/80" : "grayscale dark:grayscale dark:invert dark:brightness-100"} ${!mobileAndDark ? "hover:grayscale-0 hover:brightness-100 hover:bg-white/80 dark:hover:invert-0" : ""} dark:hover:grayscale-0 dark:hover:brightness-100 dark:hover:bg-white/90 transition-all duration-300 mx-4`}>
                                        <Image
                                            src={logo.src}
                                            alt={logo.alt}
                                            width={logo.width}
                                            height={logo.height}
                                            className="object-contain"
                                        />
                                    </div>
                                ))}
                            </Marquee>
                            <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-background"></div>
                            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-background"></div>
                        </div>

                        <div className="mt-12 text-center">
                            <p className="text-sm text-muted-foreground italic">
                                {t("trustedJoin")}
                            </p>
                        </div>
                    </div>
                </section>


                {/* Video Demo Section */}
                <section id="demo" className="w-full py-12 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl mb-4">
                                {t("demoTitle")}
                            </h2>
                            <p className="text-muted-foreground md:text-lg max-w-2xl mx-auto">
                                {t("demoSubtitle")}
                            </p>
                        </div>
                        <div className="w-full max-w-4xl mx-auto">
                            <div className="aspect-video relative rounded-lg overflow-hidden shadow-lg">
                                <iframe
                                    className="absolute top-0 left-0 w-full h-full"
                                    src="https://www.youtube.com/embed/xBwzPyMO8ZM?si=wfMyBLyjaUXAXScA"
                                    title={t("demoVideoTitle")}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Pain Points Section */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                                {t("painTitle1")} <span className="text-primary">{t("painTitle2")}</span>
                            </h2>
                            <p className="mt-4 text-muted-foreground md:text-lg max-w-2xl mx-auto">
                                {t("painSubtitle")}
                            </p>
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            <Card className="group relative overflow-hidden transition-all duration-300 hover:border-blue-500/30">
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute inset-0 from-blue-500/10 via-transparent to-transparent"></div>
                                </div>
                                <CardHeader className="relative z-10">
                                    <Clock className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("painTimeTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <p className="text-muted-foreground">
                                        {t("painTimeText")}
                                    </p>
                                </CardContent>
                            </Card>
                            <Card className="group relative overflow-hidden transition-all duration-300 hover:border-blue-500/30">
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute inset-0 from-blue-500/10 via-transparent to-transparent"></div>
                                </div>
                                <CardHeader className="relative z-10">
                                    <Search className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("painOverloadTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <p className="text-muted-foreground">
                                        {t("painOverloadText")}
                                    </p>
                                </CardContent>
                            </Card>
                            <Card className="group relative overflow-hidden transition-all duration-300 hover:border-blue-500/30">
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute inset-0 from-blue-500/10 via-transparent to-transparent"></div>
                                </div>
                                <CardHeader className="relative z-10">
                                    <Brain className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("painCitationTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <p className="text-muted-foreground">
                                        {t("painCitationText")}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>


                {/* Feature Screenshots Section */}
                <section id="features" className="w-full py-12 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                                {t("featuresTitle1")} <span className="text-primary">{t("featuresTitle2")}</span>
                            </h2>
                            <p className="mt-4 text-muted-foreground md:text-lg max-w-2xl mx-auto">
                                {t("featuresSubtitle")}
                            </p>
                        </div>

                        <div className="grid gap-12 lg:gap-16">
                            {/* Deep Reading */}
                            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
                                <div className="space-y-4">
                                    <Badge variant="outline" className="w-fit border-blue-500/30 text-blue-500">
                                        <FileText className="w-3 h-3 mr-1" />
                                        {t("deepReadingBadge")}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t("deepReadingTitle")}</h3>
                                    <p className="text-muted-foreground">
                                        {t("deepReadingText")}
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("deepReadingLi1")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("deepReadingLi2")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("deepReadingLi3")}</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg blur-xl"></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="https://assets.khoj.dev/op_home/two_pane_view.png"
                                        alt={t("deepReadingAlt")}
                                        className="relative rounded-lg shadow-lg border border-border w-full h-auto"
                                    />
                                </div>
                            </div>

                            {/* Grounded Citations */}
                            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
                                <div className="space-y-4">
                                    <Badge variant="outline" className="w-fit border-blue-500/30 text-blue-500">
                                        <MessageSquareText className="w-3 h-3 mr-1" />
                                        {t("citationsBadge")}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t("citationsTitle")}</h3>
                                    <p className="text-muted-foreground">
                                        {t("citationsText")}
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("citationsLi1")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("citationsLi2")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("citationsLi3")}</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-blue-500/10 rounded-lg blur-xl"></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="https://assets.khoj.dev/op_home/context_grounded_responses.png"
                                        alt={t("citationsAlt")}
                                        className="relative rounded-lg shadow-lg border border-border w-full h-auto"
                                    />
                                </div>
                            </div>

                            {/* Inline Annotations */}
                            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
                                <div className="space-y-4">
                                    <Badge variant="outline" className="w-fit border-blue-500/30 text-blue-500">
                                        <Highlighter className="w-3 h-3 mr-1" />
                                        {t("annotationsBadge")}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t("annotationsTitle")}</h3>
                                    <p className="text-muted-foreground">
                                        {t("annotationsText")}
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("annotationsLi1")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("annotationsLi2")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("annotationsLi3")}</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-blue-500/10 rounded-lg blur-xl"></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="https://assets.khoj.dev/op_home/easy_annotations.png"
                                        alt={t("annotationsAlt")}
                                        className="relative rounded-lg shadow-lg border border-border w-full h-auto"
                                    />
                                </div>
                            </div>

                            {/* Projects */}
                            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
                                <div className="space-y-4">
                                    <Badge variant="outline" className="w-fit border-blue-500/30 text-blue-500">
                                        <FolderKanban className="w-3 h-3 mr-1" />
                                        {t("projectsBadge")}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t("projectsTitle")}</h3>
                                    <p className="text-muted-foreground">
                                        {t("projectsText")}
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("projectsLi1")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("projectsLi2")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("projectsLi3")}</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-blue-500/10 rounded-lg blur-xl"></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="https://assets.khoj.dev/op_home/op_projects.png"
                                        alt={t("projectsAlt")}
                                        className="relative rounded-lg shadow-lg border border-border w-full h-auto"
                                    />
                                </div>
                            </div>

                            {/* Data Tables */}
                            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
                                <div className="space-y-4">
                                    <Badge variant="outline" className="w-fit border-blue-500/30 text-blue-500">
                                        <Table2 className="w-3 h-3 mr-1" />
                                        {t("tablesBadge")}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t("tablesTitle")}</h3>
                                    <p className="text-muted-foreground">
                                        {t("tablesText")}
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("tablesLi1")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("tablesLi2")}</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                            <span>{t("tablesLi3")}</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-blue-500/10 rounded-lg blur-xl"></div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="https://assets.khoj.dev/op_home/project_data_tables.png"
                                        alt={t("tablesAlt")}
                                        className="relative rounded-lg shadow-lg border border-border w-full h-auto"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Open Source Section */}
                <section id="open-source" className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                                {t("openTitle1")} <span className="text-primary">{t("openTitle2")}</span>
                            </h2>
                            <p className="mt-4 text-muted-foreground md:text-lg max-w-2xl mx-auto">
                                {t("openSubtitle")}
                            </p>
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            <Card>
                                <CardHeader>
                                    <GitBranch className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("osCardTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground mb-4">
                                        {t("osCardText")}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <a href="https://github.com/khoj-ai/openpaper" target="_blank" rel="noopener noreferrer">
                                            <GithubIcon className="w-4 h-4 mr-2" />
                                            {t("osCardButton")}
                                        </a>
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <Shield className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("reproTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground mb-4">
                                        {t("reproText")}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <Link href="/blog/manifesto">
                                            {t("reproButton")}
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <Users className="w-8 h-8 text-blue-500 mb-2" />
                                    <CardTitle>{t("communityTitle")}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground mb-4">
                                        {t("communityText")}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <a href="https://github.com/khoj-ai/openpaper" target="_blank" rel="noopener noreferrer">
                                            {t("communityButton")}
                                        </a>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="w-full py-12 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6 max-w-6xl mx-auto">
                        <div className="flex flex-col items-center justify-center space-y-8 text-center">
                            <div className="space-y-4">
                                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                                    {t("ctaTitle1")} <span className="text-primary">{t("ctaTitle2")}</span>
                                </h2>
                                <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl">
                                    {t("ctaText")}
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button size="lg" className="bg-blue-500 hover:bg-blue-600 w-full sm:w-auto" asChild>
                                    <Link href="/login">
                                        <Play className="h-4 w-4 mr-2" />
                                        {t("ctaGetStarted")}
                                    </Link>
                                </Button>
                                <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                                    <Link href="/pricing">
                                        <HandCoins className="h-4 w-4 mr-2" />
                                        {t("ctaPricing")}
                                    </Link>
                                </Button>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-muted-foreground text-sm">
                                <div className="flex items-center gap-2">
                                    <Library className="w-4 h-4 text-primary" />
                                    {t("heroPersonalLibrary")}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Quote className="w-4 h-4 text-primary" />
                                    {t("heroGroundedCitations")}
                                </div>
                                <div className="flex items-center gap-2">
                                    <GitBranch className="w-4 h-4 text-primary" />
                                    {t("heroOpenSource")}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="flex flex-col gap-4 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-border/40 bg-muted/50">
                <p className="text-xs text-muted-foreground text-center sm:text-left">
                    {t("footerMade")}{" "}
                    <a
                        href="https://github.com/khoj-ai/openpaper"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-foreground transition-colors"
                    >
                        {t("footerLocation")}
                    </a>
                    {" "}{t("footerBy")}{" "}
                    <a
                        href="https://khoj.dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-foreground transition-colors"
                    >
                        Khoj Inc.
                    </a>
                </p>
                <nav className="sm:ml-auto flex flex-wrap justify-center sm:justify-end gap-4 sm:gap-6">
                    <Link href="/privacy" className="text-xs hover:underline underline-offset-4 text-muted-foreground hover:text-primary">
                        {t("footerPrivacy")}
                    </Link>
                    <Link href="/tos" className="text-xs hover:underline underline-offset-4 text-muted-foreground hover:text-primary">
                        {t("footerTerms")}
                    </Link>
                    <Link href="https://github.com/khoj-ai/openpaper" className="text-xs hover:underline underline-offset-4 text-muted-foreground hover:text-primary">
                        {t("footerGitHub")}
                    </Link>
                    <Link href="/blog" className="text-xs hover:underline underline-offset-4 text-muted-foreground hover:text-primary">
                        {t("navBlog")}
                    </Link>
                    <Link href="/blog/manifesto" className="text-xs hover:underline underline-offset-4 text-muted-foreground hover:text-primary">
                        {t("footerManifesto")}
                    </Link>
                </nav>
            </footer>
        </div>
    );
}
