import { Motion } from "@/components/landing/Motion";
import { Particles } from "@/components/landing/Particles";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Security } from "@/components/landing/Security";
import { CallToAction } from "@/components/landing/CallToAction";
import { Footer } from "@/components/landing/Footer";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PreviewSection } from "@/components/landing/PreviewSection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SpendWise — Personal Finance & Expense Tracking",
  description:
    "Record income and expenses, set monthly category budgets, and understand your spending with clear reports.",
  openGraph: {
    title: "SpendWise — Personal Finance & Expense Tracking",
    description:
      "Track spending, set budgets, and see where your money goes with SpendWise.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function HomePage() {
  return (
    <div className="landing min-h-screen bg-background text-foreground">
      <Particles />
      <Motion />
      <Header />
      <main className="relative z-10 overflow-x-clip">
        <Hero />
        <PreviewSection />
        <Features />
        <HowItWorks />
        <Security />
        <CallToAction />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
