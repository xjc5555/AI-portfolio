import { GlassEffects } from "@/components/site/GlassEffects";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { AiResumeChatDrawer } from "@/components/ai/AiResumeChatDrawer";
import { CommandMenu } from "@/components/site/CommandMenu";
import { Providers } from "@/components/site/Providers";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AppToaster } from "@/components/ui/toaster";
import { profile } from "@/data/profile";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

function getMetadataBase(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return new URL(configured.startsWith("http") ? configured : `https://${configured}`);
  }
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    return new URL(`https://${vercelHost}`);
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: `${profile.name} · AI 产品经理`,
    template: `%s · ${profile.name}`,
  },
  description: profile.summary,
  authors: [{ name: profile.name }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    title: `${profile.name} · AI 产品经理`,
    description: profile.summary,
    images: [
      {
        url: profile.comicPortrait,
        alt: `${profile.name} · AI 产品经理`,
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="bg-canvas font-sans text-ink antialiased">
        <Link
          href="/#overview"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-ink"
        >
          跳到概览
        </Link>
        <Providers>
          <GlassEffects />
          <SiteHeader />
          <main id="main">{children}</main>
          <CommandMenu />
          <AiResumeChatDrawer />
          <AppToaster />
        </Providers>
      </body>
    </html>
  );
}
