"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";

export default function OTPLoginPage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendOTP(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      await apiFetch("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: phone.trim() }),
      });
      setSent(true);
      setMsg("6-digit OTP code dispatched to your phone.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOTP(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      await apiFetch("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ phone: phone.trim(), code: code.trim() }),
      });
      setMsg("Phone number verified successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Phone OTP Verification</CardTitle>
          <CardDescription>Verify your mobile number using a 6-digit one-time password.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
          {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
          {!sent ? (
            <form onSubmit={sendOTP} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="otp-phone">Phone Number</Label>
                <Input
                  id="otp-phone"
                  type="tel"
                  required
                  placeholder="+8801XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full bg-emerald-600 hover:bg-emerald-700">
                {busy ? "Sending OTP..." : "Send OTP Code"}
              </Button>
            </form>
          ) : (
            <form onSubmit={verifyOTP} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="otp-code">6-Digit OTP Code</Label>
                <Input
                  id="otp-code"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full bg-emerald-600 hover:bg-emerald-700">
                {busy ? "Verifying..." : "Verify OTP"}
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={() => setSent(false)}>
                Change Phone Number
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center text-xs text-muted-foreground">
          <Link href="/login" className="font-semibold text-emerald-600 hover:underline">Back to Sign In</Link>
        </CardFooter>
      </Card>
    </main>
  );
}
