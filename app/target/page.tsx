"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Tabs, TabsContent, TabsList, TabsTrigger
} from "@/components/ui/tabs";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
    Sheet, SheetContent, SheetDescription, SheetTitle, SheetClose
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Search, FileText, ArrowLeft, ArrowRight, Clock, Loader2, Check } from "lucide-react";
import { SelectableMarkdown, stripMetadata } from "@/components/selectable-markdown";

// Define mock data types
type EntityStatus = "Active" | "Draft" | "Generated" | "Published" | "Pending";

interface UpdateEntity {
    topic_name?: string;
    niche_name?: string;
    date: string;
    content: string;
    last_modified: string;
    is_read?: boolean;
}

interface AppEntity {
    id: string;
    uid?: string;
    title: string;
    description?: string;
    status: EntityStatus;
    lastUpdated: string;
    updates?: UpdateEntity[];
    is_read?: boolean;
    unread_updates_count?: number | string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

/**
 * Extracts the first 10 words after the first title (#) from markdown content.
 */
function extractDescription(content: string = ""): string {
    const cleanContent = stripMetadata(content);
    if (!cleanContent) return "";
    
    // Remove the first H1 header and any leading/trailing whitespace
    const contentWithoutTitle = cleanContent.replace(/^#\s+.*?\n/, "").trim();
    
    // Remove other markdown headers and symbols to get clean text
    const cleanText = contentWithoutTitle
        .replace(/#{1,6}\s+.*?\n/g, "") // remove all headers
        .replace(/[#*`>_-]/g, "")       // remove markdown symbols
        .replace(/\s+/g, " ")           // normalize whitespace
        .trim();

    const words = cleanText.split(/\s+/);
    if (words.length <= 10) return cleanText;
    return words.slice(0, 10).join(" ") + "...";
}

function TargetManagementContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Navigation State
    const activeTab = searchParams.get('tab') || 'topics';
    const activeTopic = searchParams.get('topic');
    const activeNiche = searchParams.get('niche');
    const activeUpdate = searchParams.get('update');

    // Data State
    const [topics, setTopics] = useState<AppEntity[]>([]);
    const [niches, setNiches] = useState<AppEntity[]>([]);
    const [topicsPagination, setTopicsPagination] = useState<any>(null);
    const [nichesPagination, setNichesPagination] = useState<any>(null);
    const [topicsPage, setTopicsPage] = useState(1);
    const [nichesPage, setNichesPage] = useState(1);
    const limit = 10;
    const [isLoading, setIsLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");

    const [selectedDetails, setSelectedDetails] = useState<AppEntity | null>(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);

    // Edit Panel State
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingContext, setEditingContext] = useState<"topics" | "niches">("topics");
    const [editingItem, setEditingItem] = useState<AppEntity | null>(null);
    const [formData, setFormData] = useState<Partial<AppEntity>>({});

    // Fetch master lists
    useEffect(() => {
        const fetchTargetData = async () => {
            try {
                const topicsResponse = await fetch(`/api/blog-generation/topics?page=${topicsPage}&limit=${limit}`);
                let topicsJson: any = { data: [] };
                if (topicsResponse.ok) topicsJson = await topicsResponse.json();

                const nichesResponse = await fetch(`/api/blog-generation/niche?page=${nichesPage}&limit=${limit}`);
                let nichesJson: any = { data: [] };
                if (nichesResponse.ok) nichesJson = await nichesResponse.json();

                const mappedTopics: AppEntity[] = (Array.isArray(topicsJson.data) ? topicsJson.data : []).map((item: any) => ({
                    id: item.id?.toString() || item.name,
                    uid: item.uid,
                    title: item.name,
                    description: extractDescription(item.content),
                    status: "Active",
                    lastUpdated: item.last_modified ? new Date(item.last_modified).toLocaleString() : new Date().toLocaleString(),
                    ...item
                }));

                const mappedNiches: AppEntity[] = (Array.isArray(nichesJson.data) ? nichesJson.data : []).map((item: any) => ({
                    id: item.id?.toString() || item.name,
                    uid: item.uid,
                    title: item.name,
                    description: extractDescription(item.content),
                    status: "Draft",
                    lastUpdated: item.last_modified ? new Date(item.last_modified).toLocaleString() : new Date().toLocaleString(),
                    ...item
                }));

                setTopics(mappedTopics);
                setNiches(mappedNiches);
                setTopicsPagination(topicsJson.pagination);
                setNichesPagination(nichesJson.pagination);
            } catch (error) {
                console.error("Error fetching target data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTargetData();
    }, [activeTopic, activeNiche, activeUpdate, topicsPage, nichesPage]);

    // Fetch Detail view
    useEffect(() => {
        const fetchDetails = async () => {
            if (!activeTopic && !activeNiche) {
                setSelectedDetails(null);
                return;
            }

            setIsDetailsLoading(true);
            try {
                if (activeTopic) {
                    const res = await fetch(`/api/blog-generation/topics?name=${encodeURIComponent(activeTopic)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSelectedDetails({
                            id: data.id?.toString() || data.name,
                            uid: data.uid,
                            title: data.name,
                            description: extractDescription(data.content),
                            status: "Active",
                            lastUpdated: data.last_modified ? new Date(data.last_modified).toLocaleString() : new Date().toLocaleString(),
                            updates: data.updates || [],
                            ...data
                        });
                    }
                } else if (activeNiche) {
                    const res = await fetch(`/api/blog-generation/niche?name=${encodeURIComponent(activeNiche)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSelectedDetails({
                            id: data.id?.toString() || data.name,
                            uid: data.uid,
                            title: data.name,
                            description: extractDescription(data.content),
                            status: "Draft",
                            lastUpdated: data.last_modified ? new Date(data.last_modified).toLocaleString() : new Date().toLocaleString(),
                            updates: data.updates || [],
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
    }, [activeTopic, activeNiche]);

    // Navigation Handlers
    const navigateToTab = (tab: string) => {
        router.push(`?tab=${tab}`);
    };

    const navigateToDetail = (item: AppEntity, type: "topics" | "niches") => {
        router.push(`?${type === 'topics' ? 'topic' : 'niche'}=${encodeURIComponent(item.title)}`);
    };

    const navigateToUpdate = (date: string) => {
        const param = activeTopic ? `topic=${encodeURIComponent(activeTopic)}` : `niche=${encodeURIComponent(activeNiche || "")}`;
        router.push(`?${param}&update=${encodeURIComponent(date)}`);
    };

    const goBackToMain = () => {
        router.push(`?tab=${activeTopic ? 'topics' : 'niches'}`);
    };

    const goBackToDetail = () => {
        const param = activeTopic ? `topic=${encodeURIComponent(activeTopic)}` : `niche=${encodeURIComponent(activeNiche || "")}`;
        router.push(`?${param}`);
    };

    // Editor handlers
    const handleEditClick = (item: AppEntity, context: typeof editingContext) => {
        setEditingContext(context);
        setEditingItem(item);
        setFormData({ ...item });
        setIsSheetOpen(true);
    };

    const handleSave = () => {
        if (!editingItem) return;
        const updateArray = (arr: AppEntity[]) =>
            arr.map(item => item.id === editingItem.id ? { ...item, ...formData, lastUpdated: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } as AppEntity : item);

        switch (editingContext) {
            case "topics": setTopics(updateArray(topics)); break;
            case "niches": setNiches(updateArray(niches)); break;
        }

        setIsSheetOpen(false);
        setEditingItem(null);
    };

    const markAsRead = async (item: AppEntity, type: 'topics' | 'niche', updateDate?: string) => {
        const url = `/api/blog-generation/${type}`;
        
        try {
            const body: any = { 
                is_read: true, 
                name: item.title,
                type: updateDate ? 'update' : 'topic'
            };
            if (updateDate) {
                body.date = updateDate;
            }
    
            const res = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
    
            if (res.ok) {
                // Update local state
                if (updateDate) {
                    // Update specific update in selectedDetails if applicable
                    if (selectedDetails && selectedDetails.title === item.title) {
                        setSelectedDetails(prev => {
                            if (!prev) return null;
                            return {
                                ...prev,
                                updates: prev.updates?.map(u => u.date === updateDate ? { ...u, is_read: true } : u)
                            };
                        });
                    }
                    
                    // Update in master lists
                    const updater = (list: AppEntity[]) => list.map(t => {
                        if (t.title === item.title) {
                            return {
                                ...t,
                                updates: t.updates?.map(u => u.date === updateDate ? { ...u, is_read: true } : u)
                            };
                        }
                        return t;
                    });
                    if (type === 'topics') setTopics(updater);
                    else setNiches(updater);
                } else {
                    // Update main entity
                    if (selectedDetails && selectedDetails.title === item.title) {
                        setSelectedDetails(prev => prev ? { ...prev, is_read: true } : null);
                    }
                    const updater = (list: AppEntity[]) => list.map(t => t.title === item.title ? { ...t, is_read: true } : t);
                    if (type === 'topics') setTopics(updater);
                    else setNiches(updater);
                }
            }
        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };

    // Auto mark as read when viewing an update
    useEffect(() => {
        if (activeUpdate && selectedDetails) {
            // Ensure selectedDetails matches the active topic/niche to avoid race conditions
            const isMatch = (activeTopic && selectedDetails.title === activeTopic) || 
                            (activeNiche && selectedDetails.title === activeNiche);
            
            if (!isMatch) return;

            const updateObj = selectedDetails.updates?.find(u => u.date === activeUpdate);
            if (updateObj && !updateObj.is_read) {
                const type = activeTopic ? 'topics' : 'niche';
                markAsRead(selectedDetails, type, activeUpdate);
            }
        }
    }, [activeUpdate, selectedDetails, activeTopic, activeNiche]);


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

    // Render Main Table
    const renderTable = (items: AppEntity[], context: "topics" | "niches") => {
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

        const pagination = context === "topics" ? topicsPagination : nichesPagination;
        const page = context === "topics" ? topicsPage : nichesPage;
        const setPage = context === "topics" ? setTopicsPage : setNichesPage;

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
                                                {(!item.is_read || Number(item.unread_updates_count) > 0) && (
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
                                        <div className="flex justify-end pr-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditClick(item, context);
                                                }}
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </div>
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

    // View layer switching
    const renderView = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center p-24 w-full h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">Fetching data...</p>
                </div>
            );
        }

        // Update View
        if (activeUpdate && selectedDetails) {
            const updateObj = selectedDetails.updates?.find(u => u.date === activeUpdate);
            return (
                <div className="flex-1 flex flex-col space-y-6 pt-4 pb-12 w-full max-w-4xl mx-auto">
                    <div>
                        <Button variant="ghost" size="sm" onClick={goBackToDetail} className="-ml-3 mb-4 text-muted-foreground">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to {activeTopic ? "Topic" : "Niche"}
                        </Button>
                        <div className="flex items-center gap-3 mb-2">
                            <Clock className="w-5 h-5 text-muted-foreground" />
                            <h2 className="text-2xl font-semibold tracking-tight">Update for {activeUpdate}</h2>
                            {updateObj && !updateObj.is_read && (
                                <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-none text-[10px]">NEW</Badge>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {updateObj?.last_modified ? `Last modified: ${new Date(updateObj.last_modified).toLocaleString()}` : ""}
                        </p>
                    </div>
                    <div className="p-8 border rounded-lg bg-card shadow-sm">
                        {updateObj ? (
                            <SelectableMarkdown 
                                content={updateObj.content} 
                                documentUid={selectedDetails.uid || selectedDetails.id} 
                            />
                        ) : (
                            <p className="text-muted-foreground text-sm">Update content not found.</p>
                        )}
                    </div>
                </div>
            );
        }

        // Detail View (Topic / Niche)
        if ((activeTopic || activeNiche)) {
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

            const activeUpdates = [...(selectedDetails.updates || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            const latestUpdate = activeUpdates[0];

            return (
                <div className="flex-1 flex flex-col pt-4 pb-12 w-full max-w-5xl mx-auto">
                    <div className="mb-8">
                        <Button variant="ghost" size="sm" onClick={goBackToMain} className="-ml-3 mb-4 text-muted-foreground">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                        </Button>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-semibold tracking-tight">{selectedDetails.title}</h2>
                            {!selectedDetails.is_read && (
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-none text-[10px]">NEW</Badge>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-xs text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                                        onClick={() => markAsRead(selectedDetails, activeTopic ? 'topics' : 'niche')}
                                    >
                                        <Check className="h-3 w-3 mr-1" />
                                        Mark description read
                                    </Button>
                                </div>
                            )}
                            <Badge variant="outline" className={getBadgeStyle(selectedDetails.status)}>{selectedDetails.status}</Badge>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            <div className="p-8 border rounded-lg bg-card shadow-sm">
                                <h3 className="text-lg font-medium mb-4 pb-2 border-b">Description & Context</h3>
                                <SelectableMarkdown 
                                    content={selectedDetails.description || "No description provided."} 
                                    documentUid={selectedDetails.uid || selectedDetails.id}
                                />
                            </div>

                            {latestUpdate && (
                                <div className="p-8 border rounded-lg bg-card shadow-sm">
                                    <div className="flex justify-between items-center mb-4 pb-2 border-b">
                                        <h3 className="text-lg font-medium">Latest Update: {latestUpdate.date}</h3>
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="h-7 text-xs"
                                            onClick={() => navigateToUpdate(latestUpdate.date)}
                                        >
                                            View Full
                                        </Button>
                                    </div>
                                    <SelectableMarkdown 
                                        content={latestUpdate.content} 
                                        documentUid={selectedDetails.uid || selectedDetails.id}
                                    />
                                </div>
                            )}

                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">Recent Updates</h3>
                                {activeUpdates.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 border rounded-md border-dashed bg-muted/20">
                                        <p className="text-sm text-muted-foreground">No updates available.</p>
                                    </div>
                                ) : (
                                    <div className="rounded-md border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="bg-muted/50">
                                                    <TableHead className="w-[150px] font-medium text-xs uppercase tracking-wider text-muted-foreground">Date</TableHead>
                                                    <TableHead className="font-medium text-xs uppercase tracking-wider text-muted-foreground">Snippet</TableHead>
                                                    <TableHead className="w-[200px] font-medium text-xs uppercase tracking-wider text-muted-foreground">Last Modified</TableHead>
                                                    <TableHead className="w-[50px]"></TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {activeUpdates.map((u, i) => (
                                                    <TableRow key={i} className="hover:bg-muted/40 cursor-pointer group" onClick={() => navigateToUpdate(u.date)}>
                                                        <TableCell className="font-medium text-sm">
                                                            <div className="flex items-center gap-2">
                                                                {u.date}
                                                                {!u.is_read && (
                                                                    <div className="relative group/new">
                                                                        <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-none text-[8px] h-4 px-1">NEW</Badge>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="absolute -top-2 -right-6 h-6 w-6 rounded-full opacity-0 group-hover/new:opacity-100 transition-opacity bg-background border shadow-sm z-20"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                markAsRead(selectedDetails, activeTopic ? 'topics' : 'niche', u.date);
                                                                            }}
                                                                            title="Mark as read"
                                                                        >
                                                                            <Check className="h-3 w-3 text-blue-500" />
                                                                        </Button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-sm text-muted-foreground">
                                                            <div className="line-clamp-1 max-w-[400px]">
                                                                {u.content.slice(0, 100).replace(/[#*`]/g, '')}...
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-xs text-muted-foreground">
                                                            {new Date(u.last_modified).toLocaleString()}
                                                        </TableCell>
                                                        <TableCell>
                                                            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Metadata Sidebar */}
                        <div className="space-y-6">
                            <div className="border rounded-lg p-5 bg-muted/10 space-y-4">
                                <div>
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total Updates</h4>
                                    <span className="text-2xl font-semibold">{activeUpdates.length}</span>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Last Updated</h4>
                                    <span className="text-sm">{selectedDetails.lastUpdated}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // Main Dashboard View (Tables)
        return (
            <Tabs value={activeTab} onValueChange={navigateToTab} className="w-full flex-1 flex flex-col">
                <div className="flex items-center justify-between border-b pb-0 mb-6 w-full">
                    <TabsList variant="line" className="h-10 bg-transparent p-0 w-full justify-start space-x-6 border-none">
                        <TabsTrigger
                            value="topics"
                            className="h-10 rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2 font-medium text-muted-foreground transition-none data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none hover:text-foreground"
                        >
                            Topics
                        </TabsTrigger>
                        <TabsTrigger
                            value="niches"
                            className="h-10 rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2 font-medium text-muted-foreground transition-none data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none hover:text-foreground"
                        >
                            Niches
                        </TabsTrigger>
                    </TabsList>

                    <div className="hidden lg:flex items-center gap-2 pb-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-8 w-64 rounded-md bg-muted/50 pl-8 pr-4 text-sm focus-visible:bg-transparent"
                            />
                        </div>
                    </div>
                </div>

                <TabsContent value="topics" className="mt-0 outline-none flex-1">
                    {renderTable(topics.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || (t.description || "").toLowerCase().includes(searchQuery.toLowerCase())), "topics")}
                </TabsContent>

                <TabsContent value="niches" className="mt-0 outline-none flex-1">
                    {renderTable(niches.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || (t.description || "").toLowerCase().includes(searchQuery.toLowerCase())), "niches")}
                </TabsContent>
            </Tabs>
        );
    };

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col h-full">
            <div className="flex flex-col px-8 py-6 border-b bg-background">
                <div className="flex justify-between items-center w-full">
                    <div>
                        <h1 className="text-2xl font-normal tracking-tight text-foreground">Target Definition</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your topics and specific audience niches.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="px-3 py-2 flex items-center gap-6 border rounded-lg bg-muted/10">
                            <span className="text-xs font-medium text-muted-foreground">Topics</span>
                            <span className="text-lg font-semibold">{topics.length}</span>
                        </div>
                        <div className="px-3 py-2 flex items-center gap-6 border rounded-lg bg-muted/10">
                            <span className="text-xs font-medium text-muted-foreground">Niches</span>
                            <span className="text-lg font-semibold">{niches.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-8 py-6 flex-1 flex flex-col">
                {renderView()}
            </div>

            {/* Editor Sheet */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="flex flex-col sm:max-w-xl w-[90vw] p-0 border-l gap-0 shadow-lg" showCloseButton={false}>
                    <div className="p-5 border-b sticky top-0 bg-background z-10 flex justify-between items-center">
                        <div>
                            <SheetTitle className="text-lg font-medium">Edit Document</SheetTitle>
                            <SheetDescription className="text-xs mt-1">
                                Context: {editingContext}
                            </SheetDescription>
                        </div>
                        <div className="flex gap-2">
                            <SheetClose asChild>
                                <Button variant="ghost" size="sm" className="h-8">Cancel</Button>
                            </SheetClose>
                            <Button size="sm" className="h-8" onClick={handleSave}>Save</Button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 bg-muted/10">
                        <div className="space-y-6 max-w-lg mx-auto">
                            <div className="space-y-2">
                                <Label htmlFor="title" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</Label>
                                <Input
                                    id="title"
                                    value={formData.title || ""}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="h-9 rounded-md bg-background focus-visible:ring-1 focus-visible:ring-ring"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</Label>
                                <textarea
                                    id="description"
                                    value={formData.description || ""}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
                                />
                                <p className="text-[11px] text-muted-foreground mt-1">Provide context to guide the prompt logic.</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</Label>
                                <select
                                    id="status"
                                    value={formData.status || "Draft"}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as EntityStatus })}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Generated">Generated</option>
                                    <option value="Active">Active</option>
                                    <option value="Published">Published</option>
                                </select>
                            </div>

                            <div className="pt-6 border-t mt-8">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Metadata</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col">
                                        <span className="text-[11px] text-muted-foreground mb-1">Created By</span>
                                        <span className="text-sm text-foreground">Admin</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] text-muted-foreground mb-1">Last Updated</span>
                                        <span className="text-sm text-foreground">{editingItem?.lastUpdated}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default function TargetManagementPage() {
    return (
        <Suspense fallback={<div className="p-8 text-muted-foreground">Loading interface...</div>}>
            <TargetManagementContent />
        </Suspense>
    );
}