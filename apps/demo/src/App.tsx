import { ComponentsSection } from "@/components/landing/ComponentsSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { ShowcaseSection } from "@/components/landing/ShowcaseSection";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader />
      <HeroSection />
      <FeaturesSection />
      <ShowcaseSection />
      <ComponentsSection />
    </main>
  );
}
