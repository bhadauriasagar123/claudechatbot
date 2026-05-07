import { TopNav } from "@/components/nav/top-nav";
import { Footer } from "@/components/nav/footer";
import { Hero } from "@/components/landing/hero";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { StackShowcase } from "@/components/landing/stack-showcase";
import { CtaSection } from "@/components/landing/cta-section";

export default function HomePage() {
  return (
    <>
      <TopNav />
      <main>
        <Hero />
        <FeatureGrid />
        <StackShowcase />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
