import { useState, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Building2,
  HardHat,
  Sparkles,
  Award,
  Layers,
  Clock,
  Compass,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { api, useRealtimeSync } from '../lib/api';
import { CompanySettings } from '../types';
import { ScrollDownIndicator } from '../components/ScrollDownIndicator';

export function About() {
  const context = useOutletContext<{ settings?: CompanySettings }>() || {};
  const [settings, setSettings] = useState<CompanySettings | null>(context.settings || null);
  const [activePrinciple, setActivePrinciple] = useState<number>(0);

  const fetchSettings = useCallback(() => {
    api.getCompanySettings().then((res) => {
      if (res.success && res.settings) {
        setSettings(res.settings);
      }
    }).catch((err) => {
      console.warn('Failed to refresh about settings:', err);
    });
  }, []);

  // Real-time synchronization: focus, cross-tab events, and periodic polling
  useRealtimeSync(fetchSettings, 20000);

  // Dynamic Content with graceful fallbacks
  const heroTitle = settings?.aboutHeroTitle || 'MORE THAN BUILDINGS. WE BUILD TRUST.';
  const heroSubtitle = settings?.aboutHeroSubtitle || 'At RG BUILDERS ENGINEERS AND CONTRACTORS, every project begins with a vision. Our approach combines thoughtful planning, quality-focused execution, and careful attention to detail to create spaces designed around the people who use them.';
  const badge = settings?.aboutBadge || 'Our Identity & Purpose';
  const aboutImage = settings?.aboutImage || '/images/residence.jpg';
  const philosophyQuote = settings?.aboutPhilosophyQuote || 'A building is not merely reinforced steel and poured concrete; it is a permanent backdrop to human lives, dreams, and enterprise. We construct with that gravity in mind.';
  const storyHeading = settings?.aboutStoryHeading || 'ARCHITECTURAL PRECISION · CIVIL INTEGRITY';
  const storyP1 = settings?.aboutStoryP1 || 'RG BUILDERS ENGINEERS AND CONTRACTORS was established with a singular directive: to bridge the gap between ambitious architectural imagination and uncompromised on-ground civil execution. Far too often in the building industry, design vision is diluted during construction. We eliminate that divide by housing architectural concepts, structural calculations, and site management under unified leadership.';
  const storyP2 = settings?.aboutStoryP2 || 'Whether creating a cantilevered luxury residence, executing a high-traffic commercial workspace, or revitalizing a heritage duplex, we approach every blueprint with reverence for precision, safety, and durability.';

  const mission = settings?.aboutMission || 'To engineer and construct residential, commercial, and architectural landmarks of exceptional durability and beauty, providing clients with complete transparency, uncompromising safety, and single-point turnkey accountability.';
  const vision = settings?.aboutVision || 'To be recognized as a premier construction and architectural engineering firm admired for design integrity, sustainable building practices, and lasting client relationships founded on unwavering trust.';

  const principles = [
    {
      num: '01',
      title: settings?.aboutPrinciple1Title || 'QUALITY FIRST',
      desc: settings?.aboutPrinciple1Desc || 'Rigorous material testing, branded structural rebar, controlled water-cement ratios, and laser-accurate leveling tolerances.',
      icon: ShieldCheck,
      highlight: 'Grade-Certified Materials'
    },
    {
      num: '02',
      title: settings?.aboutPrinciple2Title || 'BUILT ON TRUST',
      desc: settings?.aboutPrinciple2Desc || 'Unambiguous contracts, itemized bills of quantities (BOQ), milestone-based disbursements, and transparent progress reports with zero hidden surprises.',
      icon: HeartHandshake,
      highlight: 'Transparent Milestones'
    },
    {
      num: '03',
      title: settings?.aboutPrinciple3Title || 'DESIGNED TO LAST',
      desc: settings?.aboutPrinciple3Desc || 'Seismic-compliant engineering, advanced moisture and waterproofing barriers, thermal efficiency, and timeless structural proportions.',
      icon: Building2,
      highlight: 'Seismic Safety Standards'
    }
  ];

  const stats = [
    { value: settings?.aboutStatExperience || '15+', label: 'Years Engineering Legacy', icon: Clock },
    { value: settings?.aboutStatProjects || '120+', label: 'Landmarks Delivered', icon: Layers },
    { value: settings?.aboutStatClients || '100%', label: 'Transparency & Trust', icon: HeartHandshake },
    { value: settings?.aboutStatQuality || '100%', label: 'Material Slump & Lab Tested', icon: Award }
  ];

  return (
    <div className="pt-24 pb-20 bg-[#F7F6F2] overflow-hidden">
      <SEO
        title="About Us — RG BUILDERS ENGINEERS AND CONTRACTORS | Building Dreams. Creating Landmarks"
        description="Discover the architectural philosophy, civil engineering standards, and commitment to transparency that drives RG BUILDERS ENGINEERS AND CONTRACTORS."
      />

      {/* 1. Header Banner with Dynamic Stagger Animation & Luxury Scroll Down Indicator */}
      <section className="bg-[#171717] text-white pt-20 pb-16 relative overflow-hidden min-h-[62vh] flex flex-col justify-between">
        {/* Ambient Glow & Grid Accents */}
        <div className="absolute inset-0 bg-grid-dark opacity-35 pointer-events-none" />
        <div className="absolute top-1/2 right-10 -translate-y-1/2 w-[420px] h-[420px] bg-[#F28C28]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-mono text-[#F28C28] uppercase tracking-wider mb-5 border border-white/15 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{badge}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight leading-[1.08] mb-5">
              {heroTitle.includes('.') ? (
                <>
                  {heroTitle.split('.')[0]}.{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#F28C28]">
                    {heroTitle.split('.').slice(1).join('.').trim()}
                  </span>
                </>
              ) : (
                heroTitle
              )}
            </h1>

            <p className="text-lg sm:text-xl text-zinc-300 font-light leading-relaxed max-w-2xl">
              {heroSubtitle}
            </p>
          </motion.div>
        </div>

        {/* State-of-the-Art Luxury Scroll Down Indicator */}
        <div className="relative z-20 flex justify-center pt-8 pb-2">
          <ScrollDownIndicator
            targetId="about-milestones"
            label="SCROLL TO EXPLORE"
          />
        </div>
      </section>

      {/* 2. Interactive Milestone Stats Ribbon */}
      <section id="about-milestones" className="bg-[#111111] border-b border-zinc-800 py-12 text-white relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, idx) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ delay: idx * 0.1, duration: 0.55 }}
                  whileHover={{ y: -4, borderColor: 'rgba(242, 140, 40, 0.5)' }}
                  className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 transition-all flex items-center gap-4 group cursor-default shadow-lg"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#171717] border border-zinc-700 flex items-center justify-center text-[#F28C28] group-hover:scale-110 group-hover:bg-[#F28C28] group-hover:text-black transition-all shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-heading font-black text-white group-hover:text-[#F28C28] transition-colors">
                      {s.value}
                    </div>
                    <div className="text-xs text-zinc-400 font-medium mt-0.5">
                      {s.label}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Core Brand Narrative & Architectural Visuals */}
      <section id="about-story" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Visual (5 cols) */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-[#E5E3DD] bg-zinc-900 group relative">
                <img
                  src={aboutImage}
                  alt="Architectural Standards"
                  className="w-full h-[450px] object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[11px] font-mono uppercase text-[#F28C28] tracking-widest block mb-1">
                    Turnkey Engineering
                  </span>
                  <p className="text-xs text-zinc-300 font-light leading-relaxed">
                    Every blueprint is supervised with strict slab reinforcement benchmarks and accredited laboratory testing.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E5E3DD] shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="w-1.5 h-full bg-[#F28C28] absolute left-0 top-0 group-hover:w-2 transition-all" />
                <div className="text-xs font-mono uppercase tracking-wider text-[#F28C28] font-semibold mb-2 pl-2">
                  Brand Philosophy
                </div>
                <blockquote className="text-sm text-zinc-700 italic leading-relaxed pl-2">
                  &ldquo;{philosophyQuote}&rdquo;
                </blockquote>
              </div>
            </motion.div>

            {/* Narrative & Dynamic Principles (7 cols) */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-200 text-xs font-mono text-[#171717] uppercase tracking-wider mb-3">
                <Compass className="w-3.5 h-3.5 text-[#F28C28]" />
                <span>Civil &amp; Architectural Mastery</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-heading font-extrabold text-[#171717] tracking-tight mb-6">
                {storyHeading}
              </h2>

              <p className="text-zinc-700 text-base leading-relaxed mb-5">
                {storyP1}
              </p>

              <p className="text-zinc-700 text-base leading-relaxed mb-8">
                {storyP2}
              </p>

              {/* Three Interactive Principles Cards */}
              <div className="space-y-4">
                {principles.map((p, idx) => {
                  const isActive = activePrinciple === idx;
                  return (
                    <motion.div
                      key={p.num}
                      onClick={() => setActivePrinciple(idx)}
                      whileHover={{ scale: 1.01 }}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer select-none ${
                        isActive
                          ? 'bg-[#171717] text-white border-zinc-700 shadow-xl'
                          : 'bg-white text-[#171717] border-[#E5E3DD] hover:border-[#F28C28]/60 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-xl font-heading font-black text-base flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#F28C28] text-black shadow-md shadow-[#F28C28]/30'
                              : 'bg-[#171717] text-[#F28C28]'
                          }`}
                        >
                          {p.num}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className={`font-heading font-bold text-lg ${isActive ? 'text-white' : 'text-[#171717]'}`}>
                              {p.title}
                            </h3>
                            <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                              isActive ? 'bg-white/10 text-[#F28C28]' : 'bg-zinc-100 text-zinc-600'
                            }`}>
                              {p.highlight}
                            </span>
                          </div>
                          <p className={`text-sm leading-relaxed ${isActive ? 'text-zinc-300' : 'text-zinc-600'}`}>
                            {p.desc}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 4. Mission & Vision Grid */}
      <section className="py-20 bg-white border-y border-[#E5E3DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6 }}
              className="p-8 sm:p-10 rounded-3xl bg-[#171717] text-white relative overflow-hidden flex flex-col justify-between group shadow-xl hover:shadow-2xl transition-all"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#F28C28]/15 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/10 text-[#F28C28] flex items-center justify-center mb-6 border border-white/10 shadow-sm">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-4 tracking-tight">OUR MISSION</h3>
                <p className="text-zinc-300 text-base leading-relaxed">
                  {mission}
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-zinc-800 text-xs text-zinc-400 font-mono flex items-center justify-between">
                <span>Core Purpose</span>
                <span className="text-[#F28C28]">Turnkey Excellence</span>
              </div>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="p-8 sm:p-10 rounded-3xl bg-[#F7F6F2] border border-[#E5E3DD] text-[#171717] relative overflow-hidden flex flex-col justify-between group shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#171717] text-[#F28C28] flex items-center justify-center mb-6 shadow-sm">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-4 tracking-tight">OUR VISION</h3>
                <p className="text-zinc-700 text-base leading-relaxed">
                  {vision}
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-[#E5E3DD] text-xs text-zinc-500 font-mono flex items-center justify-between">
                <span>Long-Term Horizon</span>
                <span className="text-[#171717] font-bold">Landmark Creation</span>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 5. Safety & Quality Protocols */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-200 text-xs font-mono text-[#171717] uppercase tracking-wider mb-3">
              <HardHat className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>Standard Operating Procedures</span>
            </div>
            <h2 className="text-3xl font-heading font-extrabold text-[#171717] tracking-tight mb-3">
              SAFETY-CONSCIOUS WORK PRACTICES
            </h2>
            <p className="text-zinc-600 text-base">
              Construction excellence is incomplete without zero-compromise occupational safety on the ground.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
              whileHover={{ y: -6, borderColor: 'rgba(242,140,40,0.5)' }}
              className="p-6 rounded-2xl bg-white border border-[#E5E3DD] shadow-sm transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-[#171717] text-[#F28C28] flex items-center justify-center mb-4 shadow-sm">
                <HardHat className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-base text-[#171717] mb-2">
                Mandatory Site Safety
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Daily safety briefings, certified scaffolding structures, fall arrest systems, and strict PPE compliance across all workers and visitors.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              whileHover={{ y: -6, borderColor: 'rgba(242,140,40,0.5)' }}
              className="p-6 rounded-2xl bg-white border border-[#E5E3DD] shadow-sm transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-[#171717] text-[#F28C28] flex items-center justify-center mb-4 shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-base text-[#171717] mb-2">
                Certified Material Sourcing
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                All raw materials (cement, structural steel, aggregates, ready-mix concrete) are procured from verified manufacturers with mill test certificates.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              whileHover={{ y: -6, borderColor: 'rgba(242,140,40,0.5)' }}
              className="p-6 rounded-2xl bg-white border border-[#E5E3DD] shadow-sm transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-[#171717] text-[#F28C28] flex items-center justify-center mb-4 shadow-sm">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-base text-[#171717] mb-2">
                Client-Centric Management
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Dedicated project managers maintain continuous open communication, site walkthroughs, and prompt resolution of technical queries.
              </p>
            </motion.div>
          </div>

          {/* Dynamic Technical Briefing CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-14 p-8 sm:p-10 rounded-3xl bg-[#171717] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#F28C28]/15 rounded-full blur-3xl pointer-events-none" />
            <div>
              <span className="text-xs font-mono uppercase text-[#F28C28] tracking-widest block mb-2">
                Let's Build Together
              </span>
              <h3 className="text-2xl sm:text-3xl font-heading font-bold mb-2 tracking-tight">Have an architectural concept ready?</h3>
              <p className="text-zinc-400 text-sm max-w-xl">
                Schedule an in-depth technical consultation with our senior civil engineers and architectural planners.
              </p>
            </div>
            <Link
              to="/quote"
              className="bg-[#F28C28] hover:bg-[#E07B17] text-[#171717] font-heading font-bold px-8 py-4 rounded-xl shadow-lg shadow-[#F28C28]/25 shrink-0 flex items-center gap-2 hover:-translate-y-1 transition-all"
            >
              <span>Get Free Technical Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
