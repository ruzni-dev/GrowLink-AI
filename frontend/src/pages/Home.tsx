import { AiShowcaseSection } from '../components/AiShowcaseSection';
import { AppHeader } from '../components/AppHeader';
import { CallToAction } from '../components/CallToAction';
import { CategorySection } from '../components/CategorySection';
import { FeaturedMentors } from '../components/FeaturedMentors';
import { FeaturedTalents } from '../components/FeaturedTalents';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { HowItWorks } from '../components/HowItWorks';
import { ImpactSection } from '../components/ImpactSection';
import { Opportunities } from '../components/Opportunities';
import { TalentSearch } from '../components/TalentSearch';

type HomeProps = {
  onNavigate: (path: string) => void;
  onNotify: (message: string) => void;
};

export function Home({ onNavigate, onNotify }: HomeProps) {
  return (
    <>
      <AppHeader currentPath="/" onNavigate={onNavigate} />
      <main>
        <Hero onNavigate={onNavigate} />
        <TalentSearch onNavigate={onNavigate} />
        <FeaturedTalents onNavigate={onNavigate} />
        <FeaturedMentors onNavigate={onNavigate} />
        <AiShowcaseSection onNavigate={onNavigate} />
        <CategorySection onNavigate={onNavigate} />
        <HowItWorks />
        <Opportunities onNavigate={onNavigate} />
        <ImpactSection onNavigate={onNavigate} />
        <CallToAction onNavigate={onNavigate} />
      </main>
      <Footer onNavigate={onNavigate} onNotify={onNotify} />
    </>
  );
}
