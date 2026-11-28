import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { SEO } from '../components/SEO';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Reveal, StaggerContainer, StaggerItem } from '../components/motion/Reveal';

export function OurProcess() {
  const qualityGates = [
    {
      gate: 'GATE 01',
      title: 'Soil & Footing Audit',
      desc: 'Geotechnical laboratory analysis determines precise rebar placement and concrete foundation depth before column framing.'
    },
    {
      gate: 'GATE 02',
      title: 'Rebar & Shuttering Sign-off',
      desc: 'Prior to every concrete pour, structural engineers independently check steel tie spacing, cover blocks, and formwork alignment.'
    },
    {
      gate: 'GATE 03',
      title: 'Waterproofing Pressure Test',
      desc: 'Terraces, wet areas, and basements undergo 72-hour standing water ponding tests before tiling or interior plastering.'
    }
  ];

  return (
    <div className="pt-24 pb-20 bg-[#F7F6F2]">
      <SEO
        title="Our Construction Process — RG BUILDERS ENGINEERS AND CONTRACTORS"
        description="Explore RG BUILDERS ENGINEERS AND CONTRACTORS's systematic 6-step delivery framework: from initial consultation and 3D architectural blueprints to final handover."
      />

      {/* Header Banner */}
      <section className="bg-[#171717] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-dark opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <Reveal direction="down">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-mono text-[#F28C28] uppercase tracking-wider mb-4 border border-white/15">
                <span>Delivery Framework</span>
              </div>
            </Reveal>

            <Reveal direction="left" delay={0.1}>
              <h1 className="text-4xl sm:text-6xl font-heading font-extrabold tracking-tight leading-tight mb-4">
                FROM FIRST IDEA TO <span className="text-[#F28C28]">FINAL HANDOVER.</span>
              </h1>
            </Reveal>

            <Reveal direction="up" delay={0.2}>
              <p className="text-lg text-zinc-300 font-light leading-relaxed">
                Construction is a symphony of architecture, civil engineering, and meticulous logistics. Our 6-phase governance model guarantees absolute clarity at every milestone.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Main Interactive Timeline */}
      <ProcessTimeline />

      {/* Quality Gate Guarantee */}
      <section className="py-20 bg-white border-t border-[#E5E3DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal direction="up">
            <div className="max-w-3xl mb-12">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[#F28C28] uppercase tracking-wider mb-2 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero Tolerance for Structural Deviation</span>
              </div>
              <h2 className="text-3xl font-heading font-extrabold text-[#171717] tracking-tight mb-3">
                THE 5-POINT QUALITY GATE SYSTEM
              </h2>
              <p className="text-zinc-600 text-base">
                No subsequent construction phase begins until the preceding phase passes certified structural verification.
              </p>
            </div>
          </Reveal>

          <StaggerContainer staggerDelay={0.1} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {qualityGates.map((qg) => (
              <StaggerItem key={qg.gate}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="p-6 rounded-2xl bg-[#F7F6F2] border border-[#E5E3DD] shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="text-xs font-mono text-[#F28C28] font-bold mb-1">{qg.gate}</div>
                  <h3 className="font-heading font-bold text-base text-[#171717] mb-2">{qg.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {qg.desc}
                  </p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <Reveal direction="up" delay={0.2}>
            <div className="mt-16 p-8 rounded-3xl bg-[#171717] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div>
                <h3 className="text-2xl font-heading font-bold mb-1">Experience this disciplined execution on your project</h3>
                <p className="text-zinc-400 text-sm">Schedule your Step 01 Initial Consultation today.</p>
              </div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="shrink-0">
                <Link
                  to="/quote"
                  className="bg-[#F28C28] hover:bg-[#E07B17] text-[#171717] font-heading font-bold text-sm px-7 py-3.5 rounded-xl shadow-lg shadow-[#F28C28]/20 flex items-center gap-2"
                >
                  <span>Schedule Initial Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}