"use client";

import { useState, useEffect } from "react";

interface OtpTimerProps {
  initialSeconds?: number;
  onResend: () => void; // Function to trigger when they click "Resend"
}

export function OtpTimer({ initialSeconds = 60, onResend }: OtpTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Stop counting if we hit 0
    if (seconds <= 0) {
      setCanResend(true);
      return;
    }

    // Set up the countdown interval
    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [seconds]);

  const handleResend = () => {
    setCanResend(false);
    setSeconds(initialSeconds);
    onResend(); // Call your actual API resend logic here
  };

  return (
    <div className="flex items-center justify-center text-sm mt-4">
      {canResend ? (
        <button
          onClick={handleResend}
          className="font-medium text-primary hover:underline focus:outline-none transition-all"
        >
          Resend OTP
        </button>
      ) : (
        <p className="text-muted-foreground">
          Resend code in <span className="font-medium text-foreground">{seconds}s</span>
        </p>
      )}
    </div>
  );
}