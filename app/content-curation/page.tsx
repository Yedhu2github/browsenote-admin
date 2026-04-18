"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Tabs, TabsContent, TabsList, TabsTrigger
} from "@/components/ui/tabs";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Search, FileText, ArrowLeft, Loader2, Check, Trash2 } from "lucide-react";
import { SelectableMarkdown, stripMetadata } from "@/components/selectable-markdown";

// Define data types
type EntityStatus = "Active" | "Draft" | "Generated" | "Published" | "Pending";

interface AppEntity {
    id: string;
    uid?: string;
    title: string;
    description?: string;
    content?: string;
    status: EntityStatus;
    lastUpdated: string;
    is_read?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

function ContentCurationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Navigation State
    const activeTab = searchParams.get('tab') || 'seeds';
    const activeSeed = searchParams.get('seed');
    const activeSprout = searchParams.get('sprout');

    // Data State
    const [seeds, setSeeds] = useState<AppEntity[]>([]);
    const [sprouts, setSprouts] = useState<AppEntity[]>([]);
    const [seedsPagination, setSeedsPagination] = useState<any>(null);
    const [sproutsPagination, setSproutsPagination] = useState<any>(null);
    const [seedsPage, setSeedsPage] = useState(1);
    const [sproutsPage, setSproutsPage] = useState(1);
    const limit = 10;
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [selectedDetails, setSelectedDetails] = useState<AppEntity | null>(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSaved, setShowSaved] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState("");

    // Debounce the search input
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(searchQuery), 300);
        return () => clearTimeout(handler);
    }, [searchQuery]);

    // Fetch master lists
    useEffect(() => {
        const fetchContentCurationData = async () => {
            try {
                setIsLoading(true);
                const queryParam = debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : '';
                
                const [seedsRes, sproutsRes] = await Promise.all([
                    fetch(`/api/blog-generation/seeds?page=${seedsPage}&limit=${limit}${queryParam}`),
                    fetch(`/api/blog-generation/sprouts?page=${sproutsPage}&limit=${limit}${queryParam}`)
                ]);

                let seedsJson: any = { data: [] };
                if (seedsRes.ok) seedsJson = await seedsRes.json();
                
                let sproutsJson: any = { data: [] };
                if (sproutsRes.ok) sproutsJson = await sproutsRes.json();

                const mappedSeeds: AppEntity[] = (Array.isArray(seedsJson.data) ? seedsJson.data : []).map((item: any) => ({
                    id: item.id?.toString() || item.title,
                    uid: item.uid,
                    title: item.title,
                    description: stripMetadata(item.content),
                    status: "Active",
                    lastUpdated: item.last_modified ? new Date(item.last_modified).toLocaleString() : new Date().toLocaleString(),
                    is_read: item.is_read,
                    ...item
                }));

                const mappedSprouts: AppEntity[] = (Array.isArray(sproutsJson.data) ? sproutsJson.data : []).map((item: any) => ({
                    id: item.id?.toString() || item.title,
                    uid: item.uid,
                    title: item.title,
                    content: stripMetadata(item.content),
                    status: "Generated",
                    lastUpdated: item.last_modified ? new Date(item.last_modified).toLocaleString() : new Date().toLocaleString(),
                    is_read: item.is_read,
                    ...item
                }));

                setSeeds(mappedSeeds);
                setSprouts(mappedSprouts);
                setSeedsPagination(seedsJson.pagination);
                setSproutsPagination(sproutsJson.pagination);
            } catch (error) {
                console.error("Error fetching content curation data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchContentCurationData();
    }, [debouncedSearch, seedsPage, sproutsPage]);

    // Fetch Detail view
    useEffect(() => {
        const fetchDetails = async () => {
            if (!activeSeed && !activeSprout) {
                setSelectedDetails(null);
                setIsEditing(false);
                return;
            }

            setIsDetailsLoading(true);
            setIsEditing(false);
            try {
                if (activeSeed) {
                    const res = await fetch(`/api/blog-generation/seeds?title=${encodeURIComponent(activeSeed)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSelectedDetails({
                            id: data.id?.toString() || data.title,
                            uid: data.uid,
                            title: data.title,
                            content: data.content,
                            status: "Active",
                            lastUpdated: data.last_modified ? new Date(data.last_modified).toLocaleString() : new Date().toLocaleString(),
                            is_read: data.is_read,
                            ...data
                        });
                    }
                } else if (activeSprout) {
                    const res = await fetch(`/api/blog-generation/sprouts?title=${encodeURIComponent(activeSprout)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSelectedDetails({
                            id: data.id?.toString() || data.title,
                            uid: data.uid,
                            title: data.title,
                            content: data.content,
                            status: "Generated",
                            lastUpdated: data.last_modified ? new Date(data.last_modified).toLocaleString() : new Date().toLocaleString(),
                            is_read: data.is_read,
                            ...data
                        });
                    }
                }
            } catch (error) {
                console.error("Error fetching details", error);
            } finally {
                setIsDetailsLoading(false);
            }
        };
        fetchDetails();
    }, [activeSeed, activeSprout]);

    // Navigation Handlers
    const navigateToTab = (tab: string) => {
        router.push(`?tab=${tab}`);
    };

    const navigateToDetail = (item: AppEntity, type: "seeds" | "sprouts") => {
        router.push(`?${type === 'seeds' ? 'seed' : 'sprout'}=${encodeURIComponent(item.title)}`);
    };

    const goBackToMain = () => {
        router.push(`?tab=${activeSeed ? 'seeds' : 'sprouts'}`);
    };

    const handleEdit = () => {
        if (!selectedDetails) return;
        setEditedContent(stripMetadata(selectedDetails.content) || "");
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSave = async () => {
        if (!selectedDetails) return;
        const type = activeSeed ? 'seeds' : 'sprouts';
        setIsSaving(true);
        try {
            const res = await fetch(`/api/blog-generation/${type}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    uid: selectedDetails.uid,
                    title: selectedDetails.title,
                    content: editedContent
                })
            });
            if (res.ok) {
                const updatedData = await res.json();
                setSelectedDetails(prev => prev ? { ...prev, content: updatedData.content, lastUpdated: new Date().toLocaleString() } : null);
                setIsEditing(false);
                setShowSaved(true);
                setTimeout(() => setShowSaved(false), 3000);
            }
        } catch (error) {
            console.error("Failed to save content", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedDetails) return;
        if (!confirm(`Are you sure you want to delete this ${activeSeed ? 'seed' : 'sprout'}? This action cannot be undone.`)) return;
        
        const type = activeSeed ? 'seeds' : 'sprouts';
        setIsDeleting(true);
        try {
            const url = `/api/blog-generation/${type}?uid=${selectedDetails.uid}&title=${encodeURIComponent(selectedDetails.title)}`;
            const res = await fetch(url, { method: 'DELETE' });
            if (res.ok) {
                // Update local list state
                if (type === 'seeds') {
                    setSeeds(prev => prev.filter(s => s.uid !== selectedDetails.uid));
                } else {
                    setSprouts(prev => prev.filter(s => s.uid !== selectedDetails.uid));
                }
                goBackToMain();
            }
        } catch (error) {
            console.error("Failed to delete item", error);
        } finally {
            setIsDeleting(false);
        }
    };

    const markAsRead = async (item: AppEntity, type: 'seeds' | 'sprouts') => {
        const url = `/api/blog-generation/${type}`;
        
        try {
            const body = { 
                is_read: true, 
                title: item.title,
                uid: item.uid
            };
    
            const res = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
    
            if (res.ok) {
                // Update local state
                if (selectedDetails && selectedDetails.title === item.title) {
                    setSelectedDetails(prev => prev ? { ...prev, is_read: true } : null);
                }
                const updater = (list: AppEntity[]) => list.map(t => t.title === item.title ? { ...t, is_read: true } : t);
                if (type === 'seeds') setSeeds(updater);
                else setSprouts(updater);
            }
        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };

    // Auto mark as read when viewing content
    useEffect(() => {
        if (selectedDetails && !selectedDetails.is_read) {
            const type = activeSeed ? 'seeds' : 'sprouts';
            markAsRead(selectedDetails, type);
        }
    }, [selectedDetails, activeSeed, activeSprout]);

    const getBadgeStyle = (status: EntityStatus) => {
        switch (status) {
            case "Active":
            case "Published":
                return "bg-emerald-500/10 text-emerald-600 border-transparent hover:bg-emerald-500/20 font-normal dark:text-emerald-400";
            case "Generated":
                return "bg-indigo-500/10 text-indigo-600 border-transparent hover:bg-indigo-500/20 font-normal dark:text-indigo-400";
            case "Draft":
            case "Pending":
                return "bg-amber-500/10 text-amber-600 border-transparent hover:bg-amber-500/20 font-normal dark:text-amber-400";
            default:
                return "bg-muted text-muted-foreground border-transparent font-normal";
        }
    };

    const renderTable = (items: AppEntity[], context: "seeds" | "sprouts") => {
        if (items.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 border rounded-md border-dashed bg-muted/20">
                    <FileText className="w-8 h-8 text-muted-foreground/50 mb-3" />
                    <h3 className="text-sm font-medium">No results found</h3>
                    <p className="text-sm text-muted-foreground mt-1 mb-4">You do not have any items in this category yet.</p>
                    <Button variant="outline" size="sm">Create new</Button>
                </div>
            );
        }

        const pagination = context === "seeds" ? seedsPagination : sproutsPagination;
        const page = context === "seeds" ? seedsPage : sproutsPage;
        const setPage = context === "seeds" ? setSeedsPage : setSproutsPage;

        return (
            <div className="space-y-4">
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="w-[100px] font-medium text-xs uppercase tracking-wider text-muted-foreground">UID</TableHead>
                                <TableHead className="w-[350px] font-medium text-xs uppercase tracking-wider text-muted-foreground">Name</TableHead>
                                <TableHead className="font-medium text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                                <TableHead className="font-medium text-xs uppercase tracking-wider text-muted-foreground">Last updated</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.map((item) => (
                                <TableRow key={item.id} className="hover:bg-muted/40 cursor-pointer group" onClick={() => navigateToDetail(item, context)}>
                                    <TableCell className="font-mono text-[10px] text-muted-foreground truncate max-w-[80px]">
                                        {item.uid || item.id}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm text-foreground">{item.title}</span>
                                                {!item.is_read && (
                                                    <Badge className="h-4 px-1 text-[8px] bg-blue-500 hover:bg-blue-600 text-white border-none">NEW</Badge>
                                                )}
                                            </div>
                                            {(item.description || item.content) && (
                                                <span className="text-xs text-muted-foreground truncate max-w-[300px] mt-0.5">
                                                    {item.description || "Contains content data..."}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={getBadgeStyle(item.status)}>
                                            {item.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {item.lastUpdated}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigateToDetail(item, context);
                                            }}
                                        >
                                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between px-2">
                        <div className="text-xs text-muted-foreground">
                            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} entries
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (page > 1) setPage(page - 1);
                                }}
                                disabled={page === 1}
                                className="h-8 px-2"
                            >
                                Previous
                            </Button>
                            <div className="text-xs font-medium">
                                Page {page} of {pagination.totalPages}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (page < pagination.totalPages) setPage(page + 1);
                                }}
                                disabled={page === pagination.totalPages}
                                className="h-8 px-2"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderView = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center p-24 w-full h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">Fetching data...</p>
                </div>
            );
        }

        // Detail View
        if (activeSeed || activeSprout) {
            if (isDetailsLoading) {
                return (
                    <div className="flex flex-col items-center justify-center p-24 w-full">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                        <p className="text-sm text-muted-foreground">Loading details...</p>
                    </div>
                );
            }

            if (!selectedDetails) {
                return (
                    <div className="flex flex-col items-center justify-center p-12 space-y-4">
                        <p className="text-sm text-muted-foreground">Item not found.</p>
                        <Button variant="outline" size="sm" onClick={goBackToMain}>Return</Button>
                    </div>
                );
            }

            return (
                <div className="flex-1 flex flex-col pt-4 pb-12 w-full max-w-5xl mx-auto">
                    <div className="mb-8">
                        <Button variant="ghost" size="sm" onClick={goBackToMain} className="-ml-3 mb-4 text-muted-foreground">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
                        </Button>
                        <div className="flex items-center gap-3">
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-2xl font-semibold tracking-tight">{selectedDetails.title}</h2>
                                    <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground uppercase bg-muted/30 h-5 px-1.5 border-none">
                                        {selectedDetails.uid || selectedDetails.id}
                                    </Badge>
                                </div>
                            </div>
                            {!selectedDetails.is_read && (
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-none text-[10px]">NEW</Badge>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-xs text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                                        onClick={() => markAsRead(selectedDetails, activeSeed ? 'seeds' : 'sprouts')}
                                    >
                                        <Check className="h-3 w-3 mr-1" />
                                        Mark as read
                                    </Button>
                                </div>
                            )}
                            <Badge variant="outline" className={getBadgeStyle(selectedDetails.status)}>{selectedDetails.status}</Badge>
                            
                            {showSaved && (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200 animate-in fade-in slide-in-from-left-2 duration-300 ml-2">
                                    <Check className="w-3 h-3 mr-1" />
                                    Saved!
                                </Badge>
                            )}
                            
                            {!isEditing ? (
                                <div className="flex items-center gap-2 ml-2">
                                    <Button variant="outline" size="sm" onClick={handleEdit} className="h-8 px-3">
                                        Edit
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={handleDelete} 
                                        disabled={isDeleting}
                                        className="h-8 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive border-transparent hover:border-destructive/20"
                                    >
                                        {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 ml-2">
                                    <Button 
                                        variant="default" 
                                        size="sm" 
                                        onClick={handleSave} 
                                        disabled={isSaving}
                                        className="h-8 px-3 min-w-[70px]"
                                    >
                                        {isSaving ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            "Save"
                                        )}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isSaving} className="h-8 px-3">
                                        Cancel
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={handleDelete} 
                                        disabled={isDeleting}
                                        className="h-8 px-3 text-destructive hover:bg-destructive/10"
                                    >
                                        {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                    </Button>
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Last updated: {selectedDetails.lastUpdated}
                        </p>
                    </div>

                    <div className="p-8 border rounded-lg bg-card shadow-sm min-h-[500px] flex flex-col">
                        {isEditing ? (
                            <div className="flex flex-col flex-1 h-full gap-2">
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest px-1 font-medium">Content only — Title & UID are fixed</p>
                                <textarea
                                    className="w-full flex-1 min-h-[400px] p-4 font-mono text-sm bg-muted/20 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                                    value={editedContent}
                                    onChange={(e) => setEditedContent(e.target.value)}
                                    placeholder="Edit markdown content..."
                                />
                            </div>
                        ) : (
                            <SelectableMarkdown 
                                content={selectedDetails.content || "No content available."} 
                                documentUid={selectedDetails.uid || selectedDetails.id}
                            />
                        )}
                    </div>
                </div>
            );
        }

        // List View
        return (
            <Tabs value={activeTab} onValueChange={navigateToTab} className="w-full flex-1 flex flex-col">
                <div className="flex items-center justify-between border-b pb-0 mb-6 w-full">
                    <TabsList variant="line" className="h-10 bg-transparent p-0 w-full justify-start space-x-6 border-none">
                        <TabsTrigger
                            value="seeds"
                            className="h-10 rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2 font-medium text-muted-foreground transition-none data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none hover:text-foreground"
                        >
                            Seeds
                        </TabsTrigger>
                        <TabsTrigger
                            value="sprouts"
                            className="h-10 rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2 font-medium text-muted-foreground transition-none data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none hover:text-foreground"
                        >
                            Sprouts
                        </TabsTrigger>
                    </TabsList>

                    <div className="hidden lg:flex items-center gap-2 pb-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search seeds and sprouts..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-8 w-64 rounded-md bg-muted/50 pl-8 pr-4 text-sm focus-visible:bg-transparent"
                            />
                        </div>
                    </div>
                </div>

                <TabsContent value="seeds" className="mt-0 outline-none flex-1">
                    {renderTable(seeds, "seeds")}
                </TabsContent>

                <TabsContent value="sprouts" className="mt-0 outline-none flex-1">
                    {renderTable(sprouts, "sprouts")}
                </TabsContent>
            </Tabs>
        );
    };

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col h-full">
            {/* Header section */}
            <div className="flex flex-col px-8 py-6 border-b bg-background">
                <div className="flex justify-between items-center w-full">
                    <div>
                        <h1 className="text-2xl font-normal tracking-tight text-foreground">Content Curation</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your generation seeds and output sprouts.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="px-3 py-2 flex items-center gap-6 border rounded-lg bg-muted/10">
                            <span className="text-xs font-medium text-muted-foreground">seeds</span>
                            <span className="text-lg font-semibold">{seeds.length}</span>
                        </div>
                        <div className="px-3 py-2 flex items-center gap-6 border rounded-lg bg-muted/10">
                            <span className="text-xs font-medium text-muted-foreground">sprouts</span>
                            <span className="text-lg font-semibold">{sprouts.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-8 py-6 flex-1 flex flex-col">
                {renderView()}
            </div>
        </div>
    );
}

export default function ContentCurationPage() {
    return (
        <Suspense fallback={<div className="p-8 text-muted-foreground flex items-center justify-center h-full"><Loader2 className="animate-spin mr-2" /> Loading interface...</div>}>
            <ContentCurationContent />
        </Suspense>
    );
}
