import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "OMKAN v2", description: "OMKAN commerce platform" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
