import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { WhyStack } from "@/components/why-stack";
import { Showcase } from "@/components/showcase";
import { BuildSection } from "@/components/build-section";
import { TechPassShowcase } from "@/components/techpass-showcase";
import { Faq } from "@/components/faq";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <Hero />
      <WhyStack />
      <Showcase />
      <BuildSection />
      <TechPassShowcase />
      <Faq />
      <SiteFooter />
    </>
  );
}
