"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Sparkles,
    Trash2,
    Plus,
    X,
    Loader2,
    Zap,
    MousePointer2,
    CheckCircle2,
    MessageSquarePlus,
    GripVertical,
    ChevronDown,
    ChevronUp,
    PenLine,
    ArrowLeft,
    Settings2
} from "lucide-react";
import { useCollectMode } from "@/components/collect-mode-context";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type PlaygroundBlock =
    | { type: 'collected'; sentence: string; documentUid: string; id: string; comment?: string }
    | { type: 'freetext'; text: string; id: string };

const serialize = (blocks: PlaygroundBlock[]): string => {
    return JSON.stringify(blocks);
};

const deserialize = (content: string): PlaygroundBlock[] => {
    if (!content) return [{ type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) }];
    try {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        return [{ type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) }];
    } catch (e) {
        const lines = content.split('\n');
        const blocks: PlaygroundBlock[] = [];
        lines.forEach((line: string) => {
            const match = line.match(/^- (.*) \[(.*)\]$/);
            if (match) {
                blocks.push({
                    type: 'collected',
                    sentence: match[1],
                    documentUid: match[2],
                    id: Math.random().toString(36).substr(2, 9)
                });
            } else if (line.trim()) {
                blocks.push({
                    type: 'freetext',
                    text: line,
                    id: Math.random().toString(36).substr(2, 9)
                });
            }
        });
        if (blocks.length > 0) return blocks;
        return [{ type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) }];
    }
};

export default function SeedPlaygroundPage() {
    const { isCollecting, setIsCollecting, collectedBuffer, clearBuffer } = useCollectMode();
    const [blocks, setBlocks] = useState<PlaygroundBlock[]>([]);
    const [status, setStatus] = useState<'active' | 'processing' | 'completed'>('active');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAutoCreating, setIsAutoCreating] = useState(false);
    const [autoGenFrequency, setAutoGenFrequency] = useState<string | null>(null);
    const [autoGenInstructions, setAutoGenInstructions] = useState<string | null>(null);
    const [autoGenInterpretation, setAutoGenInterpretation] = useState<string | null>(null);
    const [isSavingAutoGen, setIsSavingAutoGen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [showSummary, setShowSummary] = useState(false);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [focusText, setFocusText] = useState("");
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Fetch from database
    const fetchPlayground = useCallback(async () => {
        try {
            const res = await fetch('/api/blog-generation/playground');
            if (res.ok) {
                const data = await res.json();
                const content = deserialize(data.content);
                setBlocks(content);
                setStatus(data.status || 'active');
                setAutoGenFrequency(data.auto_gen_frequency);
                setAutoGenInstructions(data.auto_gen_instructions);
                setAutoGenInterpretation(data.auto_gen_interpretation);
                if (data.last_modified) setLastSaved(new Date(data.last_modified));
                
                // If the content only has one freetext block and it's large, maybe auto-enter focus mode?
                // For now, just sync focusText
                if (content.length === 1 && content[0].type === 'freetext') {
                    setFocusText(content[0].text);
                }
            }
        } catch (error) {
            console.error('Error loading playground:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPlayground();
    }, [fetchPlayground]);

    // Polling for processing status
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (status === 'processing') {
            interval = setInterval(() => {
                fetchPlayground();
            }, 3000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [status, fetchPlayground]);

    useEffect(() => {
        if (collectedBuffer.length > 0) {
            fetchPlayground();
            clearBuffer();
        }
    }, [collectedBuffer, clearBuffer, fetchPlayground]);

    const triggerSave = useCallback((currentBlocks: PlaygroundBlock[]) => {
        if (status !== 'active') return;
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

        saveTimeoutRef.current = setTimeout(async () => {
            setIsSaving(true);
            try {
                const res = await fetch('/api/blog-generation/playground', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content: serialize(currentBlocks) })
                });
                if (res.ok) {
                    setLastSaved(new Date());
                }
            } catch (error) {
                console.error('Error saving playground:', error);
            } finally {
                setIsSaving(false);
            }
        }, 1500);
    }, [status]);

    const handleGenerate = async () => {
        if (status !== 'active') return;
        setIsGenerating(true);
        try {
            const res = await fetch('/api/blog-generation/playground', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'start_processing' })
            });
            if (res.ok) {
                const data = await res.json();
                setStatus(data.status);
                if (data.content) setBlocks(deserialize(data.content));
                setIsCollecting(false);
                setIsFocusMode(false);
            }
        } catch (error) {
            console.error('Error starting generation:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAutoCreate = async () => {
        setIsAutoCreating(true);
        try {
            const res = await fetch('/api/blog-generation/playground', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'auto_create' })
            });
            if (res.ok) {
                const data = await res.json();
                setStatus(data.status);
                if (data.content) setBlocks(deserialize(data.content));
                setIsCollecting(false);
            }
        } catch (error) {
            console.error('Error auto-creating playground:', error);
        } finally {
            setIsAutoCreating(false);
        }
    };

    const handleSaveAutoGen = async () => {
        setIsSavingAutoGen(true);
        try {
            const res = await fetch('/api/blog-generation/playground', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    action: 'update_auto_gen',
                    auto_gen_frequency: autoGenFrequency,
                    auto_gen_instructions: autoGenInstructions,
                    auto_gen_interpretation: autoGenInterpretation
                })
            });
            if (res.ok) {
                setIsSettingsOpen(false);
                setLastSaved(new Date());
            }
        } catch (error) {
            console.error('Error saving auto-gen settings:', error);
        } finally {
            setIsSavingAutoGen(false);
        }
    };

    const handleReset = async () => {
        try {
            const res = await fetch('/api/blog-generation/playground', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'reset' })
            });
            if (res.ok) {
                const data = await res.json();
                setStatus(data.status);
                setBlocks(deserialize(data.content));
                setLastSaved(new Date());
                setIsFocusMode(false);
                setFocusText("");
            }
        } catch (error) {
            console.error('Error resetting playground:', error);
        }
    };

    const updateBlock = (id: string, updates: Partial<PlaygroundBlock>) => {
        if (status !== 'active') return;
        setBlocks(prev => {
            const next = prev.map(b => b.id === id ? { ...b, ...updates } as PlaygroundBlock : b);
            triggerSave(next);
            return next;
        });
    };

    const removeBlock = (id: string) => {
        if (status !== 'active') return;
        setBlocks(prev => {
            const next = prev.filter(b => b.id !== id);
            if (next.length === 0) {
                next.push({ type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) });
            }
            triggerSave(next);
            return next;
        });
    };

    const addFreetextBlock = () => {
        if (status !== 'active') return;
        const newBlock: PlaygroundBlock = { type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) };
        setBlocks(prev => {
            const next = [...prev, newBlock];
            triggerSave(next);
            return next;
        });
    };

    const clearPlayground = async () => {
        if (status !== 'active') return;
        if (!confirm("Are you sure you want to clear the playground? This cannot be undone.")) return;
        setIsLoading(true);
        try {
            const res = await fetch('/api/blog-generation/playground', { method: 'DELETE' });
            if (res.ok) {
                const data = await res.json();
                if (data?.content) {
                    setBlocks(deserialize(data.content));
                } else {
                    setBlocks([{ type: 'freetext', text: '', id: Math.random().toString(36).substr(2, 9) }]);
                }
                setLastSaved(new Date());
                setFocusText("");
            }
        } catch (error) {
            console.error('Error clearing playground:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Drag & Drop Handlers ---
    const handleDragStart = (e: React.DragEvent, id: string) => {
        if (status !== 'active') {
            e.preventDefault();
            return;
        }
        setDraggedId(id);
        e.dataTransfer.effectAllowed = "move";
        const img = new Image();
        img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
        e.dataTransfer.setDragImage(img, 0, 0);
    };

    const handleDragOver = (e: React.DragEvent, overId: string) => {
        e.preventDefault();
        if (status !== 'active' || !draggedId || draggedId === overId) return;

        const draggedIndex = blocks.findIndex(b => b.id === draggedId);
        const overIndex = blocks.findIndex(b => b.id === overId);

        if (draggedIndex === -1 || overIndex === -1) return;

        const newBlocks = [...blocks];
        const [draggedItem] = newBlocks.splice(draggedIndex, 1);
        newBlocks.splice(overIndex, 0, draggedItem);

        setBlocks(newBlocks);
        triggerSave(newBlocks);
    };

    const handleDragEnd = () => {
        setDraggedId(null);
    };

    const handleFocusTextChange = (val: string) => {
        setFocusText(val);
        const newBlocks: PlaygroundBlock[] = [{ 
            type: 'freetext', 
            text: val, 
            id: 'focus-block' 
        }];
        setBlocks(newBlocks);
        triggerSave(newBlocks);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-24 h-full bg-background animate-in fade-in duration-500">
                <div className="relative">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <div className="absolute inset-0 blur-lg bg-primary/20 animate-pulse rounded-full" />
                </div>
                <h3 className="text-lg font-medium mt-6 text-foreground">Preparing Playground</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-[250px] text-center">
                    Fetching your context and initializing the generation environment...
                </p>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col h-full bg-background pb-12">
            {/* NEW Header Section */}
            <div className="flex flex-col px-8 py-8 bg-card border-b">
                <div className="flex flex-col gap-8 w-full">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-bold tracking-tight text-foreground">Seed Playground</h1>
                                {status === 'processing' && (
                                    <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-200 gap-1.5 py-1 px-3 font-semibold animate-pulse">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Processing
                                    </Badge>
                                )}
                                {status === 'completed' && (
                                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-200 gap-1.5 py-1 px-3 font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Complete
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
                                {isFocusMode 
                                    ? "Explicit mode for direct content creation from your core thoughts." 
                                    : "Synthesize collected research and manual notes into high-quality generation seeds."
                                }
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            {status === 'active' && !isFocusMode && (
                                <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" size="icon" className="h-10 w-10 shadow-sm">
                                            <Settings2 className="w-4 h-4 text-muted-foreground" />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[600px]">
                                        <DialogHeader>
                                            <DialogTitle>Autonomous Generation Settings</DialogTitle>
                                            <DialogDescription>
                                                Configure how the AI should interpret and process your playground data.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-6 py-4">
                                            <div className="grid gap-2">
                                                <Label>Frequency</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {['Daily', 'Weekly', 'Custom'].map((freq) => (
                                                        <Button
                                                            key={freq}
                                                            variant={autoGenFrequency === freq ? "default" : "outline"}
                                                            size="sm"
                                                            onClick={() => setAutoGenFrequency(freq)}
                                                        >
                                                            {freq}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="grid gap-3">
                                                <Label>System Instructions</Label>
                                                <textarea
                                                    className="min-h-[100px] w-full rounded-lg border bg-muted/30 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                                    value={autoGenInstructions || ""}
                                                    onChange={(e) => setAutoGenInstructions(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>Close</Button>
                                            <Button onClick={handleSaveAutoGen} disabled={isSavingAutoGen}>Save Config</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            )}
                            {status === 'active' && (
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="h-10 w-10 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition-colors" 
                                    onClick={clearPlayground}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Action Toolbar */}
                    <div className="flex items-center justify-between bg-muted/20 p-2 rounded-2xl border shadow-inner">
                        <div className="flex items-center gap-1.5 bg-background rounded-xl p-1 border shadow-sm">
                            <Button
                                variant={isCollecting && !isFocusMode ? "destructive" : (!isFocusMode && !isCollecting ? "secondary" : "ghost")}
                                size="sm"
                                onClick={() => {
                                    setIsFocusMode(false);
                                    setIsCollecting(!isCollecting);
                                }}
                                className="h-9 px-5 gap-2 font-semibold rounded-lg transition-all"
                            >
                                {isCollecting && !isFocusMode ? (
                                    <span className="flex h-2 w-2 rounded-full bg-white animate-pulse" />
                                ) : (
                                    <MousePointer2 className="w-3.5 h-3.5" />
                                )}
                                {isCollecting && !isFocusMode ? "Stop Collecting" : "Collect Context"}
                            </Button>
                            <Button
                                variant={isFocusMode ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => {
                                    setIsCollecting(false);
                                    if (!isFocusMode) {
                                        const txt = blocks.filter(b => b.type === 'freetext').map(b => b.text).join('\n\n');
                                        setFocusText(txt);
                                        setIsFocusMode(true);
                                    } else {
                                        setIsFocusMode(false);
                                    }
                                }}
                                className="h-9 px-5 gap-2 font-semibold rounded-lg transition-all"
                            >
                                <PenLine className="w-3.5 h-3.5" />
                                Focus Mode
                            </Button>
                        </div>

                        <div className="flex items-center gap-4 px-2">
                            {isSaving ? (
                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary animate-pulse">Syncing...</span>
                            ) : lastSaved ? (
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                    Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            ) : null}
                            
                            {status === 'active' ? (
                                <Button 
                                    onClick={handleGenerate}
                                    disabled={isGenerating || (isFocusMode ? !focusText.trim() : blocks.length === 0)}
                                    className="h-10 px-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-primary/20 transition-all font-bold rounded-xl"
                                >
                                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
                                    Generate Seeds
                                </Button>
                            ) : (
                                <Button 
                                    variant="outline"
                                    onClick={handleReset}
                                    className="h-10 px-6 gap-2 border-primary/20 text-primary hover:bg-primary/5 font-bold rounded-xl"
                                >
                                    <Plus className="w-4 h-4" />
                                    New Session
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 overflow-y-auto p-8 bg-muted/5 scroll-smooth min-h-[500px]">
                {status === 'completed' && (
                    <div className="max-w-md mx-auto py-20 text-center animate-in fade-in zoom-in duration-700">
                        <div className="bg-emerald-500/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3">
                            <Sparkles className="w-10 h-10 text-emerald-600" />
                        </div>
                        <h2 className="text-2xl font-bold mb-3">Intelligence Processed</h2>
                        <p className="text-sm text-muted-foreground mb-10 leading-relaxed px-6">
                            Your thoughts and context have been synthesized into production-ready seeds.
                        </p>
                        <div className="space-y-3">
                            <Button variant="default" onClick={handleReset} className="w-full h-12 text-lg font-bold rounded-xl">
                                Start Fresh Playground
                            </Button>
                            <Button 
                                variant="outline" 
                                onClick={() => window.location.href='/content-curation'} 
                                className="w-full h-12 text-lg font-bold rounded-xl border-border/50"
                            >
                                Browse Generated Seeds
                            </Button>
                        </div>
                    </div>
                )}

                {(status !== 'completed' || showSummary) && (
                    <div className={cn(
                        "max-w-4xl mx-auto space-y-6 pb-24",
                        status === 'processing' && "opacity-60 pointer-events-none grayscale-[0.2]",
                        status === 'completed' && "opacity-40 grayscale pointer-events-none mt-16 pt-16 border-t border-dashed"
                    )}>
                        {isFocusMode ? (
                            <div className="bg-card border rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500 ring-1 ring-primary/5">
                                <div className="flex items-center justify-between px-8 py-4 border-b bg-muted/10">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                                            <PenLine className="w-4 h-4" />
                                        </div>
                                        <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Explicit Input Mode</span>
                                    </div>
                                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 py-1 px-3">Sync Active</Badge>
                                </div>
                                <textarea
                                    className="flex-1 w-full p-12 text-2xl leading-loose bg-transparent resize-none focus:outline-none placeholder:text-muted-foreground/10 font-medium min-h-[600px] selection:bg-primary/20"
                                    placeholder="Unleash your thoughts here... The AI will use this text directly for blog and post generation."
                                    value={focusText}
                                    autoFocus
                                    onChange={(e) => handleFocusTextChange(e.target.value)}
                                />
                                <div className="px-10 py-6 bg-muted/5 border-t flex justify-between items-center text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                    <div className="flex gap-10">
                                        <span>{focusText.length} Characters</span>
                                        <span>{focusText.split(/\s+/).filter(Boolean).length} Words</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-primary">
                                        <Zap className="w-3.5 h-3.5 fill-current" />
                                        <span>Optimized for Immediate Generation</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <>
                                {blocks.map((block, index) => (
                                    <div
                                        key={block.id}
                                        draggable={status === 'active'}
                                        onDragStart={(e) => handleDragStart(e, block.id)}
                                        onDragOver={(e) => handleDragOver(e, block.id)}
                                        onDragEnd={handleDragEnd}
                                        className={cn(
                                            "group relative transition-all duration-300",
                                            draggedId === block.id && "opacity-40"
                                        )}
                                    >
                                        {/* Drag Handle */}
                                        {status === 'active' && (
                                            <div className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-2 text-muted-foreground/40 hover:text-primary">
                                                <GripVertical className="w-5 h-5" />
                                            </div>
                                        )}

                                        {block.type === 'collected' ? (
                                            <div
                                                className={cn(
                                                    "flex flex-col bg-card border rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden",
                                                    status === 'active' && "group-hover:border-primary/30",
                                                    activeCommentId === block.id && "ring-2 ring-primary/10 border-primary/40 shadow-lg"
                                                )}
                                                onClick={() => status === 'active' && setActiveCommentId(block.id)}
                                            >
                                                <div className="flex items-start gap-4 p-5">
                                                    <div className="mt-1 bg-primary/5 p-2 rounded-xl shrink-0 border border-primary/10 group-hover:bg-primary/10 transition-colors">
                                                        <MousePointer2 className="w-4 h-4 text-primary" />
                                                    </div>
                                                    <div className="flex-1 space-y-3">
                                                        <p className="text-[15px] leading-relaxed text-foreground/90 font-medium select-text">
                                                            {block.sentence}
                                                        </p>
                                                        <div className="flex items-center gap-3">
                                                            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest py-0 bg-muted/40 text-muted-foreground border-transparent h-5 px-2">
                                                                REF: {block.documentUid}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    {status === 'active' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-muted-foreground/30 hover:text-destructive hover:bg-destructive/5 -mr-1"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                removeBlock(block.id);
                                                            }}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>

                                                {/* Comment/Note Input */}
                                                {(activeCommentId === block.id || block.comment) && (
                                                    <div className={cn(
                                                        "px-5 pb-5 overflow-hidden transition-all duration-500",
                                                        activeCommentId === block.id ? "max-h-40 opacity-100 mt-1" : "max-h-32 opacity-80"
                                                    )}>
                                                        <div className="relative group/comment">
                                                            <div className="absolute left-3.5 top-3.5 text-primary/30 group-focus-within/comment:text-primary transition-colors">
                                                                <MessageSquarePlus className="w-4 h-4" />
                                                            </div>
                                                            <textarea
                                                                placeholder="Add instruction or context for this item..."
                                                                className="w-full pl-11 pr-4 py-3 text-sm bg-muted/20 rounded-xl border border-transparent focus:border-primary/20 focus:bg-background transition-all outline-none min-h-[70px] resize-none font-medium italic text-muted-foreground focus:text-foreground shadow-inner"
                                                                value={block.comment || ""}
                                                                onChange={(e) => updateBlock(block.id, { comment: e.target.value })}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col bg-background border border-border/40 rounded-2xl shadow-sm hover:shadow-md transition-all group-hover:border-border group-hover:bg-muted/5">
                                                <div className="flex items-start gap-4 p-5">
                                                    <div className="mt-1 bg-muted p-2 rounded-xl shrink-0 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                                        <PenLine className="w-4 h-4 text-muted-foreground/60" />
                                                    </div>
                                                    <textarea
                                                        placeholder="Share your specific thoughts, topics, or notes here..."
                                                        className="flex-1 w-full bg-transparent border-none focus:outline-none resize-none text-[15px] leading-relaxed min-h-[80px] font-medium placeholder:text-muted-foreground/30 py-1"
                                                        value={block.text}
                                                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                                                        onInput={(e) => {
                                                            const target = e.target as HTMLTextAreaElement;
                                                            target.style.height = 'auto';
                                                            target.style.height = `${target.scrollHeight}px`;
                                                        }}
                                                        disabled={status !== 'active'}
                                                    />
                                                    {status === 'active' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-muted-foreground/30 hover:text-destructive hover:bg-destructive/5 -mr-1"
                                                            onClick={() => removeBlock(block.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {status === 'active' && (
                                    <div className="pt-4 animate-in fade-in duration-700">
                                        <Button
                                            variant="outline"
                                            onClick={addFreetextBlock}
                                            className="w-full h-16 border-dashed border-2 border-muted/60 hover:border-primary/40 hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary gap-3 rounded-2xl group overflow-hidden relative shadow-sm"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:animate-shimmer" />
                                            <Plus className="w-5 h-5 transition-transform group-hover:scale-125" />
                                            <span className="font-bold uppercase tracking-widest text-[11px]">Append Explicit Thought</span>
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
