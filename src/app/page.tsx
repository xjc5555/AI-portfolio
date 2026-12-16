import { ExperienceSection } from "@/components/home/ExperienceSection";
import { ExtensionSection } from "@/components/home/ExtensionSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ProjectGrid } from "@/components/home/ProjectGrid";
import { SiteFooter } from "@/components/site/SiteFooter";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ExperienceSection />
      <ProjectGrid />
      <ExtensionSection />
      <SiteFooter />
    </>
  );
}
