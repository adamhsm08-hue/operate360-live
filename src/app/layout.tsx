import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Mono, Source_Sans_3 } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { BottomNav, RailNav } from "@/components/nav-links";
import { getTenant } from "@/lib/auth";
import { clerkPublishableKey, hasClerk, isSampleMode } from "@/lib/env";
import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow",
});

const source = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: "Operate360 TM Ops",
  description: "UK traffic management jobs, TMP360 plans, depot picking and gang dispatch.",
};

export const dynamic = "force-dynamic";

async function Shell({ children }: { children: React.ReactNode }) {
  let tenantName = "Operate360";
  let sample = isSampleMode();
  try {
    const tenant = await getTenant();
    tenantName = tenant.organizationName;
    sample = tenant.mode === "demo" || isSampleMode();
  } catch {
    sample = true;
  }

  return (
    <div className="ops-shell">
      <div className="ops-grid">
        <aside className="ops-rail no-print">
          <div className="ops-brand">
            <strong>Operate360</strong>
            <span>TM Ops Platform</span>
          </div>
          <p className="ops-kicker" style={{ padding: "0 0.5rem 0.75rem" }}>
            {tenantName}
          </p>
          <RailNav />
        </aside>
        <div className="ops-main">
          {sample ? (
            <div className="banner no-print">
              Sample / demo mode — Clerk or DATABASE_URL is missing, so this board uses seeded UK TM jobs.
              Connect the live secrets to persist tenant data.
            </div>
          ) : null}
          {children}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const shell = <Shell>{children}</Shell>;
  return (
    <html lang="en-GB">
      <body className={`${barlow.variable} ${source.variable} ${plex.variable}`}>
        {hasClerk() ? <ClerkProvider publishableKey={clerkPublishableKey()}>{shell}</ClerkProvider> : shell}
      </body>
    </html>
  );
}
