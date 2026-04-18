"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Plus, Save, Loader2, Brain, Search, Globe, Share2, Sprout, Target } from "lucide-react";

export default function StrategyPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [strategy, setStrategy] = useState({
    product_name: "",
    product_description: "",
    vision: "",
    blog_dos: [] as string[],
    blog_donts: [] as string[],
    seed_generation_mode: "intelligent",
    sprout_strategy: "quality",
    blog_generation_mode: "intelligent",
    blog_search_focus: "agent_search",
    post_platforms: [] as string[],
    preferences: {} as any,
  });

  const [newDo, setNewDo] = useState("");
  const [newDont, setNewDont] = useState("");

  const platforms = [
    { id: "X", label: "X (Twitter)" },
    { id: "LinkedIn", label: "LinkedIn" },
    { id: "Facebook", label: "Facebook" },
    { id: "Instagram", label: "Instagram" },
    { id: "Threads", label: "Threads" },
  ];

  useEffect(() => {
    fetch("/api/strategy")
      .then((res) => res.json())
      .then((data) => {
        setStrategy({
          product_name: data.product_name || "",
          product_description: data.product_description || "",
          vision: data.vision || "",
          blog_dos: data.blog_dos || [],
          blog_donts: data.blog_donts || [],
          seed_generation_mode: data.seed_generation_mode || "intelligent",
          sprout_strategy: data.sprout_strategy || "quality",
          blog_generation_mode: data.blog_generation_mode || "intelligent",
          blog_search_focus: data.blog_search_focus || "agent_search",
          post_platforms: data.post_platforms || [],
          preferences: data.preferences || {},
        });
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(strategy),
      });
      if (res.ok) {
        // Success
      }
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setSaving(false);
    }
  };

  const addItem = (type: "dos" | "donts") => {
    if (type === "dos" && newDo.trim()) {
      setStrategy({ ...strategy, blog_dos: [...strategy.blog_dos, newDo.trim()] });
      setNewDo("");
    } else if (type === "donts" && newDont.trim()) {
      setStrategy({ ...strategy, blog_donts: [...strategy.blog_donts, newDont.trim()] });
      setNewDont("");
    }
  };

  const removeItem = (type: "dos" | "donts", index: number) => {
    if (type === "dos") {
      setStrategy({ ...strategy, blog_dos: strategy.blog_dos.filter((_, i) => i !== index) });
    } else {
      setStrategy({ ...strategy, blog_donts: strategy.blog_donts.filter((_, i) => i !== index) });
    }
  };

  const togglePlatform = (id: string) => {
    const current = strategy.post_platforms;
    const next = current.includes(id) 
      ? current.filter(p => p !== id) 
      : [...current, id];
    setStrategy({ ...strategy, post_platforms: next });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex justify-between items-center sticky top-0 z-10 bg-background/80 backdrop-blur-md py-4 border-b">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Strategy & Engine</h1>
          <p className="text-muted-foreground text-sm">Unified control for product vision and autonomous parameters.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} size="lg" className="shadow-xl">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Deploy Strategy
        </Button>
      </div>

      <div className="space-y-8">
        {/* Project Identity */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Target className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Project Identity</h2>
          </div>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product_name">Product Name</Label>
                <Input 
                  id="product_name" 
                  value={strategy.product_name} 
                  onChange={(e) => setStrategy({...strategy, product_name: e.target.value})}
                  className="font-semibold text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product_description">Description</Label>
                <textarea 
                  id="product_description"
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={strategy.product_description}
                  onChange={(e) => setStrategy({...strategy, product_description: e.target.value})}
                  placeholder="Describe your product's core intent..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vision">Vision</Label>
                <textarea 
                  id="vision"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={strategy.vision}
                  onChange={(e) => setStrategy({...strategy, vision: e.target.value})}
                  placeholder="Define your long-term vision..."
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Guidelines */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Search className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Content Guardrails</h2>
          </div>
          <Card>
            <CardContent className="pt-6 space-y-8">
              <div className="space-y-4">
                <Label className="text-primary font-bold uppercase tracking-wider text-[10px]">Do's (Emphasize)</Label>
                <div className="flex gap-2">
                  <Input value={newDo} onChange={(e) => setNewDo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addItem('dos')} placeholder="Add a guideline..." />
                  <Button variant="outline" size="icon" onClick={() => addItem('dos')}><Plus className="h-4 w-4" /></Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {strategy.blog_dos.map((item, i) => (
                    <Badge key={i} variant="secondary" className="gap-1 pr-1 py-1.5 px-3 border-primary/20 text-xs font-medium">{item}<button onClick={() => removeItem('dos', i)} className="ml-1 hover:text-destructive transition-colors"><X className="h-3.5 w-3.5" /></button></Badge>
                  ))}
                </div>
              </div>
              
              <Separator />

              <div className="space-y-4">
                <Label className="text-destructive font-bold uppercase tracking-wider text-[10px]">Don'ts (Avoid)</Label>
                <div className="flex gap-2">
                  <Input value={newDont} onChange={(e) => setNewDont(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addItem('donts')} placeholder="Add a constraint..." />
                  <Button variant="outline" size="icon" onClick={() => addItem('donts')}><Plus className="h-4 w-4" /></Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {strategy.blog_donts.map((item, i) => (
                    <Badge key={i} variant="destructive" className="gap-1 pr-1 py-1.5 px-3 border-destructive/20 bg-destructive/5 text-destructive hover:bg-destructive/10 text-xs font-medium">{item}<button onClick={() => removeItem('donts', i)} className="ml-1 hover:text-foreground transition-colors"><X className="h-3.5 w-3.5" /></button></Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Seed Engine */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Seed Engine</h2>
          </div>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <RadioGroup 
                value={strategy.seed_generation_mode} 
                onValueChange={(v) => setStrategy({...strategy, seed_generation_mode: v})}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div className="flex items-center space-x-2 border rounded-xl p-4 bg-background shadow-sm hover:border-primary/50 transition-all cursor-pointer">
                  <RadioGroupItem value="auto" id="s-auto" />
                  <Label htmlFor="s-auto" className="flex flex-col gap-1 cursor-pointer">
                    <span className="font-bold">Always Auto</span>
                    <span className="text-[10px] text-muted-foreground uppercase">Autonomous</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-xl p-4 bg-background shadow-sm hover:border-primary/50 transition-all cursor-pointer">
                  <RadioGroupItem value="manual" id="s-manual" />
                  <Label htmlFor="s-manual" className="flex flex-col gap-1 cursor-pointer">
                    <span className="font-bold">Wait for Input</span>
                    <span className="text-[10px] text-muted-foreground uppercase">Manual Control</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-xl p-4 bg-primary/10 border-primary/30 shadow-sm transition-all cursor-pointer">
                  <RadioGroupItem value="intelligent" id="s-intel" />
                  <Label htmlFor="s-intel" className="flex flex-col gap-1 cursor-pointer">
                    <span className="font-bold text-primary">Intelligent Input</span>
                    <span className="text-[10px] text-primary/70 uppercase">AI Hybrid</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </section>

        {/* Sprout Strategy */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Sprout className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Sprout Strategy</h2>
          </div>
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between border p-4 rounded-xl">
                <div className="space-y-0.5">
                  <Label className="text-base font-semibold">Division Strategy</Label>
                  <p className="text-xs text-muted-foreground italic">Enable branching of research concepts.</p>
                </div>
                <Switch checked={true} />
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">Optimization Goal</Label>
                <RadioGroup 
                  value={strategy.sprout_strategy} 
                  onValueChange={(v) => setStrategy({...strategy, sprout_strategy: v})}
                  className="flex gap-8 px-1"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="quality" id="sp-q" />
                    <Label htmlFor="sp-q" className="font-medium">Deep Quality</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="quantity" id="sp-count" />
                    <Label htmlFor="sp-count" className="font-medium">High Quantity</Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Blog Engine */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Blog Engine</h2>
          </div>
          <Card>
            <CardContent className="pt-6 space-y-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">Generation Mode</Label>
                <RadioGroup 
                  value={strategy.blog_generation_mode} 
                  onValueChange={(v) => setStrategy({...strategy, blog_generation_mode: v})}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div className="flex items-center space-x-2 border rounded-lg p-3 justify-center"><RadioGroupItem value="auto" id="b-auto" /><Label htmlFor="b-auto" className="font-medium">Autonomous</Label></div>
                  <div className="flex items-center space-x-2 border rounded-lg p-3 justify-center"><RadioGroupItem value="manual" id="b-manual" /><Label htmlFor="b-manual" className="font-medium">Manual</Label></div>
                  <div className="flex items-center space-x-2 border rounded-lg p-3 justify-center bg-primary/5 border-primary/20"><RadioGroupItem value="intelligent" id="b-intel" /><Label htmlFor="b-intel" className="font-medium text-primary">Intelligent</Label></div>
                </RadioGroup>
              </div>
              <Separator />
              <div className="space-y-4">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">Search Optimization Focus</Label>
                <RadioGroup 
                  value={strategy.blog_search_focus} 
                  onValueChange={(v) => setStrategy({...strategy, blog_search_focus: v})}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:border-primary/50 transition-all">
                    <RadioGroupItem value="agent_search" id="f-agent" />
                    <Label htmlFor="f-agent" className="flex gap-3 items-center cursor-pointer">
                      <div className="p-2 rounded-full bg-primary/10 text-primary"><Search className="h-4 w-4" /></div>
                      <div className="flex flex-col">
                        <span className="font-bold">Agent Optimization</span>
                        <span className="text-[10px] text-muted-foreground italic">Search-Engine-for-AI Readiness</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:border-primary/50 transition-all">
                    <RadioGroupItem value="seo" id="f-seo" />
                    <Label htmlFor="f-seo" className="flex gap-3 items-center cursor-pointer">
                      <div className="p-2 rounded-full bg-secondary/20 text-secondary-foreground"><Globe className="h-4 w-4" /></div>
                      <div className="flex flex-col">
                        <span className="font-bold">Traditional SEO</span>
                        <span className="text-[10px] text-muted-foreground italic">Keyword & Backlink Focus</span>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Distribution */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Share2 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">Social Distribution</h2>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {platforms.map((p) => (
                  <div key={p.id} className="flex items-center space-x-3 border rounded-xl p-4 bg-background hover:border-primary/50 transition-all cursor-pointer group">
                    <Checkbox 
                      id={p.id} 
                      checked={strategy.post_platforms.includes(p.id)} 
                      onCheckedChange={() => togglePlatform(p.id)}
                      className="data-[state=checked]:bg-primary"
                    />
                    <Label htmlFor={p.id} className="text-xs font-bold uppercase tracking-tight cursor-pointer group-hover:text-primary transition-colors">{p.label}</Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
