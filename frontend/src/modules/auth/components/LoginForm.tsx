"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import type { UserRole } from "@/lib/auth";

interface DemoCredential {
  email: string;
  password: string;
}

interface LoginFormProps {
  title: string;
  description: string;
  accentColor: string;
  accentHover: string;
  redirectPath: string;
  requiredRoles: UserRole[];
  demo?: DemoCredential;
  showRegisterLink?: boolean;
  showOtpLink?: boolean;
  otherPanelLinks?: { label: string; href: string }[];
}

export function LoginForm({
  title,
  description,
  accentColor,
  accentHover,
  redirectPath,
  requiredRoles,
  demo,
  showRegisterLink = false,
  showOtpLink = false,
  otherPanelLinks = [],
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{ user?: { roles?: string[] }; roles?: string[] }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        },
      );
      const roles = res.data?.user?.roles ?? res.data?.roles ?? [];
      const hasRole = roles.some((r) => requiredRoles.includes(r as UserRole));
      if (!hasRole) {
        setError(`This account does not have ${requiredRoles[0]} access.`);
        return;
      }
      router.push(redirectPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  function fillDemo() {
    if (!demo) return;
    setEmail(demo.email);
    setPassword(demo.password);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <CardHeader className="space-y-1">
          <Link href="/" className={`text-sm font-bold tracking-tight ${accentColor}`}>
            ← OMKAN
          </Link>
          <CardTitle className="pt-2 text-2xl font-bold">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {demo && (
              <button
                type="button"
                onClick={fillDemo}
                className="w-full rounded-md border border-dashed border-muted-foreground/30 bg-muted/40 px-3 py-2.5 text-left text-xs transition-colors hover:bg-muted/70"
              >
                <span className="font-medium text-muted-foreground">Demo credentials</span>
                <span className="mt-0.5 block text-muted-foreground/70">
                  {demo.email} &middot; Click to auto-fill
                </span>
              </button>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  href="/forgot-password"
                  className={`text-xs font-medium ${accentColor} hover:underline`}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              disabled={busy}
              className={`w-full ${accentHover}`}
            >
              {busy ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {showOtpLink && (
            <div className="mt-4">
              <Button variant="outline" className="w-full gap-1.5" asChild>
                <Link href="/otp-login">Verify with Phone OTP</Link>
              </Button>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3 text-center text-xs text-muted-foreground">
          {showRegisterLink && (
            <p>
              New here?{" "}
              <Link
                href="/register"
                className={`font-semibold ${accentColor} hover:underline`}
              >
                Create an account
              </Link>
            </p>
          )}

          {otherPanelLinks.length > 0 && (
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              {otherPanelLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-medium hover:underline"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </CardFooter>
      </Card>
    </main>
  );
}
