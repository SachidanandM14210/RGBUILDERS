import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Building, Shield, Award, Sparkles } from 'lucide-react';

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  // Parallax transitions
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const scrollToContent = () => {
    const el = document.getElementById('purpose-section') || document.getElementById('about-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-[92vh] lg:min-h-screen flex items-center justify-center overflow-hidden bg-[#101010]"
    >
      {/* Background Architectural Photograph with smooth parallax */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          style={!shouldReduceMotion ? { y: bgY, scale: bgScale } : {}}
          className="w-full h-full"
        >
          <img
            src="/images/hero.jpg"
            alt="RG BUILDERS ENGINEERS AND CONTRACTORS Luxury Architectural Villa"
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        </motion.div>

        {/* Ambient Glowing Light Orbs */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.15, 0.28, 0.15]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full bg-[#F28C28] blur-[120px] pointer-events-none"
        />

        {/* Layered cinematic gradients for extreme contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-black/60 to-black/75" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/40 to-black/85" />
      </div>

      {/* Blueprint Grid Lines & Architectural Accents */}
      <div className="absolute inset-0 bg-grid-dark opacity-35 pointer-events-none" />

      {/* Hero Content with Scroll Motion */}
      <motion.div
        style={!shouldReduceMotion ? { y: contentY, opacity: contentOpacity } : {}}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 text-center lg:text-left flex flex-col justify-center"
      >
        <div className="max-w-4xl">
          
          {/* Architectural Badge with Pulse */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-zinc-300 mb-6 uppercase tracking-widest font-mono shadow-lg group hover:border-[#F28C28]/50 transition-colors"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F28C28] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F28C28]" />
            </span>
            <span>DESIGN &middot; ENGINEERING &middot; CONSTRUCTION</span>
            <Sparkles className="w-3 h-3 text-[#F28C28] opacity-70 group-hover:rotate-12 transition-transform" />
          </motion.div>

          {/* Main Heading with Staggered Word Reveal */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold text-white tracking-tight leading-[1.08] mb-6"
          >
            BUILDING THE FUTURE,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#F28C28]">
              ONE FOUNDATION
            </span>{' '}
            AT A TIME.
          </motion.h1>

          {/* Supporting Text */}
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg sm:text-xl text-zinc-300 font-normal leading-relaxed max-w-2xl mb-10"
          >
            From thoughtfully designed homes to ambitious commercial spaces, RG BUILDERS ENGINEERS AND CONTRACTORS transforms your vision into structures built to last.
          </motion.p>

          {/* Action CTAs with Interactive Hover Effects */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-5"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/quote"
                id="hero-primary-cta"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#F28C28] hover:bg-[#E07B17] text-[#171717] font-heading font-bold text-base px-8 py-4 rounded-xl shadow-2xl shadow-[#F28C28]/25 transition-all duration-300 hover:shadow-[#F28C28]/40 hover:-translate-y-1 active:translate-y-0 group"
              >
                <span>Start Your Project</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/15 text-white font-heading font-semibold text-base px-7 py-4 rounded-xl border border-white/15 backdrop-blur-md transition-all duration-300 hover:border-white/30"
              >
                <span>Explore Portfolio</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust Highlights Grid with Interactive Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-3xl"
          >
            <motion.div
              whileHover={{ y: -3 }}
              className="flex items-center gap-3 text-left p-2 rounded-xl transition-colors hover:bg-white/5"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#F28C28] shadow-inner shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <span className="font-heading font-bold text-white text-sm block">Quality-First</span>
                <span className="text-zinc-400 text-xs">Standardized Materials</span>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              className="flex items-center gap-3 text-left p-2 rounded-xl transition-colors hover:bg-white/5"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#F28C28] shadow-inner shrink-0">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <span className="font-heading font-bold text-white text-sm block">Turnkey Ready</span>
                <span className="text-zinc-400 text-xs">Design to Handover</span>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              className="col-span-2 sm:col-span-1 flex items-center gap-3 text-left p-2 rounded-xl transition-colors hover:bg-white/5"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#F28C28] shadow-inner shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="font-heading font-bold text-white text-sm block">Transparent Pricing</span>
                <span className="text-zinc-400 text-xs">Milestone Contracts</span>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </motion.div>

      {/* Subtle Scroll Indicator with Bounce */}
      <button
        onClick={scrollToContent}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-zinc-400 hover:text-white transition-colors flex flex-col items-center gap-1 group focus:outline-none cursor-pointer"
        aria-label="Scroll to learn more"
      >
        <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 group-hover:text-[#F28C28] transition-colors">
          Scroll
        </span>
        <ChevronDown className="w-4 h-4 animate-bounce text-[#F28C28]" />
      </button>
    </section>
  );
}
