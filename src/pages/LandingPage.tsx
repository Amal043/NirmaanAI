import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { TrustBar } from '../components/TrustBar';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { PricingPlan, PricingSection } from '../components/PricingSection';
import { Footer } from '../components/Footer';
import {
  DemoAccessModal,
  LegalDocType,
  LegalModal,
  LoginModal,
} from '../components/Modals';
import { AudienceType } from '../utils/demoStorage';

export const LandingPage: React.FC = () => {
  const [audience, setAudience] = useState<AudienceType>('homeowners');
  const [loginOpen, setLoginOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  const handleOpenDemoWithPlan = (plan: PricingPlan | null) => {
    setSelectedPlan(plan);
    setDemoOpen(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0A2E1F]">
      <Navbar
        onOpenLogin={() => setLoginOpen(true)}
        onOpenDemo={() => handleOpenDemoWithPlan(null)}
        onSelectContractors={() => setAudience('contractors')}
      />

      <main>
        <HeroSection />
        <TrustBar />
        <CapabilitiesSection />
        <HowItWorksSection />
        <PricingSection
          audience={audience}
          onAudienceChange={setAudience}
          onSelectPlan={(plan) => handleOpenDemoWithPlan(plan)}
        />
      </main>

      <Footer
        onOpenPrivacy={() => setLegalDoc('privacy')}
        onOpenTerms={() => setLegalDoc('terms')}
      />

      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
      <DemoAccessModal
        isOpen={demoOpen}
        selectedPlan={selectedPlan}
        onClose={() => setDemoOpen(false)}
      />
      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
};
