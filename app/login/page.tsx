"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyRound, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { OtpTimer } from "@/components/otp-timer"; 

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"initial" | "otp">("initial");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true";

  // 1. Triggers the backend to look up the hardcoded email and send the code
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/send-otp", { method: "POST" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevBypass = () => {
    router.push("/");
    router.refresh();
  };

  // 2. Submits the 6-digit code to be verified
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      
      // Success! The HTTP-only cookies are now set. Route to dashboard.
      router.push("/"); 
      router.refresh(); // Force a refresh to ensure layout picks up auth state
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background px-4">
      {/* Background pattern */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      
      <Card className="w-full max-w-[400px] border-border bg-card/50 backdrop-blur-xl shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center pt-2">
            <div className="flex aspect-square h-12 w-12 items-center justify-center rounded-2xl bg-background border border-border shadow-md shrink-0">
              <Image 
                src="/logo.png" 
                alt="Browsenote Logo" 
                width={32} 
                height={32} 
                className="h-8 w-8 object-contain"
                priority
              />
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold tracking-tight uppercase tracking-[0.1em]">Browsenote Admin</CardTitle>
            <CardDescription className="text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
              {step === "initial" 
                ? "Secure dashboard access" 
                : "Enter the code sent to the admin email"}
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={step === "initial" ? handleSendOtp : handleVerifyOtp} className="space-y-4">
            
            {/* Error Message Display */}
            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md text-center">
                {error}
              </div>
            )}

            {step === "initial" ? (
              <div className="space-y-4 py-2">
                <p className="text-sm text-muted-foreground text-center">
                  Click below to dispatch a secure one-time password to the authorized administrator email.
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="space-y-2">
                  <Label htmlFor="otp">One-Time Password (OTP)</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="otp"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Only allow numbers
                      placeholder="000000"
                      className="pl-10 tracking-[0.5em] font-mono text-center"
                      required
                      maxLength={6}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                </div>

                {/* Reuse the send OTP logic for the resend button */}
                <OtpTimer initialSeconds={60} onResend={handleSendOtp} />
              </div>
            )}

            <Button type="submit" className="w-full group" disabled={isLoading || (step === "otp" && otp.length !== 6)}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : step === "initial" ? (
                "Send Admin OTP"
              ) : (
                "Verify & Login"
              )}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />}
            </Button>

            {isDevMode && (
              <div className="pt-2 border-t border-border/50">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-dashed border-primary/50 hover:border-primary hover:bg-primary/5 text-primary"
                  onClick={handleDevBypass}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Dev Mode: Skip Auth
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}