"use client";

import React, { useState, useEffect } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText, Search, ImageIcon, ChevronRight, Settings2, Plus, Trash2, Edit2, Save,
  PanelRightOpen, PanelRightClose, Copy
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// ─── Types ───────────────────────────────────────────────────────────

interface BlogEntry {
  uid: string;
  title: string;
  category: string;
  content: string;
  last_modified: string;
}

interface Preset {
  id: string;
  name: string;
  description: string;
  aspect_ratio: string;
  style: string;
  prompt_prefix: string;
  prompt_suffix: string;
}

// ─── Constants ──────────────────────────────────────────────────────

const MOCK_PRESETS: Preset[] = [
  { id: "p1", name: "Cinematic", description: "High contrast, dramatic lighting", aspect_ratio: "16:9", style: "Cinematic", prompt_prefix: "A cinematic shot of ", prompt_suffix: ", detailed, 8k, professional photography" },
  { id: "p2", name: "Minimalist", description: "Clean, simple, flat colors", aspect_ratio: "4:3", style: "Minimalist", prompt_prefix: "A minimalist illustration of ", prompt_suffix: ", clean lines, vector art" },
];

// ─── Component ───────────────────────────────────────────────────────

export default function ImagePlaygroundPage() {
  const [blogs, setBlogs] = useState<BlogEntry[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [page, setPage] = useState(1);
  const limit = 10;
  const [selectedBlog, setSelectedBlog] = useState<BlogEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [presets, setPresets] = useState<Preset[]>([]);
  const [editingPreset, setEditingPreset] = useState<Preset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState<{ text: string; isExisting: boolean; id: string } | null>(null);
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [rightSidebarTab, setRightSidebarTab] = useState("presets");

  // Update prompt when spot or preset changes
  useEffect(() => {
    if (selectedSpot && selectedPreset) {
      const prompt = `${selectedPreset.prompt_prefix}${selectedSpot.text}${selectedPreset.prompt_suffix}`;
      setGeneratedPrompt(prompt);
    }
  }, [selectedSpot, selectedPreset]);

  // Fetch blogs and presets
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [blogsRes, presetsRes] = await Promise.all([
          fetch(`/api/blog-generation/blogs?page=${page}&limit=${limit}${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ""}`),
          fetch("/api/blog-generation/playground/presets")
        ]);
        const blogsJson = await blogsRes.json();
        const presetsData = await presetsRes.json();
        
        setBlogs(Array.isArray(blogsJson.data) ? blogsJson.data : []);
        setPagination(blogsJson.pagination);
        setPresets(presetsData);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [page, searchQuery]);

  const filteredBlogs = blogs; // API now handles filtering or we just use returned data

  const selectBlog = async (blog: BlogEntry) => {
    setSelectedBlog(blog);
    setSelectedSpot(null);
  };

  // ─── Highlighting Logic ───────────────────────────────────────────

  const renderContentWithHighlights = (content: string) => {
    if (!content) return null;

    return (
      <div className="space-y-4">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ node, ...props }) => <h1 className="text-3xl font-extrabold tracking-tight mt-10 mb-4 text-foreground" {...props} />,
            h2: ({ node, ...props }) => <h2 className="text-2xl font-bold tracking-tight mt-8 mb-4 text-foreground/90 border-b border-muted pb-2" {...props} />,
            h3: ({ node, ...props }) => <h3 className="text-xl font-bold mt-6 mb-3 text-foreground/80" {...props} />,
            ul: ({ node, ...props }) => <ul className="list-disc pl-6 my-4 space-y-2 text-foreground/70" {...props} />,
            ol: ({ node, ...props }) => <ol className="list-decimal pl-6 my-4 space-y-2 text-foreground/70" {...props} />,
            blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-primary/30 pl-4 py-1 my-6 italic text-muted-foreground bg-muted/20 rounded-r-md" {...props} />,
            code: ({ node, ...props }) => <code className="bg-muted px-1.5 py-0.5 rounded text-primary font-mono text-xs" {...props} />,
            pre: ({ node, ...props }) => <pre className="bg-muted/50 p-4 rounded-xl border border-muted-foreground/10 my-6 overflow-x-auto" {...props} />,
            
            p: ({ node, children, ...props }) => {
              // Check if children contain an image
              const hasImage = React.Children.toArray(children).some(
                (child: any) => child?.type === 'img' || (typeof child === 'object' && child?.props?.src)
              );

              if (hasImage) {
                return <div className="my-6">{children}</div>;
              }

              // Normal text paragraph - treat as a spot
              const textContent = React.Children.toArray(children)
                .map(child => (typeof child === 'string' ? child : ''))
                .join('');
              
              const spotId = `p-${node?.position?.start.line}`;
              const isSelected = selectedSpot?.id === spotId;

              return (
                <div
                  className={`relative p-4 my-2 rounded-xl border-2 transition-all cursor-pointer group ${
                    isSelected 
                      ? "bg-primary/[0.03] border-primary/40 shadow-sm ring-1 ring-primary/10" 
                      : "border-transparent hover:bg-muted/50 hover:border-muted-foreground/10"
                  }`}
                  onClick={() => {
                    const previewText = textContent.substring(0, 80).trim() + (textContent.length > 80 ? "..." : "");
                    setSelectedSpot({ text: previewText, isExisting: false, id: spotId });
                    setIsRightSidebarCollapsed(false);
                  }}
                >
                  <p className="text-sm leading-relaxed text-foreground/80" {...props}>
                    {children}
                  </p>
                  <div className={`absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? "opacity-100" : ""}`}>
                    {isSelected ? (
                      <Badge className="h-5 text-[8px] uppercase tracking-tighter bg-primary px-1.5">Selected</Badge>
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Plus className="h-2.5 w-2.5 text-primary" />
                      </div>
                    )}
                  </div>
                </div>
              );
            },

            img: ({ node, src, alt, ...props }) => {
              const spotId = `img-${node?.position?.start.line}-${src}`;
              const isSelected = selectedSpot?.id === spotId;
              
              return (
                <div
                  className={`my-8 border-2 rounded-2xl overflow-hidden cursor-pointer transition-all group relative w-full ${
                    isSelected
                      ? "border-primary shadow-xl ring-4 ring-primary/5 scale-[1.01]"
                      : "border-muted-foreground/10 hover:border-primary/30 hover:shadow-lg"
                  }`}
                  onClick={() => {
                    setSelectedSpot({ text: alt || "Image description", isExisting: true, id: spotId });
                    setIsRightSidebarCollapsed(false);
                  }}
                >
                  <div className="bg-muted/30 aspect-video relative flex items-center justify-center">
                    <img 
                      src={src} 
                      alt={alt} 
                      className="max-h-[500px] w-full object-cover" 
                      {...props} 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/90 text-white flex items-center justify-center shadow-lg backdrop-blur-sm">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                      <div className="px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-widest text-white">
                        {isSelected ? "Active Image Marker" : "Image Spot"}
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                      <p className="text-xs font-medium text-white/90 drop-shadow-md truncate">
                        {alt || "No alt text provided"}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="absolute top-4 right-4">
                        <Badge className="h-6 text-[10px] font-bold uppercase tracking-widest animate-pulse shadow-lg">Active Spot</Badge>
                      </div>
                    )}
                  </div>
                </div>
              );
            }
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* ─── Left Sidebar: Blog Selection ─── */}
      <div className="w-80 border-r flex flex-col shrink-0 bg-muted/5">
        <div className="p-6 pb-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">
              Content Library
            </h2>
            <Badge variant="outline" className="h-5 text-[9px] px-1.5 font-medium bg-background/50">
              {filteredBlogs.length}
            </Badge>
          </div>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input
              placeholder="Search posts..."
              className="pl-9 h-9 bg-background/50 border-muted/40 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary/30 transition-all rounded-lg text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <ScrollArea className="flex-1 px-3 py-2">
          <div className="space-y-1">
            {isLoading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
            ) : filteredBlogs.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">No posts found</div>
            ) : (
              filteredBlogs.map((blog) => (
                <button
                  key={blog.uid}
                  onClick={() => selectBlog(blog)}
                  className={`w-full text-left px-3 py-2.5 rounded-md transition-all flex items-start gap-3 relative overflow-hidden group border ${selectedBlog?.uid === blog.uid
                      ? "bg-primary/[0.04] border-primary/20 shadow-sm shadow-primary/[0.02]"
                      : "hover:bg-muted/50 border-transparent hover:border-muted/60"
                    }`}
                >
                  {selectedBlog?.uid === blog.uid && (
                    <div className="absolute left-0 top-0 w-0.5 h-full bg-primary" />
                  )}
                  <div className={`h-8 w-8 rounded flex items-center justify-center shrink-0 border ${selectedBlog?.uid === blog.uid ? "bg-primary/10 border-primary/20" : "bg-muted border-muted-foreground/10"
                    }`}>
                    <FileText className={`h-4 w-4 ${selectedBlog?.uid === blog.uid ? "text-primary" : "text-muted-foreground"
                      }`} />
                  </div>
                  <div className="flex-1 min-w-0 pr-2">
                    <p className={`text-xs font-semibold leading-tight truncate ${selectedBlog?.uid === blog.uid ? "text-primary" : "text-foreground"
                      }`}>
                      {blog.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 overflow-hidden">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 whitespace-nowrap">
                        {blog.category}
                      </span>
                      <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/30 shrink-0" />
                      <span className="text-[9px] text-muted-foreground/60 whitespace-nowrap">
                        {new Date(blog.last_modified).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`h-3 w-3 text-muted-foreground/40 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity translate-x-1 group-hover:translate-x-0 ${selectedBlog?.uid === blog.uid ? "opacity-100 text-primary/60" : ""
                    }`} />
                </button>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t bg-muted/20 flex items-center justify-between shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
            >
              <Plus className="h-3 w-3 rotate-180" /> {/* Reusing Plus for simpler arrows if Chevron not available as prev */}
              <ChevronRight className="h-4 w-4 rotate-180" />
            </Button>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Page {page} of {pagination.totalPages}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPage(prev => Math.min(prev + 1, pagination.totalPages))}
              disabled={page === pagination.totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* ─── Main Content Area ─── */}
      <div className="flex-1 flex flex-col min-w-0 bg-background/50">
        <header className="h-16 border-b flex items-center justify-between px-8 shrink-0 bg-background/60 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="h-9 w-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shadow-sm">
              <ImageIcon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight max-w-[400px] truncate">
                {selectedBlog ? selectedBlog.title : "Image Management"}
              </h1>
              {selectedSpot && (
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="h-1 w-1 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-bold text-primary/80 uppercase tracking-widest">{selectedSpot.isExisting ? "Refining Existing Spot" : "Designing New Spot"}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {selectedSpot && (
              <Badge variant="outline" className="h-7 pl-2 pr-1 gap-1 border-primary/20 bg-primary/[0.03] text-primary rounded-lg transition-all animate-in fade-in slide-in-from-right-2">
                <span className="text-[10px] font-bold tracking-tight truncate max-w-[120px] uppercase">{selectedSpot.text}</span>
                <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md hover:bg-primary/20 hover:text-primary transition-colors" onClick={() => setSelectedSpot(null)}>
                  <Plus className="h-3 w-3 rotate-45" />
                </Button>
              </Badge>
            )}
            {selectedBlog && (
              <Badge variant="secondary" className="h-7 px-3 text-[10px] font-bold uppercase tracking-widest bg-muted/50 border border-muted-foreground/10">
                {selectedBlog.category}
              </Badge>
            )}
            {isRightSidebarCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 ml-2 hover:bg-muted"
                onClick={() => setIsRightSidebarCollapsed(false)}
                title="Expand Sidebar"
              >
                <PanelRightOpen className="h-4 w-4 text-muted-foreground" />
              </Button>
            )}
          </div>
        </header>

        {/* ─── Prompt Workbench ─── */}
        {selectedSpot && (
          <div className="bg-muted/30 border-b px-8 py-6 animate-in slide-in-from-top-4 duration-300">
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">

                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70">Prompt Workbench</h3>
                    <p className="text-[11px] text-muted-foreground font-medium">Refine your image generation prompt below</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[10px] uppercase font-bold tracking-wider gap-2 bg-background shadow-sm hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-all"
                    onClick={() => {
                      if (selectedPreset) {
                        setGeneratedPrompt(`${selectedPreset.prompt_prefix}${selectedSpot.text}${selectedPreset.prompt_suffix}`);
                      }
                    }}
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    Reset to Preset
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    className="h-8 text-[10px] uppercase font-bold tracking-wider gap-2 shadow-md shadow-primary/10"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPrompt);
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt
                  </Button>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl blur opacity-30 group-focus-within:opacity-100 transition duration-500" />
                <textarea
                  className="relative w-full min-h-[100px] p-4 rounded-xl border border-muted-foreground/20 bg-background/80 backdrop-blur-sm text-sm font-medium leading-relaxed shadow-inner focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all resize-none"
                  value={generatedPrompt}
                  onChange={(e) => setGeneratedPrompt(e.target.value)}
                  placeholder={selectedPreset ? "Drafting prompt..." : "Select a preset from the sidebar to generate a prompt..."}
                />
                {!selectedPreset && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-xl border border-dashed border-muted-foreground/20">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 animate-pulse">
                      Waiting for preset selection...
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-muted-foreground/10 flex items-center justify-center overflow-hidden">
                      <ImageIcon className="h-3 w-3 text-muted-foreground/40" />
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground font-medium italic">
                  Apply variations or styles from the right sidebar to transform this prompt.
                </p>
              </div>
            </div>
          </div>
        )}

        <ScrollArea className="flex-1">
          <div className="max-w-4xl mx-auto px-8 py-12">
            {!selectedBlog ? (
              <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 opacity-20" />
                  <div className="relative h-20 w-20 rounded-[2rem] bg-gradient-to-br from-muted/50 to-muted border border-muted-foreground/10 flex items-center justify-center shadow-2xl">
                    <ImageIcon className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold tracking-tight">Select Content to Begin</h3>
                  <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mx-auto">
                    Choose a blog post or article from the content library to start placing and managing your AI-generated images.
                  </p>
                </div>
                <div className="pt-4 grid grid-cols-2 gap-4 max-w-md mx-auto">
                  <div className="p-4 rounded-2xl border border-muted/40 bg-muted/5 space-y-2 text-left">
                    <div className="h-8 w-8 rounded-lg bg-background border border-muted/40 flex items-center justify-center">
                      <Plus className="h-4 w-4 text-muted-foreground/60" />
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Identify Spots</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">Click on highlighted text or add new image markers in your content.</p>
                  </div>
                  <div className="p-4 rounded-2xl border border-muted/40 bg-muted/5 space-y-2 text-left">
                    <div className="h-8 w-8 rounded-lg bg-background border border-muted/40 flex items-center justify-center">
                      <Settings2 className="h-4 w-4 text-muted-foreground/60" />
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Apply Presets</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">Configure styles and prompts once, then apply them across any image spot.</p>
                  </div>
                </div>
              </div>
            ) : (
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader className="px-0 pt-0 pb-8 border-b border-muted/40 mb-10">
                  <div className="space-y-4">
                    <Badge variant="outline" className="w-fit text-[9px] font-bold uppercase tracking-[0.2em] px-2 border-primary/20 text-primary/80 bg-primary/[0.02]">
                      Document Preview
                    </Badge>
                    <CardTitle className="text-4xl font-extrabold tracking-tight leading-[1.1]">
                      {selectedBlog.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium pt-2">
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500/80" />
                        Live Document
                      </div>
                      <Separator orientation="vertical" className="h-3 bg-muted-foreground/20" />
                      <div className="flex items-center gap-1.5">
                        <Edit2 className="h-3 w-3" />
                        Modified {new Date(selectedBlog.last_modified).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-0">
                  {renderContentWithHighlights(selectedBlog.content)}
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* ─── Right Sidebar: Presets & Editor ─── */}
      <div className={`border-l flex flex-col shrink-0 bg-muted/5 transition-all duration-300 ease-in-out ${isRightSidebarCollapsed ? "w-0 overflow-hidden border-l-0" : "w-96"
        }`}>
        <Tabs value={rightSidebarTab} onValueChange={setRightSidebarTab} className="w-full h-full flex flex-col">
          <div className="p-5 border-b flex items-center justify-between shrink-0 bg-background/50">
            <TabsList className="grid grid-cols-2 w-full h-8 bg-muted/30 p-1 mr-4">
              <TabsTrigger value="presets" className="text-[10px] uppercase font-bold tracking-wider py-1.5 h-6">Presets</TabsTrigger>
              <TabsTrigger value="editor" className="text-[10px] uppercase font-bold tracking-wider py-1.5 h-6" disabled={!editingPreset && presets.length === 0}>
                Editor
              </TabsTrigger>
            </TabsList>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 hover:bg-muted"
              onClick={() => setIsRightSidebarCollapsed(true)}
              title="Collapse Sidebar"
            >
              <PanelRightClose className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          <TabsContent value="presets" className="flex-1 overflow-hidden mt-0">
            <ScrollArea className="h-full">
              <div className="p-5 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-foreground/80">
                      <Settings2 className="h-3.5 w-3.5" />
                      Configuration
                    </h3>
                    <p className="text-[10px] text-muted-foreground mt-1 tracking-tight">Select or create image generation presets</p>
                  </div>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-full bg-background border-muted/50 hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-all shadow-sm" onClick={() => {
                    const newPreset: Preset = {
                      id: "",
                      name: "New Preset",
                      description: "Enter description",
                      aspect_ratio: "1:1",
                      style: "None",
                      prompt_prefix: "",
                      prompt_suffix: ""
                    };
                    setEditingPreset(newPreset);
                    setRightSidebarTab("editor");
                  }}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid gap-3.5">
                  {presets.map((preset) => (
                    <div
                      key={preset.id}
                      className={`group p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${selectedPreset?.id === preset.id
                          ? "bg-primary/[0.03] border-primary/40 shadow-sm ring-1 ring-primary/20"
                          : "bg-background border-muted/40 hover:border-primary/30 hover:shadow-sm"
                        }`}
                      onClick={() => setSelectedPreset(preset)}
                    >
                      {selectedPreset?.id === preset.id && (
                        <div className="absolute left-0 top-0 w-1 h-full bg-primary" />
                      )}
                      <div className="flex items-start justify-between mb-3">
                        <div className="space-y-1">
                          <h4 className={`font-bold text-xs uppercase tracking-tight ${selectedPreset?.id === preset.id ? "text-primary" : "text-foreground"
                            }`}>{preset.name}</h4>
                          <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                            {preset.description}
                          </p>
                        </div>
                        <Badge variant={selectedPreset?.id === preset.id ? "default" : "secondary"} className="text-[8px] h-4 px-1 font-bold uppercase tracking-tighter bg-muted/60">
                          {preset.aspect_ratio}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-muted/20">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">Style:</span>
                          <span className="text-[10px] font-semibold text-primary/80">{preset.style}</span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 hover:text-primary" onClick={(e) => {
                            e.stopPropagation();
                            setEditingPreset(preset);
                            setRightSidebarTab("editor");
                          }}>
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md text-destructive/40 hover:text-destructive hover:bg-destructive/10" onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              await fetch(`/api/blog-generation/playground/presets?id=${preset.id}`, { method: 'DELETE' });
                              setPresets(presets.filter(p => p.id !== preset.id));
                              if (selectedPreset?.id === preset.id) setSelectedPreset(null);
                            } catch (err) {
                              console.error("Failed to delete preset:", err);
                            }
                          }}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="editor" className="flex-1 overflow-hidden mt-0">
            <ScrollArea className="h-full">
              {editingPreset ? (
                <div className="p-6 space-y-8">
                  {selectedSpot && (
                    <div className="p-4 rounded-xl bg-primary/[0.03] border border-primary/10 space-y-3 relative overflow-hidden group shadow-sm">
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary/40" />
                      <div className="flex items-center justify-between">
                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">Selected Target</Label>
                        <Badge variant="outline" className="h-4 text-[8px] px-1 font-bold uppercase tracking-tighter bg-primary/5 border-primary/20 text-primary">
                          {selectedSpot.isExisting ? "Existing" : "New Spot"}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold leading-relaxed text-foreground/90 italic border-l-2 border-primary/20 pl-3 py-1">
                        "{selectedSpot.text}"
                      </p>
                    </div>
                  )}

                  <div className="space-y-6">
                    <div className="grid gap-5">
                      <div className="space-y-2.5">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">Preset Identity</Label>
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-[11px] font-medium text-muted-foreground/80 ml-0.5">Name</Label>
                            <Input
                              id="name"
                              value={editingPreset.name}
                              onChange={e => setEditingPreset({ ...editingPreset, name: e.target.value })}
                              className="bg-background border-muted/50 focus-visible:ring-primary/20 h-9 text-xs font-medium"
                              placeholder="e.g., Cinematic Studio"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="desc" className="text-[11px] font-medium text-muted-foreground/80 ml-0.5">Description</Label>
                            <Input
                              id="desc"
                              value={editingPreset.description}
                              onChange={e => setEditingPreset({ ...editingPreset, description: e.target.value })}
                              className="bg-background border-muted/50 focus-visible:ring-primary/20 h-9 text-xs"
                              placeholder="Short description of this style..."
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[11px] font-medium text-muted-foreground/80 ml-0.5">Aspect Ratio</Label>
                          <select
                            className="w-full h-9 rounded-md border border-muted/50 bg-background px-3 py-1 text-xs font-medium shadow-sm focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer"
                            value={editingPreset.aspect_ratio}
                            onChange={e => setEditingPreset({ ...editingPreset, aspect_ratio: e.target.value })}
                          >
                            <option value="1:1">1:1 Square</option>
                            <option value="16:9">16:9 Wide</option>
                            <option value="4:3">4:3 Photo</option>
                            <option value="9:16">9:16 Tall</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[11px] font-medium text-muted-foreground/80 ml-0.5">Artistic Style</Label>
                          <Input
                            value={editingPreset.style}
                            onChange={e => setEditingPreset({ ...editingPreset, style: e.target.value })}
                            className="bg-background border-muted/50 focus-visible:ring-primary/20 h-9 text-xs font-medium"
                            placeholder="e.g., Photorealistic"
                          />
                        </div>
                      </div>

                      <Separator className="bg-muted/40" />

                      <div className="space-y-4">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">Prompt Configuration</Label>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-[11px] font-medium text-muted-foreground/80 ml-0.5 flex items-center justify-between">
                              Prefix
                              <span className="text-[9px] font-normal lowercase text-muted-foreground/40 italic">Added before target text</span>
                            </Label>
                            <textarea
                              className="w-full min-h-[70px] rounded-lg border border-muted/50 bg-background px-3 py-2 text-xs font-medium shadow-sm focus-visible:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                              value={editingPreset.prompt_prefix}
                              onChange={e => setEditingPreset({ ...editingPreset, prompt_prefix: e.target.value })}
                              placeholder="e.g., A high-quality photo of..."
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="text-[11px] font-medium text-muted-foreground/80 ml-0.5 flex items-center justify-between">
                              Suffix
                              <span className="text-[9px] font-normal lowercase text-muted-foreground/40 italic">Added after target text</span>
                            </Label>
                            <textarea
                              className="w-full min-h-[70px] rounded-lg border border-muted/50 bg-background px-3 py-2 text-xs font-medium shadow-sm focus-visible:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                              value={editingPreset.prompt_suffix}
                              onChange={e => setEditingPreset({ ...editingPreset, prompt_suffix: e.target.value })}
                              placeholder="e.g., , 8k resolution, cinematic lighting, detailed textures"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                      <Button className="flex-1 gap-2 h-10 font-bold text-[11px] uppercase tracking-wider shadow-md shadow-primary/10" onClick={async () => {
                        try {
                          const method = editingPreset.id ? 'PUT' : 'POST';
                          const res = await fetch("/api/blog-generation/playground/presets", {
                            method,
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(editingPreset)
                          });
                          const data = await res.json();
                          
                          if (!res.ok) {
                            throw new Error(data.error || "Failed to save preset");
                          }

                          const savedPreset = data;

                          if (editingPreset.id) {
                            setPresets(presets.map(p => p.id === savedPreset.id ? savedPreset : p));
                            if (selectedPreset?.id === savedPreset.id) setSelectedPreset(savedPreset);
                          } else {
                            setPresets([savedPreset, ...presets]);
                            setSelectedPreset(savedPreset);
                          }
                          setEditingPreset(null);
                          setRightSidebarTab("presets");
                        } catch (err: any) {
                          console.error("Failed to save preset:", err);
                          alert(err.message || "Failed to save preset");
                        }
                      }}>
                        <Save className="h-3.5 w-3.5" />
                        Save Configuration
                      </Button>
                      <Button variant="ghost" className="h-10 text-[11px] uppercase font-bold tracking-wider hover:bg-muted/50" onClick={() => {
                        setEditingPreset(null);
                        setRightSidebarTab("presets");
                      }}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4 opacity-60">
                  <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center border border-muted/40">
                    <Edit2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Editor Inactive</p>
                  <p className="text-xs text-muted-foreground/80 max-w-[180px] leading-relaxed">Select a preset from the configuration tab to begin editing.</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
