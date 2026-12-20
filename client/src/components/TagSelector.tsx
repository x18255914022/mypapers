"use client";

import { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { fetchFromApi } from "@/lib/api";
import { PaperTag } from "@/lib/schema";
import { toast } from "sonner";
import { PlusCircle } from "lucide-react";

interface TagSelectorProps {
    paperIds: string[];
    onTagsApplied: () => void;
}

export function TagSelector({ paperIds, onTagsApplied }: TagSelectorProps) {
    const t = useTranslations("tagSelector");
    const [tags, setTags] = useState<PaperTag[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
    const [newTagName, setNewTagName] = useState("");

    useEffect(() => {
        const getTags = async () => {
            try {
                const allTags = await fetchFromApi("/api/paper/tag/");
                setTags(allTags);
            } catch (error) {
                console.error("Failed to fetch tags", error);
                toast.error(t("loadFailed"));
            }
        };
        getTags();
    }, []);

    const filteredTags = useMemo(() => {
        return tags.filter((tag) =>
            tag.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [tags, searchTerm]);

    const handleTagSelection = (tagId: string, checked: boolean) => {
        const newSelectedTags = new Set(selectedTags);
        if (checked) {
            newSelectedTags.add(tagId);
        } else {
            newSelectedTags.delete(tagId);
        }
        setSelectedTags(newSelectedTags);
    };

    const handleCreateTag = async () => {
        if (!newTagName.trim()) return;
        try {
            const newTag = await fetchFromApi("/api/paper/tag/", {
                method: "POST",
                body: JSON.stringify({ name: newTagName }),
            });
            setTags([...tags, newTag]);
            setNewTagName("");
            toast.success(`Tag "${newTag.name}" created.`);
        } catch (error) {
            console.error("Failed to create tag", error);
            toast.error(t("createFailed"));
        }
    };

    const handleApplyTags = async () => {
        try {
            await fetchFromApi("/api/paper/tag/bulk", {
                method: "POST",
                body: JSON.stringify({
                    paper_ids: paperIds,
                    tag_ids: Array.from(selectedTags),
                }),
            });
            onTagsApplied();
        } catch (error) {
            console.error("Failed to apply tags", error);
            toast.error(t("applyFailed"));
        }
    };

    return (
        <div className="p-4 space-y-4">
            <Input
                placeholder={t("filterPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <ScrollArea className="h-48">
                <div className="space-y-2">
                    {filteredTags.map((tag) => (
                        <div key={tag.id} className="flex items-center space-x-2">
                            <Checkbox
                                id={`tag-${tag.id}`}
                                checked={selectedTags.has(tag.id)}
                                onCheckedChange={(checked) =>
                                    handleTagSelection(tag.id, !!checked)
                                }
                            />
                            <label
                                htmlFor={`tag-${tag.id}`}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                {tag.name}
                            </label>
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <div className="flex items-center space-x-2">
                <Input
                    placeholder={t("createPlaceholder")}
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
                />
                <Button variant="outline" size="icon" onClick={handleCreateTag}>
                    <PlusCircle className="h-4 w-4" />
                </Button>
            </div>
            <Button
                onClick={handleApplyTags}
                className="w-full"
                disabled={selectedTags.size === 0}
            >
                {t("apply")}
            </Button>
        </div>
    );
}
