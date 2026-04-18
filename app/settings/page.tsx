"use client";

import React, { useState, useEffect } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Save, Plus, X, Globe, Sparkles, Megaphone, ShieldCheck } from "lucide-react";

interface StrategyData {
  product_name: string;
  product_description: string;
  vision: string;
  blog_dos: string[];
  blog_donts: string[];
  seed_generation_mode: string;
  sprout_strategy: string;
  blog_generation_mode: string;
  blog_search_focus: string[];
  post_platforms: string[];
  search_optimization_prefs: any;
  preferences: any;
}

export default function SettingsPage() {
  const [data, setData] = useState<StrategyData>({
    product_name: "",
    product_description: "",
    vision: "",
    blog_dos: [],
    blog_donts: [],
    seed_generation_mode: "intelligent",
    sprout_strategy: "quality",
    blog_generation_mode: "intelligent",
    blog_search_focus: ["agent_search"],
    post_platforms: ["X", "LinkedIn"],
    search_optimization_prefs: {
      category_multi: true,
      status_multi: true,
      read_unread_toggle: true,
      date_range: true
    },
    preferences: {}
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newDo, setNewDo] = useState("");
  const [newDont, setNewDont] = useState("");

  useEffect(() => {
    fetch("/api/strategy")
      .then(res => res.json())
      .then(json => {
        if (json && Object.keys(json).length > 0) {
          setData({
            ...json,
            blog_dos: json.blog_dos || [],
            blog_donts: json.blog_donts || [],
            post_platforms: json.post_platforms || [],
            blog_search_focus: Array.isArray(json.blog_search_focus) ? json.blog_search_focus : ["agent_search"],
            search_optimization_prefs: json.search_optimization_prefs || {
              category_multi: true,
              status_multi: true,
              read_unread_toggle: true,
              date_range: true
            }
          });
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching strategy:", err);
        setIsLoading(false);
      });
  }, []);

  // ... (handleSave, addItem, removeItem, togglePlatform)

  const toggleSearchFocus = (focus: string) => {
    setData(prev => {
      const current = prev.blog_search_focus || [];
      if (current.includes(focus)) {
        return { ...prev, blog_search_focus: current.filter(f => f !== focus) };
      } else {
        return { ...prev, blog_search_focus: [...current, focus] };
      }
    });
  };

  const toggleSearchPref = (key: string) => {
    setData(prev => ({
      ...prev,
      search_optimization_prefs: {
        ...prev.search_optimization_prefs,
        [key]: !prev.search_optimization_prefs[key]
      }
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col h-full bg-background">
      <div className="flex flex-col px-8 py-6 border-b bg-card">
        <div className="flex justify-between items-center w-full">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Strategy & Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure product identity, content rules, and AI behaviors.
            </p>
          </div>
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Strategy
          </Button>
        </div>
      </div>

      <div className="px-8 py-8 space-y-12 flex-1 overflow-y-auto pb-24">
        {/* Product Identity */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary">
            <Globe className="h-5 w-5" />
            <h3 className="text-lg font-medium">Product Identity</h3>
          </div>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product_name">Product Name</Label>
                <Input 
                  id="product_name" 
                  value={data.product_name} 
                  onChange={e => setData(prev => ({ ...prev, product_name: e.target.value }))}
                  placeholder="e.g. Browsenote"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product_desc">Description</Label>
                <textarea
                  id="product_desc"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={data.product_description}
                  onChange={e => setData(prev => ({ ...prev, product_description: e.target.value }))}
                  placeholder="What is your product?"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="vision">Vision & Value Proposition</Label>
              <textarea
                id="vision"
                className="flex min-h-[155px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={data.vision}
                onChange={e => setData(prev => ({ ...prev, vision: e.target.value }))}
                placeholder="Where is the product heading?"
              />
            </div>
          </div>
        </section>

        {/* Content Strategy */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-lg font-medium">Content Rules (Dos & Don'ts)</h3>
          </div>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Label className="text-emerald-600 font-semibold">Editorial DOs</Label>
              <div className="flex gap-2">
                <Input 
                  value={newDo} 
                  onChange={e => setNewDo(e.target.value)}
                  placeholder="Add a rule (e.g. Use active voice)"
                  onKeyDown={e => e.key === 'Enter' && addItem('dos')}
                />
                <Button variant="outline" size="icon" onClick={() => addItem('dos')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {data.blog_dos.map((item, i) => (
                  <Badge key={i} variant="secondary" className="gap-1 py-1 px-2 bg-emerald-500/10 text-emerald-700 border-emerald-200">
                    {item}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => removeItem('dos', i)} />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-amber-600 font-semibold">Editorial DON'Ts</Label>
              <div className="flex gap-2">
                <Input 
                  value={newDont} 
                  onChange={e => setNewDont(e.target.value)}
                  placeholder="Avoid... (e.g. Using corporate jargon)"
                  onKeyDown={e => e.key === 'Enter' && addItem('donts')}
                />
                <Button variant="outline" size="icon" onClick={() => addItem('donts')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {data.blog_donts.map((item, i) => (
                  <Badge key={i} variant="secondary" className="gap-1 py-1 px-2 bg-amber-500/10 text-amber-700 border-amber-200">
                    {item}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => removeItem('donts', i)} />
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Generation Engine */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5" />
            <h3 className="text-lg font-medium">Generation Engine</h3>
          </div>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <Label>Seed Generation</Label>
              <select 
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                value={data.seed_generation_mode}
                onChange={e => setData(prev => ({ ...prev, seed_generation_mode: e.target.value }))}
              >
                <option value="intelligent">Intelligent Agent</option>
                <option value="curated">Curated Only</option>
                <option value="bulk">Bulk Expansion</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Sprout Strategy</Label>
              <select 
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                value={data.sprout_strategy}
                onChange={e => setData(prev => ({ ...prev, sprout_strategy: e.target.value }))}
              >
                <option value="quality">Quality First</option>
                <option value="velocity">High Velocity</option>
                <option value="balanced">Balanced</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Blog Gen Mode</Label>
              <select 
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                value={data.blog_generation_mode}
                onChange={e => setData(prev => ({ ...prev, blog_generation_mode: e.target.value }))}
              >
                <option value="intelligent">Autonomous Agent</option>
                <option value="template">Template Based</option>
                <option value="hybrid">Human in Loop</option>
              </select>
            </div>
          </div>

          <div className="p-4 border rounded-lg bg-card shadow-sm space-y-4">
            <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Search Optimization Focus (Multi-select)</Label>
            <div className="flex flex-wrap gap-6 pt-2">
              {[
                { id: 'agent_search', label: 'Agent-led Research' },
                { id: 'keywords', label: 'Traditional Keyword' },
                { id: 'hybrid', label: 'Balanced Research' },
                { id: 'competitor', label: 'Competitor Intel' },
                { id: 'trending', label: 'Trending News' }
              ].map((focus) => (
                <div key={focus.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`f-${focus.id}`} 
                    checked={data.blog_search_focus.includes(focus.id)}
                    onCheckedChange={() => toggleSearchFocus(focus.id)}
                  />
                  <label 
                    htmlFor={`f-${focus.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {focus.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search Optimization Preferences */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary">
            <Search className="h-5 w-5" />
            <h3 className="text-lg font-medium">Search Optimization Preferences</h3>
          </div>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: 'category_multi', label: 'Enable Multi-select Category Filters' },
              { id: 'status_multi', label: 'Enable Multi-select Status Filters' },
              { id: 'read_unread_toggle', label: 'Enable Read/Unread Quick Toggles' },
              { id: 'date_range', label: 'Enable Date Range Search' }
            ].map((pref) => (
              <div key={pref.id} className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm hover:bg-muted/30 transition-colors">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">{pref.label}</div>
                </div>
                <Checkbox 
                  checked={data.search_optimization_prefs[pref.id]}
                  onCheckedChange={() => toggleSearchPref(pref.id)}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Social Distribution */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary">
            <Megaphone className="h-5 w-5" />
            <h3 className="text-lg font-medium">Social & Distribution</h3>
          </div>
          <Separator />
          <div className="p-4 border rounded-lg bg-card shadow-sm space-y-4">
            <Label>Target Platforms for Automated Posting</Label>
            <div className="flex gap-8 pt-2">
              {['X', 'LinkedIn', 'Threads', 'Medium'].map((platform) => (
                <div key={platform} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`p-${platform}`} 
                    checked={data.post_platforms.includes(platform)}
                    onCheckedChange={() => togglePlatform(platform)}
                  />
                  <label 
                    htmlFor={`p-${platform}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {platform}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Appearance (Theme) */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <h3 className="text-lg font-medium">Appearance</h3>
          </div>
          <Separator />
          <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
            <div className="space-y-0.5">
              <div className="font-medium">Theme Mode</div>
              <div className="text-sm text-muted-foreground">
                Switch between Light and Dark mode.
              </div>
            </div>
            <ModeToggle />
          </div>
        </section>
      </div>
    </div>
  );
}
