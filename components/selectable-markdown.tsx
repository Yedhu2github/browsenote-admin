import type { ElementType, ReactNode } from "react";
import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCollectMode } from "@/components/collect-mode-context";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface SelectableMarkdownProps {
    content: string;
    documentUid: string;
}

/**
 * Removes metadata sections (wrapped in ---) from markdown content.
 */
export function stripMetadata(content: string = ""): string {
    if (!content) return "";
    // Matches content between triple dashes at the start of the file
    const metadataRegex = /^---\s*[\s\S]*?---\s*/;
    return content.replace(metadataRegex, "").trim();
}

type PlaygroundBlock = 
  | { type: 'collected'; sentence: string; documentUid: string; id: string }
  | { type: 'freetext'; text: string; id: string };

/**
 * Recursively extracts text from React children
 */
function getText(children: ReactNode): string {
    let text = "";
    React.Children.map(children, (child) => {
        if (typeof child === "string" || typeof child === "number") {
            text += child;
        } else if (React.isValidElement<{ children?: ReactNode }>(child) && child.props.children) {
            text += getText(child.props.children);
        }
    });
    return text;
}

export function SelectableMarkdown({ content, documentUid }: SelectableMarkdownProps) {
    const { isCollecting, addCollectedSentence, removeCollectedSentence } = useCollectMode();
    const [selectedTexts, setSelectedPositions] = useState<Set<string>>(new Set());

    // Sync with database on mount
    useEffect(() => {
        const fetchCurrentPlayground = async () => {
            try {
                const res = await fetch('/api/blog-generation/playground');
                if (res.ok) {
                    const data = await res.json();
                    const currentContent = data.content || "";
                    let blocks: PlaygroundBlock[] = [];
                    
                    try {
                        blocks = JSON.parse(currentContent);
                    } catch (e) {
                        // Fallback for legacy plain text format
                        const lines = currentContent.split('\n');
                        lines.forEach((line: string) => {
                            const match = line.match(/^- (.*) \[(.*)\]$/);
                            if (match) {
                                blocks.push({
                                    type: 'collected',
                                    sentence: match[1],
                                    documentUid: match[2],
                                    id: Math.random().toString(36).substr(2, 9)
                                });
                            }
                        });
                    }

                    const selected = new Set<string>();
                    blocks.forEach(block => {
                        if (block.type === 'collected' && block.documentUid === documentUid) {
                            selected.add(block.sentence);
                        }
                    });
                    setSelectedPositions(selected);
                }
            } catch (error) {
                console.error("Failed to sync selectable markdown state:", error);
            }
        };
        fetchCurrentPlayground();
    }, [documentUid]);

    const toggleCollect = async (text: string) => {
        if (!isCollecting || !text.trim()) return;

        const isSelected = selectedTexts.has(text);
        const nextSelected = new Set(selectedTexts);

        try {
            // Optimistic update
            if (isSelected) {
                nextSelected.delete(text);
                removeCollectedSentence(text, documentUid);
            } else {
                nextSelected.add(text);
                addCollectedSentence(text, documentUid);
            }
            setSelectedPositions(nextSelected);

            // Persist to DB
            const res = await fetch('/api/blog-generation/playground');
            if (res.ok) {
                const data = await res.json();
                const currentContent = data.content || "";
                let blocks: PlaygroundBlock[] = [];
                
                try {
                    blocks = JSON.parse(currentContent);
                } catch (e) {
                    // Fallback for legacy plain text format
                    const lines = currentContent.split('\n');
                    lines.forEach((line: string) => {
                        const match = line.match(/^- (.*) \[(.*)\]$/);
                        if (match) {
                            blocks.push({
                                type: 'collected',
                                sentence: match[1],
                                documentUid: match[2],
                                id: Math.random().toString(36).substr(2, 9)
                            });
                        }
                    });
                }

                if (isSelected) {
                    // Remove from blocks
                    blocks = blocks.filter(b => !(b.type === 'collected' && b.sentence === text && b.documentUid === documentUid));
                } else {
                    // Add to blocks
                    blocks.push({
                        type: 'collected',
                        sentence: text,
                        documentUid: documentUid,
                        id: Math.random().toString(36).substr(2, 9)
                    });
                }

                await fetch('/api/blog-generation/playground', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content: JSON.stringify(blocks) })
                });
            }
        } catch (error) {
            console.error("Failed to toggle selection:", error);
        }
    };

    const SelectableElement = ({ children, as: Component = "div", className }: { children: ReactNode, as?: ElementType, className?: string }) => {
        // Use recursive text extraction
        const text = getText(children).trim();
        const isSelected = text ? selectedTexts.has(text) : false;

        return (
            <Component
                onClick={(e: React.MouseEvent) => {
                    if (isCollecting && text) {
                        e.stopPropagation();
                        toggleCollect(text);
                    }
                }}
                className={cn(
                    "relative transition-all duration-200 rounded px-2 -mx-2 my-1 py-1 border border-transparent",
                    isCollecting && text && "cursor-pointer hover:bg-primary/5 hover:border-primary/20",
                    isCollecting && isSelected && "bg-primary/10 border-primary/30 ring-1 ring-primary/20 shadow-sm",
                    className
                )}
            >
                {children}
                {isCollecting && isSelected && (
                    <div className="absolute -right-2 -top-2 bg-primary text-primary-foreground rounded-full p-0.5 shadow-md animate-in zoom-in-50 duration-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                )}
            </Component>
        );
    };

    return (
        <div className={cn("relative transition-all duration-300")}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    p: ({ children }) => (
                        <SelectableElement as="span" className="block mb-4 last:mb-0">
                            {children}
                        </SelectableElement>
                    ),
                    li: ({ children }) => (
                        <li className="mb-1 ml-4 list-none">
                            <SelectableElement as="div" className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-muted-foreground/40 shrink-0" />
                                <span>{children}</span>
                            </SelectableElement>
                        </li>
                    ),
                    h1: ({ children }) => <SelectableElement as="h1" className="text-2xl font-bold mb-4 mt-8 first:mt-0">{children}</SelectableElement>,
                    h2: ({ children }) => <SelectableElement as="h2" className="text-xl font-semibold mb-3 mt-8">{children}</SelectableElement>,
                    h3: ({ children }) => <SelectableElement as="h3" className="text-lg font-medium mb-2 mt-6">{children}</SelectableElement>,
                }}
            >
                {stripMetadata(content)}
            </ReactMarkdown>
        </div>
    );
}
