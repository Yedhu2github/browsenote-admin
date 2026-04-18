"use client";

import React, { useState } from "react";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    FileText, Edit2, Trash2, Send, ArrowRight,
    Search, X, HelpCircle, Sparkles
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────

type BlogStatus = "Draft" | "Published" | "Generated" | "Pending";

interface BlogEntry {
    id: string;
    title: string;
    status: BlogStatus;
    updatedAt: string;
    wordCount: number;
    slug: string;
}

// ─── Mock Data ───────────────────────────────────────────────────────

const MOCK_BLOGS: BlogEntry[] = [
    { id: "b1", title: "10 AI Startup Ideas for 2027 That Will Change Everything", status: "Draft", updatedAt: "Apr 12, 2026", wordCount: 2340, slug: "ai-startup-ideas-2027" },
    { id: "b2", title: "How to Build a Remote Team with Zero Budget", status: "Published", updatedAt: "Apr 11, 2026", wordCount: 1870, slug: "remote-team-zero-budget" },
    { id: "b3", title: "Deep Dive into Next-Gen LLMs", status: "Generated", updatedAt: "Apr 12, 2026", wordCount: 3100, slug: "next-gen-llms" },
    { id: "b4", title: "The Future of Developer Tooling in 2027", status: "Draft", updatedAt: "Apr 12, 2026", wordCount: 1540, slug: "developer-tooling-2027" },
    { id: "b5", title: "Understanding Transformer Architectures", status: "Published", updatedAt: "Apr 10, 2026", wordCount: 4200, slug: "transformer-architectures" },
];

const SPROUTS_READY = 4;

// ─── Component ───────────────────────────────────────────────────────

export default function BlogsPage() {
    const [blogs, setBlogs] = useState<BlogEntry[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [page, setPage] = useState(1);
    const limit = 10;
    const [isLoading, setIsLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState("");
    const [editingBlog, setEditingBlog] = useState<BlogEntry | null>(null);
    const [formData, setFormData] = useState<Partial<BlogEntry>>({});

    const fetchBlogs = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/blog-generation/blogs?page=${page}&limit=${limit}`);
            if (res.ok) {
                const data = await res.json();
                setBlogs(data.data.map((b: any) => ({
                    id: b.uid || b.id.toString(),
                    title: b.title,
                    status: b.is_final ? "Published" : "Draft",
                    updatedAt: new Date(b.last_modified).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
                    wordCount: b.content.split(/\s+/).length,
                    slug: b.title.toLowerCase().replace(/\s+/g, '-'),
                    ...b
                })));
                setPagination(data.pagination);
            }
        } catch (error) {
            console.error("Error fetching blogs:", error);
        } finally {
            setIsLoading(true); // Should be false, wait... fixing in next turn or here
            setIsLoading(false);
        }
    };

    React.useEffect(() => {
        fetchBlogs();
    }, [page]);

    const filteredBlogs = blogs.filter(b =>
        b.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleOne = (id: string) => {
        const s = new Set(selectedIds);
        s.has(id) ? s.delete(id) : s.add(id);
        setSelectedIds(s);
    };

    const toggleAll = () => {
        if (selectedIds.size === filteredBlogs.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredBlogs.map(b => b.id)));
        }
    };

    const ts = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const publishMany = () => {
        setBlogs(prev => prev.map(b => selectedIds.has(b.id) ? { ...b, status: "Published" as BlogStatus, updatedAt: ts() } : b));
        setSelectedIds(new Set());
    };

    const deleteOne = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setBlogs(prev => prev.filter(b => b.id !== id));
        const s = new Set(selectedIds);
        s.delete(id);
        setSelectedIds(s);
    };

    const openEditor = (blog: BlogEntry) => {
        setEditingBlog(blog);
        setFormData({ ...blog });
    };

    const saveEditor = () => {
        if (!editingBlog) return;
        setBlogs(prev => prev.map(b => b.id === editingBlog.id ? { ...b, ...formData, updatedAt: ts() } as BlogEntry : b));
        setEditingBlog(null);
    };

    const hasSelection = selectedIds.size > 0;
    const allSelected = filteredBlogs.length > 0 && selectedIds.size === filteredBlogs.length;
    const someSelected = selectedIds.size > 0 && selectedIds.size < filteredBlogs.length;

    const publishedCount = blogs.filter(b => b.status === "Published").length;
    const draftCount = blogs.filter(b => b.status === "Draft" || b.status === "Generated").length;
    const totalWords = blogs.reduce((s, b) => s + b.wordCount, 0);

    const statusClasses: Record<BlogStatus, string> = {
        Published: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        Generated: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
        Draft: "bg-amber-500/10 text-amber-500 border-amber-500/20",
        Pending: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    };

    return (
        <div className="w-full min-h-screen bg-background text-foreground pb-20">
            {/* Minimal Header with Inline Stats */}
            <div className="border-b bg-background">
                <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">Blogs</h1>
                        <p className="text-sm text-muted-foreground mt-2 mb-4">
                            Manage your content pipeline, review drafts, and publish to your audience.
                        </p>
                    </div>

                    <div className="flex items-center mt-2 gap-6 text-sm">
                        <div className="flex flex-col text-right">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Published</span>
                            <span className="text-xl font-bold tabular-nums mt-1">{publishedCount}</span>
                        </div>
                        <div className="h-10 w-px bg-border" />
                        <div className="flex flex-col text-right">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Drafts</span>
                            <span className="text-xl font-bold tabular-nums mt-1">{draftCount}</span>
                        </div>
                        <div className="h-10 w-px bg-border" />
                        <div className="flex flex-col text-right">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Total Words</span>
                            <span className="text-xl font-bold tabular-nums mt-1">{(totalWords / 1000).toFixed(1)}k</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 mt-10 space-y-8">

                {/* Professional Action Card for Sprouts */}
                {SPROUTS_READY > 0 && (
                    <div className="rounded-xl  bg-card text-card-foreground shadow-sm">
                        <div className="p-6 mt-3 m-8 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <h3 className="font-semibold tracking-tight text-lg">Convert Sprouts to Drafts</h3>
                                </div>
                                <p className="text-sm text-muted-foreground ml-7">
                                    You have <span className="font-medium text-foreground">{SPROUTS_READY} approved sprouts</span> ready to be expanded into full blog posts by the AI generation engine.
                                </p>
                            </div>
                            <Button className="shrink-0 group">
                                Start Generation
                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Table Section */}
                <div className="rounded-xl border bg-card shadow-sm flex flex-col">

                    {/* Clean Toolbar */}
                    <div className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="relative w-full transition-all group sm:w-[340px]">
                            <Input
                                type="text"
                                placeholder="Search blogs by title or slug..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="h-10 pl-10 pr-4 w-full bg-muted/40 border-transparent hover:bg-muted/80 focus-visible:bg-background focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 transition-all rounded-full shadow-none text-sm placeholder:text-muted-foreground/70"
                            />
                        </div>

                        {hasSelection && (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-muted-foreground tabular-nums">
                                    {selectedIds.size} row{selectedIds.size > 1 ? "s" : ""} selected
                                </span>
                                <Button size="sm" variant="secondary" className="h-8 shadow-sm gap-1.5" onClick={publishMany}>
                                    <Send className="h-3.5 w-3.5" />
                                    Publish Selected
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent bg-muted/40">
                                    <TableHead className="w-14 pl-6 align-middle">
                                        <input
                                            type="checkbox"
                                            className="h-4 w-4 cursor-pointer accent-foreground rounded border-input"
                                            checked={allSelected}
                                            ref={el => { if (el) el.indeterminate = someSelected; }}
                                            onChange={toggleAll}
                                        />
                                    </TableHead>
                                    <TableHead className="w-20 font-semibold text-xs uppercase tracking-wider text-muted-foreground">UID</TableHead>
                                    <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Title</TableHead>
                                    <TableHead className="w-32 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                                    <TableHead className="w-24 font-semibold text-xs uppercase tracking-wider text-muted-foreground text-right">Words</TableHead>
                                    <TableHead className="w-36 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Updated</TableHead>
                                    <TableHead className="w-24" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredBlogs.length === 0 ? (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell colSpan={6} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center pt-8">
                                                <FileText className="h-10 w-10 text-muted-foreground/30 mb-4" />
                                                <h3 className="font-medium text-foreground">No blogs found</h3>
                                                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                                                    {searchQuery ? "We couldn't find anything matching your search." : "Your blog pipeline is currently empty."}
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredBlogs.map((blog) => {
                                        const checked = selectedIds.has(blog.id);
                                        return (
                                            <TableRow
                                                key={blog.id}
                                                onClick={() => openEditor(blog)}
                                                className={`group cursor-pointer transition-colors ${checked ? "bg-muted/60" : "hover:bg-muted/30"}`}
                                            >
                                                <TableCell className="pl-6 align-middle py-4" onClick={e => e.stopPropagation()}>
                                                    <div className="flex items-center h-full">
                                                        <input
                                                            type="checkbox"
                                                            className="h-4 w-4 cursor-pointer accent-foreground rounded border-input"
                                                            checked={checked}
                                                            onChange={() => toggleOne(blog.id)}
                                                        />
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-4 font-mono text-[10px] text-muted-foreground tabular-nums">
                                                    {(blog as any).uid || blog.id}
                                                </TableCell>
                                                <TableCell className="py-4">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-medium text-foreground leading-snug">{blog.title}</span>
                                                        <span className="text-xs text-muted-foreground font-mono">/{blog.slug}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={`${statusClasses[blog.status]} rounded-md px-2 py-0.5 text-[11px] font-medium`}>
                                                        {blog.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
                                                    {blog.wordCount.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {blog.updatedAt}
                                                </TableCell>
                                                <TableCell className="pr-6" onClick={e => e.stopPropagation()}>
                                                    <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); openEditor(blog); }} title="Edit">
                                                            <Edit2 className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => deleteOne(e, blog.id)} title="Delete">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="p-4 border-t bg-muted/20 flex items-center justify-between">
                            <div className="text-xs text-muted-foreground">
                                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} entries
                            </div>
                            <div className="flex items-center space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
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
                                    onClick={() => setPage(prev => Math.min(prev + 1, pagination.totalPages))}
                                    disabled={page === pagination.totalPages}
                                    className="h-8 px-2"
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Editor Sheet */}
            <Sheet open={!!editingBlog} onOpenChange={open => { if (!open) setEditingBlog(null); }}>
                <SheetContent className="flex flex-col sm:max-w-md w-full p-0 border-l gap-0" showCloseButton={false}>
                    <div className="flex items-center justify-between p-6 border-b bg-background shadow-sm z-10">
                        <div>
                            <SheetTitle className="text-lg font-semibold tracking-tight">Edit Blog Details</SheetTitle>
                            <SheetDescription className="text-sm mt-1 font-mono">
                                {editingBlog?.slug ? `/${editingBlog.slug}` : ""}
                            </SheetDescription>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 bg-muted/10">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-xs font-semibold text-foreground uppercase tracking-wider">Title</Label>
                                <Input
                                    value={formData.title || ""}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="bg-background shadow-xs h-10"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-semibold text-foreground uppercase tracking-wider">Slug</Label>
                                <Input
                                    value={formData.slug || ""}
                                    onChange={e => setFormData({ ...formData, slug: e.target.value })}
                                    className="font-mono text-sm bg-background shadow-xs h-10"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-semibold text-foreground uppercase tracking-wider">Status</Label>
                                <select
                                    value={formData.status || "Draft"}
                                    onChange={e => setFormData({ ...formData, status: e.target.value as BlogStatus })}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 shadow-xs"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Generated">Generated</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Published">Published</option>
                                </select>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-background border shadow-sm">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Word Count</p>
                                    <p className="text-xl font-bold tabular-nums">{editingBlog?.wordCount.toLocaleString()}</p>
                                </div>
                                <div className="p-4 rounded-xl bg-background border shadow-sm">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Last Updated</p>
                                    <p className="text-base font-medium mt-1">{editingBlog?.updatedAt}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border-t bg-background flex items-center justify-end gap-3 shrink-0">
                        <Button variant="ghost" className="h-9 px-4" onClick={() => setEditingBlog(null)}>Cancel</Button>
                        <Button className="h-9 px-6 shadow-sm" onClick={saveEditor}>Save Details</Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
