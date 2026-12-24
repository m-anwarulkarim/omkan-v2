import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerPackagesPage() {
  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Customer Packages</h1>
          <p className="text-sm text-muted-foreground">Choose a package to unlock classified listings and member perks.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Available Packages</CardTitle>
            <CardDescription>Packages configured by platform admins will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">No customer packages published yet.</CardContent>
        </Card>
      </main>
      <StoreFooter />
    </div>
  );
}
