import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { api, useRealtimeSync } from '../lib/api';
import { CompanySettings } from '../types';

export function MainLayout() {
  const [settings, setSettings] = useState<CompanySettings | undefined>(undefined);

  // Smooth scroll progress indicator for the entire website
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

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
      {/* Golden-Amber Scroll Progress Line */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#F28C28] via-[#FFB347] to-[#F28C28] origin-left z-[60] shadow-[0_0_12px_rgba(242,140,40,0.85)] pointer-events-none"
        style={{ scaleX }}
      />

      <Navbar companyPhone={settings?.phone} />
      <main className="flex-grow">
        <Outlet context={{ settings }} />
      </main>
      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsapp} />
    </div>
  );
}
