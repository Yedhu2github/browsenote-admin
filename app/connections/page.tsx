"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  Linkedin, 
  Facebook, 
  Instagram, 
  Loader2, 
  Link as LinkIcon, 
  Unlink, 
  CheckCircle2, 
  Share2,
  ExternalLink
} from "lucide-react";

interface Connection {
  id: number;
  platform_id: string;
  platform_name: string;
  status: 'connected' | 'disconnected' | 'expired';
  profile_name?: string;
  profile_image?: string;
  updated_at: string;
}

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchConnections = async () => {
    try {
      const res = await fetch("/api/connections");
      const data = await res.json();
      setConnections(data);
    } catch (err) {
      console.error("Failed to load connections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const handleConnect = (platformId: string) => {
    setProcessing(platformId);
    // Redirect to the initiator route
    window.location.href = `/api/auth/connect/${platformId}`;
  };

  const handleDisconnect = async (platformId: string) => {
    if (!confirm(`Are you sure you want to disconnect ${platformId}?`)) return;
    
    setProcessing(platformId);
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform_id: platformId, action: 'disconnect' }),
      });
      if (res.ok) {
        fetchConnections();
      }
    } catch (err) {
      console.error("Disconnect failed:", err);
    } finally {
      setProcessing(null);
    }
  };

  const getIcon = (id: string) => {
    switch (id) {
      case 'x': return <X className="h-5 w-5" />;
      case 'linkedin': return <Linkedin className="h-5 w-5 text-blue-600" />;
      case 'facebook': return <Facebook className="h-5 w-5 text-blue-700" />;
      case 'instagram': return <Instagram className="h-5 w-5 text-pink-600" />;
      default: return <Share2 className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Connections</h1>
        <p className="text-muted-foreground text-sm">Link your social media accounts for automated content distribution.</p>
      </div>

      <div className="space-y-3">
        {connections.map((conn) => (
          <Card key={conn.platform_id} className="overflow-hidden border-border/50 hover:border-primary/30 transition-colors">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                {/* Platform Identity */}
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-lg ${conn.status === 'connected' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {getIcon(conn.platform_id)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-base leading-none">{conn.platform_name}</span>
                    <div className="mt-1.5">
                      {conn.status === 'connected' ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          <span className="text-xs text-muted-foreground font-medium truncate max-w-[150px]">
                            {conn.profile_name || 'Authorized'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Not linked</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  {conn.status === 'connected' ? (
                    <>
                      <Badge variant="outline" className="hidden sm:flex bg-emerald-500/5 text-emerald-600 border-emerald-500/20 px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold">
                        Live
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                        onClick={() => handleDisconnect(conn.platform_id)}
                        disabled={processing === conn.platform_id}
                      >
                        {processing === conn.platform_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlink className="h-4 w-4" />}
                        <span className="hidden sm:inline ml-2">Disconnect</span>
                      </Button>
                    </>
                  ) : (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-primary/20 hover:border-primary/50 hover:bg-primary/5 text-primary font-semibold"
                      onClick={() => handleConnect(conn.platform_id)}
                      disabled={processing === conn.platform_id}
                    >
                      {processing === conn.platform_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <LinkIcon className="h-4 w-4" />}
                      <span className="hidden sm:inline ml-2">Connect</span>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="pt-4 text-center">
        <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-medium">
          Secure OAuth 2.0 Authorization Protocol
        </p>
      </div>
    </div>
  );
}
