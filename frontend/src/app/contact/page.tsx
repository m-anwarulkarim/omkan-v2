"use client";

import { useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-8">
        <Card>
          <CardHeader><CardTitle>Contact OMKAN Support</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-3">
              <Input placeholder="Your name" required />
              <Input type="email" placeholder="Your email" required />
              <Textarea placeholder="How can we help?" required />
              <Button type="submit">Send Message</Button>
              {sent && <p className="text-xs text-emerald-600">Message received. Our team will reply shortly.</p>}
            </form>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
