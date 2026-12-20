import { PageSEO } from '../components/seo/PageSEO';
import { ApproachSection } from '../components/sections/ApproachSection';
import { HeroSection } from '../components/sections/HeroSection';
import { IndustriesSection } from '../components/sections/IndustriesSection';
import { InsightsSection } from '../components/sections/InsightsSection';
import { MarqueeSection } from '../components/sections/MarqueeSection';
import { OrangeBrandSection } from '../components/sections/OrangeBrandSection';
import { SelectedWorkSection } from '../components/sections/SelectedWorkSection';
import { ServicesSection } from '../components/sections/ServicesSection';
import { StudioIntroSection } from '../components/sections/StudioIntroSection';
import { TechnologySection } from '../components/sections/TechnologySection';

/**
 * ErerTech Homepage — 9-Act Immersive Scroll Storytelling Narrative:
 * 01 Introduction (HeroSection)
 * 02 Who we are (StudioIntroSection)
 * 03 What we do (ServicesSection)
 * 04 Selected work (SelectedWorkSection)
 * 05 Built in Addis Ababa (OrangeBrandSection)
 * 06 Our approach (ApproachSection)
 * 07 Engineering & Sectors (TechnologySection + IndustriesSection)
 * 08 Insights (InsightsSection)
 * 09 Contact (ImmersiveFooter closing manifesto rendered in MainLayout)
 */
export function HomePage() {
  return (
    <>
      <PageSEO
        title="ErerTech — Software Engineering & Digital Solutions in Ethiopia"
        description="ErerTech is a software engineering studio in Addis Ababa, Ethiopia, specializing in custom software, websites, mobile apps, enterprise systems and cybersecurity."
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          name: 'ErerTech',
          url: 'https://erertech.dev',
          description:
            'Software engineering and digital technology studio in Addis Ababa, Ethiopia.',
          areaServed: ['Ethiopia', 'East Africa', 'Worldwide'],
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Addis Ababa',
            addressCountry: 'ET',
          },
        }}
      />
      <HeroSection />
      <MarqueeSection />
      <StudioIntroSection />
      <ServicesSection />
      <SelectedWorkSection />
      <OrangeBrandSection />
      <ApproachSection />
      <TechnologySection />
      <IndustriesSection />
      <InsightsSection />
    </>
  );
}
