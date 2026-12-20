"use client";

import {
    Project,
} from '@/lib/schema';
import {
    Loader,
    ArrowRight,
    CirclePlus,
} from 'lucide-react';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from "sonner";
import { fetchFromApi, getProjectsForPaper } from '@/lib/api';
import { useProjects } from '@/hooks/useProjects';
import { useSubscription, isProjectAtLimit } from '@/hooks/useSubscription';
import { Button } from './ui/button';
import { CreateProjectDialog } from '@/components/CreateProjectDialog';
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
import { Input } from './ui/input';
import { PaperProjectCard } from './PaperProjectCard';
import { useTranslations } from 'next-intl';

interface PaperProjectsProps {
    id: string;
    view?: 'full' | 'compact';
}

export function PaperProjects({ id, view = 'full' }: PaperProjectsProps) {
    const t = useTranslations('paperProjects');
    const [projects, setProjects] = useState<Project[]>([]);
    const { projects: allProjects, isLoading: isLoadingAllProjects } = useProjects(true);
    const [isLoadingProjects, setIsLoadingProjects] = useState(false);
    const [addingToProjectId, setAddingToProjectId] = useState<string | null>(null);
    const [isCreateProjectDialogOpen, setCreateProjectDialogOpen] = useState(false);
    const [isProjectLimitDialogOpen, setProjectLimitDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { subscription } = useSubscription();
    const router = useRouter();

    useEffect(() => {
        if (id) {
            setIsLoadingProjects(true);
            getProjectsForPaper(id)
                .then((paperProjects) => {
                    setProjects(paperProjects || []);
                }).catch(err => {
                    console.error("Error fetching projects", err);
                    toast.error(t("errorFetchingProjects"));
                }).finally(() => {
                    setIsLoadingProjects(false);
                });
        }
    }, [id]);

    const handleUnlink = async (projectId: string) => {
        try {
            await fetchFromApi(`/api/projects/papers/${projectId}/${id}`, {
                method: 'DELETE',
            });
            toast.success(t("paperUnlinked"));
            setProjects(prevProjects => prevProjects.filter(p => p.id !== projectId));
        } catch (error) {
            console.error("Failed to unlink paper from project", error);
            toast.error(t("unlinkFailed"));
        }
    };

    const handleAddPaperToProject = async (projectId: string) => {
        setAddingToProjectId(projectId);
        try {
            await fetchFromApi(`/api/projects/papers/${projectId}`, {
                method: 'POST',
                body: JSON.stringify({ paper_ids: [id] })
            });
            toast.success(t("paperAdded"));

            const projectToAdd = allProjects.find(p => p.id === projectId);
            if (projectToAdd && !projects.some(p => p.id === projectId)) {
                setProjects(prev => [...prev, projectToAdd]);
            }
        } catch (error) {
            console.error("Failed to add paper to project", error);
            toast.error(t("addPaperFailed"));
        } finally {
            setAddingToProjectId(null);
        }
    };

    const handleCreateProjectSubmit = async (title: string, description: string) => {
        try {
            const project = await fetchFromApi("/api/projects", {
                method: "POST",
                body: JSON.stringify({ title, description }),
            });
            toast.success(t("projectCreated"));

            await fetchFromApi(`/api/projects/papers/${project.id}`,
                {
                    method: 'POST',
                    body: JSON.stringify({ paper_ids: [id] })
                });
            toast.success(t("paperAdded"));


            router.push(`/projects/${project.id}`);
        } catch (error) {
            console.error("Failed to create project", error);
            toast.error(t("createProjectFailed"));
        } finally {
            setCreateProjectDialogOpen(false);
        }
    };

    const projectsToAdd = allProjects.filter(p => !projects.some(pp => pp.id === p.id));
    const filteredProjectsToAdd = projectsToAdd.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );


    if (view === 'compact' && !isLoadingProjects && projects.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            {view === 'full' && (
                <>
                    <AlertDialog open={isProjectLimitDialogOpen} onOpenChange={setProjectLimitDialogOpen}>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>{t("limitTitle")}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {t("limitDescription")}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                                <Link href="/pricing">
                                    <AlertDialogAction>{t("upgrade")}</AlertDialogAction>
                                </Link>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    <CreateProjectDialog
                        open={isCreateProjectDialogOpen}
                        onOpenChange={setCreateProjectDialogOpen}
                        onSubmit={handleCreateProjectSubmit}
                    />
                </>
            )}
            {isLoadingProjects ? (
                <div className="flex items-center justify-center py-4">
                    <Loader className="animate-spin mr-2 h-4 w-4" />
                </div>
            ) : projects.length > 0 ? (
                <>
                    <h3 className="text-lg font-semibold">{t("projects")}</h3>
                    {view === 'full' && <p className="text-sm text-muted-foreground">{t("memberOf")}</p>}
                    <div className="space-y-2">
                        {projects.map(project => (
                            <PaperProjectCard
                                key={project.id}
                                project={project}
                                onUnlink={() => handleUnlink(project.id)}
                            />
                        ))}
                    </div>
                </>
            ) : (
                <>
                    {view === 'full' && (
                        <div className="text-left">
                            <p className="text-sm text-muted-foreground">{t("organizeHint")}
                            </p>
                            <Link href="/projects" className="block underline">{t("viewAllProjects")}{" "} <ArrowRight className='inline w-4 h-4' /></Link>
                            <Button
                                onClick={() => {
                                    if (isProjectAtLimit(subscription)) {
                                        setProjectLimitDialogOpen(true);
                                    } else {
                                        setCreateProjectDialogOpen(true);
                                    }
                                }}
                                className="mt-4 w-full"
                            >
                                {t("createWithPaper")}
                            </Button>
                        </div>
                    )}
                </>
            )}
            {view === 'full' && (projectsToAdd.length > 0 || isLoadingAllProjects) && (
                <div className="pt-4 mt-4 border-t">
                    <h3 className="text-lg font-semibold mb-2">{t("addToProjects")}</h3>
                    {(isLoadingProjects || isLoadingAllProjects) ? (
                        <div className="flex items-center justify-center py-4">
                            <Loader className="animate-spin mr-2 h-4 w-4" />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Input
                                placeholder={t("searchProjects")}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="mb-2"
                            />
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                {filteredProjectsToAdd.map(project => (
                                    <div key={project.id} className="flex items-center justify-between gap-2 p-2 border rounded-md">
                                        <div className='min-w-0 flex-1'>
                                            <div className="font-semibold truncate">{project.title}</div>
                                            {project.description && <div className="text-sm text-muted-foreground line-clamp-2">{project.description}</div>}
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleAddPaperToProject(project.id)}
                                            disabled={addingToProjectId === project.id}
                                            className="flex-shrink-0"
                                        >
                                            {addingToProjectId === project.id ? (
                                                <Loader className="animate-spin h-4 w-4" />
                                            ) : (
                                                <CirclePlus className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            {filteredProjectsToAdd.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center">{t("noProjectsFound")}</p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
