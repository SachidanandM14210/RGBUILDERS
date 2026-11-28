import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Maximize2 } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onQuickView?: (project: Project) => void;
}

export function ProjectCard({ project, onQuickView }: ProjectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="group relative bg-[#171717] rounded-2xl overflow-hidden border border-zinc-800 shadow-lg hover:shadow-2xl hover:shadow-[#F28C28]/10 hover:border-[#F28C28]/40 transition-all duration-300 flex flex-col justify-between"
    >
      {/* Photograph Container with zoom */}
      <div className="relative h-64 sm:h-72 overflow-hidden bg-zinc-900">
        <img
          src={project.coverImage}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-black/30 to-transparent pointer-events-none" />

        {/* Category Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 rounded-lg bg-[#101010]/85 backdrop-blur-md border border-white/10 text-xs font-semibold text-zinc-200 tracking-wide uppercase shadow-sm">
            {project.category}
          </span>
        </div>

        {/* Quick View Modal Trigger */}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(project);
            }}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-lg bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-md hover:scale-110 active:scale-95"
            title="Quick Preview"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}

        {/* Demonstration Model Badge */}
        <div className="absolute bottom-3 left-4 z-10">
          <span className="text-[10px] uppercase font-mono tracking-wider bg-black/80 text-zinc-300 px-2.5 py-0.5 rounded border border-white/10 backdrop-blur-sm">
            {project.status}
          </span>
        </div>
      </div>

      {/* Details Area */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#F28C28] font-medium mb-2">
            <MapPin className="w-3.5 h-3.5" />
            <span>{project.location}</span>
          </div>

          <h3 className="text-xl font-heading font-bold text-white mb-2 group-hover:text-[#F28C28] transition-colors leading-snug">
            {project.title}
          </h3>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2 mb-4">
            {project.summary}
          </p>
        </div>

        <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between">
          <div className="text-xs font-mono text-zinc-400">
            {project.area}
          </div>

          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-heading font-bold text-white group-hover:text-[#F28C28] transition-colors"
          >
            <span>View Project</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 text-[#F28C28]" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
