import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { SmoothScroll } from '../components/motion/SmoothScroll';
import { ScrollProgress } from '../components/motion/ScrollProgress';
import { PageLoader } from '../components/motion/PageLoader';
import { api, useRealtimeSync } from '../lib/api';
import { CompanySettings } from '../types';

export function MainLayout() {
  const [settings, setSettings] = useState<CompanySettings | undefined>(undefined);

  const fetchSettings = useCallback(() => {
    api.getCompanySettings()
      .then((res) => {
        if (res.success && res.settings) {
          setSettings(res.settings);
        }
      })
      .catch((err) => {
        console.warn('Could not load company settings, using defaults.', err);
      });
  }, []);

  // Automatically refresh company settings when updated in Admin Panel
  useRealtimeSync(fetchSettings, 30000);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#222222]">
      {/* Premium Smooth Momentum Scrolling */}
      <SmoothScroll />
      {/* Top Scroll Depth Indicator */}
      <ScrollProgress />
      {/* Architectural Initial Page Loading Intro */}
      <PageLoader />

      <Navbar companyPhone={settings?.phone} />
      <main className="flex-grow">
        <Outlet context={{ settings }} />
      </main>
      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsapp} />
    </div>
  );
}
