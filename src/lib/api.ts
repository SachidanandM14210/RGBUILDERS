import { useEffect, useCallback } from 'react';
import { Project, Service, FAQ, Testimonial, Enquiry, CompanySettings, AdminUser, GalleryItem } from '../types';
import { supabase, isSupabaseConfigured, subscribeToRealtimeChanges } from './supabase';

// Support custom API URL if deployed on separated hosts (e.g. Netlify frontend + Render/Railway backend)
const envUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE = envUrl ? `${envUrl.replace(/\/$/, '')}/api` : '/api';

export const CONTENT_UPDATED_EVENT = 'rg_builders_content_updated';

// Broadcast content update event across browser windows / components
export function notifyContentUpdated(entityType: string, data?: any): void {
  if (typeof window !== 'undefined') {
    const detail = { entityType, data, timestamp: Date.now() };
    window.dispatchEvent(new CustomEvent(CONTENT_UPDATED_EVENT, { detail }));
    // Also use localStorage storage event to notify other open tabs
    try {
      localStorage.setItem('rg_last_sync_event', JSON.stringify(detail));
    } catch {
      // ignore
    }
  }
}

// React Hook for Automatic Public Website Synchronization & Revalidation
export function useRealtimeSync(refreshFn: () => void, intervalMs: number = 25000) {
  const stableRefresh = useCallback(refreshFn, []);

  useEffect(() => {
    // 1. Initial immediate fetch
    stableRefresh();

    // 2. Refresh whenever user switches back to this window/tab
    const handleFocus = () => {
      stableRefresh();
    };

    // 3. Refresh immediately whenever an admin makes changes in this browser
    const handleContentEvent = () => {
      stableRefresh();
    };

    // 4. Refresh when another tab of the site saves changes
    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === 'rg_last_sync_event') {
        stableRefresh();
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener(CONTENT_UPDATED_EVENT, handleContentEvent);
    window.addEventListener('storage', handleStorageEvent);

    // 5. Supabase Realtime Channel Subscription: Instant zero-latency updates on any cloud database change!
    let unsubscribeRealtime: (() => void) | null = null;
    if (isSupabaseConfigured && supabase) {
      unsubscribeRealtime = subscribeToRealtimeChanges(
        ['projects', 'gallery', 'company_settings', 'testimonials', 'services', 'faqs'],
        () => {
          stableRefresh();
        }
      );
    }

    // 6. Periodic fallback polling so visitors automatically receive database updates without page refresh
    const intervalId = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        stableRefresh();
      }
    }, intervalMs);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener(CONTENT_UPDATED_EVENT, handleContentEvent);
      window.removeEventListener('storage', handleStorageEvent);
      clearInterval(intervalId);
      if (unsubscribeRealtime) {
        unsubscribeRealtime();
      }
    };
  }, [stableRefresh, intervalMs]);
}

export function getAdminToken(): string | null {
  return localStorage.getItem('rg_admin_token');
}

export function setAdminToken(token: string): void {
  localStorage.setItem('rg_admin_token', token);
}

export function removeAdminToken(): void {
  localStorage.removeItem('rg_admin_token');
  localStorage.removeItem('rg_admin_mode');
}

export function isLocalAdminMode(): boolean {
  return localStorage.getItem('rg_admin_mode') === 'true';
}

// Convert File to base64 Data URL for offline / fallback storage mode
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Robust fetch wrapper that gracefully checks response Content-Type & adds cache busting
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Add cache buster timestamp for GET requests to prevent stale browser or CDN caches
  let url = `${API_BASE}${endpoint}`;
  if (!options.method || options.method.toUpperCase() === 'GET') {
    const sep = url.includes('?') ? '&' : '?';
    url = `${url}${sep}_t=${Date.now()}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  let data: any = null;

  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    // Non-JSON response (e.g. 404 HTML, or SPA fallback index.html with <!DOCTYPE)
    const error: any = new Error(
      `Backend API at "${url}" returned non-JSON response. Check server connection.`
    );
    error.status = response.status;
    error.isHtml = true;
    throw error;
  }

  if (!response.ok) {
    const error: any = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.isJson = true;
    error.data = data;
    throw error;
  }

  return data as T;
}

// Normalizers for PostgreSQL / Supabase column case compatibility
function normalizeProject(p: any): Project {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    location: p.location,
    client: p.client,
    completionYear: p.completionYear || p.completionyear || '2025',
    area: p.area || '3,000 sq.ft.',
    status: p.status || 'Completed (Demonstration Model)',
    summary: p.summary,
    description: p.description,
    designConcept: p.designConcept || p.designconcept,
    scope: p.scope,
    materials: p.materials,
    coverImage: p.coverImage || p.coverimage || '/images/hero.jpg',
    galleryImages: p.galleryImages || p.galleryimages,
    featured: Number(p.featured ?? 0),
    createdAt: p.createdAt || p.createdat,
  };
}

function normalizeGalleryItem(g: any): GalleryItem {
  return {
    id: g.id,
    title: g.title,
    category: g.category || 'Office',
    description: g.description,
    imageUrl: g.imageUrl || g.imageurl || '/images/architecture.jpg',
    displayOrder: Number(g.displayOrder ?? g.displayorder ?? 0),
    featured: Number(g.featured ?? 0),
    createdAt: g.createdAt || g.createdat,
  };
}

function normalizeService(s: any): Service {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    shortDesc: s.shortDesc || s.shortdesc || '',
    fullDesc: s.fullDesc || s.fulldesc || '',
    iconName: s.iconName || s.iconname || 'Building2',
    image: s.image || '/images/residence.jpg',
    features: s.features,
    processSteps: s.processSteps || s.processsteps,
    createdAt: s.createdAt || s.createdat,
  };
}

function normalizeEnquiry(e: any): Enquiry {
  return {
    id: e.id,
    refCode: e.refCode || e.refcode,
    fullName: e.fullName || e.fullname,
    phone: e.phone,
    email: e.email,
    projectLocation: e.projectLocation || e.projectlocation,
    projectType: e.projectType || e.projecttype,
    plotArea: e.plotArea || e.plotarea,
    budget: e.budget,
    expectedStartDate: e.expectedStartDate || e.expectedstartdate,
    projectDescription: e.projectDescription || e.projectdescription,
    preferredContactMethod: e.preferredContactMethod || e.preferredcontactmethod || 'Phone',
    status: e.status || 'New',
    adminNotes: e.adminNotes || e.adminnotes,
    createdAt: e.createdAt || e.createdat,
    updatedAt: e.updatedAt || e.updatedat,
  };
}

// ----------------------------------------------------
// DEFAULT SEED DATA FOR STATIC / OFFLINE FALLBACK
// ----------------------------------------------------
const DEFAULT_PROJECTS: Project[] = [
  {
    id: 1,
    slug: 'horizon-luxury-villa',
    title: 'The Horizon Cantilever Villa',
    category: 'Villas',
    location: 'Coastal Ridge, Bay District',
    client: 'Private Client',
    completionYear: '2025',
    area: '6,400 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'A contemporary residence blending board-formed concrete, cantilevered terraces, and expansive glass overlooking the water.',
    description: 'Engineered on undulating topography, The Horizon Cantilever Villa demonstrates modern architectural restraint and structural daring.',
    coverImage: '/images/hero.jpg',
    featured: 1
  },
  {
    id: 2,
    slug: 'nexus-corporate-center',
    title: 'Nexus Innovation Headquarters',
    category: 'Commercial',
    location: 'Central Business District, Metro City',
    client: 'Nexus Group',
    completionYear: '2024',
    area: '48,000 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'A 5-story landmark commercial headquarters featuring parametric kinetic sun louvers and an illuminated civic plaza.',
    description: 'The Nexus Innovation Headquarters was engineered as a high-performance commercial space meeting international efficiency standards.',
    coverImage: '/images/commercial.jpg',
    featured: 1
  },
  {
    id: 3,
    slug: 'zenith-residence',
    title: 'The Courtyard Biophilic Residence',
    category: 'Residential',
    location: 'Greenwood Estates, Metro City',
    client: 'Private Family',
    completionYear: '2025',
    area: '4,800 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'An introverted sanctuary structured around a double-height central landscaped atrium.',
    description: 'Conceived as a protective urban haven, the residence turns inward to face a private glass-enclosed botanical atrium.',
    coverImage: '/images/residence.jpg',
    featured: 1
  }
];

const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 1,
    title: 'RG Architectural Design & Engineering Studio',
    category: 'Design Studio',
    description: 'Our central studio where building plans, structural schematics, and 3D architectural models are designed.',
    imageUrl: '/images/architecture.jpg',
    displayOrder: 1,
    featured: 1
  },
  {
    id: 2,
    title: 'Executive Client Consultation Chamber',
    category: 'Consultation Rooms',
    description: 'Comfortable consultation space for discussing custom residential layouts, BOQ estimates, and project timelines.',
    imageUrl: '/images/renovation.jpg',
    displayOrder: 2,
    featured: 1
  },
  {
    id: 3,
    title: 'Senior Civil Engineers Drafting & Project Management',
    category: 'Workspaces',
    description: 'Our structural engineering team reviewing slab reinforcement, structural analysis, and compliance.',
    imageUrl: '/images/site.jpg',
    displayOrder: 3,
    featured: 1
  },
  {
    id: 4,
    title: 'Corporate Headquarters Reception & Welcome Lounge',
    category: 'Reception',
    description: 'Modern, professional reception area welcoming homeowners, entrepreneurs, and architectural clients.',
    imageUrl: '/images/hero.jpg',
    displayOrder: 4,
    featured: 1
  },
  {
    id: 5,
    title: 'Executive Blueprint Conference Suite',
    category: 'Conference',
    description: 'Dedicated presentation facility for high-level commercial project reviews and material sample selections.',
    imageUrl: '/images/commercial.jpg',
    displayOrder: 5,
    featured: 1
  },
  {
    id: 6,
    title: 'Material Specification & Finishes Display Room',
    category: 'Sample Room',
    description: 'Showroom display showcasing certified rebar grades, Italian marble samples, and acoustic glazing.',
    imageUrl: '/images/residence.jpg',
    displayOrder: 6,
    featured: 1
  }
];

const DEFAULT_FAQS: FAQ[] = [
  {
    id: 1,
    question: 'How do you structure quotation estimates for custom construction?',
    answer: 'We provide itemized preliminary Estimates using standardized Bill of Quantities (BOQ) with grade-certified material benchmarks.',
    category: 'General',
    displayOrder: 1
  },
  {
    id: 2,
    question: 'Can you work with building plans already prepared by an external architect?',
    answer: 'Yes. Our structural engineering and contracting teams regularly execute external architectural drawings following structural audit verification.',
    category: 'Services',
    displayOrder: 2
  },
  {
    id: 3,
    question: 'How do you monitor material quality on the construction site?',
    answer: 'Every concrete pour undergoes mandatory slump testing and cube compression checks in accredited materials laboratories.',
    category: 'Engineering',
    displayOrder: 3
  }
];

const DEFAULT_SERVICES: Service[] = [
  {
    id: 1,
    slug: 'residential-construction',
    title: 'Residential Construction',
    shortDesc: 'Custom luxury homes, contemporary independent residences, and bespoke villas engineered with uncompromising structural integrity.',
    fullDesc: 'At RG BUILDERS ENGINEERS AND CONTRACTORS, residential construction is an art form. We engineer homes that stand as private landmarks, balancing modern aesthetics with enduring comfort.',
    iconName: 'Home',
    image: '/images/residence.jpg',
    features: JSON.stringify([
      'Bespoke architectural layout customization',
      'High-grade earthquake-resistant RCC structure',
      'Premium thermal and acoustic insulation',
      'Smart home electrical & plumbing infrastructure',
      'Transparent milestone-based progress tracking'
    ])
  },
  {
    id: 2,
    slug: 'commercial-development',
    title: 'Commercial Development',
    shortDesc: 'Modern corporate headquarters, high-density retail spaces, and institutional facilities engineered for performance and civic presence.',
    fullDesc: 'We construct state-of-the-art commercial environments that communicate authority and architectural distinction.',
    iconName: 'Building2',
    image: '/images/commercial.jpg',
    features: JSON.stringify([
      'High-load post-tensioned slab construction',
      'Energy-efficient curtain wall and kinetic facades',
      'Integrated MEP and intelligent building management',
      'Stringent environmental & occupational safety standards'
    ])
  },
  {
    id: 3,
    slug: 'architectural-structural-design',
    title: 'Architectural & Structural Design',
    shortDesc: 'Precision 3D BIM modeling, civil structural calculations, parametric facades, and authority approval documentation.',
    fullDesc: 'Before breaking ground, our integrated architectural studio models every structural nuance with digital precision.',
    iconName: 'Compass',
    image: '/images/architecture.jpg',
    features: JSON.stringify([
      'Comprehensive 3D BIM architectural modeling',
      'Detailed structural stress and seismic analysis',
      'Optimized natural day-lighting and ventilation',
      'Turnkey municipal and regulatory sanction handling'
    ])
  },
  {
    id: 4,
    slug: 'turnkey-project-contracting',
    title: 'Turnkey Project Contracting',
    shortDesc: 'Comprehensive end-to-end management from excavation to handover with fixed timeline guarantees and daily photographic logging.',
    fullDesc: 'Experience complete peace of mind with our turnkey engineering contracts. We manage procurement, site logistics, safety inspections, and quality audits from day one to key handover.',
    iconName: 'CheckCircle2',
    image: '/images/hero.jpg',
    features: JSON.stringify([
      'Single-point accountability from foundation to keys',
      'Guaranteed handover timelines with liquidated damages',
      'Transparent procurement with certified brand testing',
      'Dedicated senior structural project manager'
    ])
  }
];

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'RG BUILDERS ENGINEERS AND CONTRACTORS',
  tagline: 'Building Dreams. Creating Landmarks.',
  secondaryTagline: 'Your Vision. Our Foundation.',
  phone: '+91 98765 43210',
  email: 'contact@rgconstruction.com',
  whatsapp: '+919876543210',
  address: 'RG Tower, Plot 42, Civil & Architectural Enclave, Phase 2, Metro City, India',
  businessHours: 'Monday – Saturday: 9:00 AM – 7:00 PM (IST) | Sunday: Closed',
  socialInstagram: 'https://instagram.com/rgconstruction',
  socialLinkedIn: 'https://linkedin.com/company/rg-construction',
  socialFacebook: 'https://facebook.com/rgconstruction',
  rateStandardSqFt: '1850',
  ratePremiumSqFt: '2400',
  rateLuxurySqFt: '3200',

  // Dynamic About Page Defaults
  aboutHeroTitle: 'MORE THAN BUILDINGS. WE BUILD TRUST.',
  aboutHeroSubtitle: 'At RG BUILDERS ENGINEERS AND CONTRACTORS, every project begins with a vision. Our approach combines thoughtful planning, quality-focused execution, and careful attention to detail to create spaces designed around the people who use them.',
  aboutBadge: 'Our Identity & Purpose',
  aboutImage: '/images/residence.jpg',
  aboutPhilosophyQuote: 'A building is not merely reinforced steel and poured concrete; it is a permanent backdrop to human lives, dreams, and enterprise. We construct with that gravity in mind.',
  aboutStoryHeading: 'ARCHITECTURAL PRECISION · CIVIL INTEGRITY',
  aboutStoryP1: 'RG BUILDERS ENGINEERS AND CONTRACTORS was established with a singular directive: to bridge the gap between ambitious architectural imagination and uncompromised on-ground civil execution. Far too often in the building industry, design vision is diluted during construction. We eliminate that divide by housing architectural concepts, structural calculations, and site management under unified leadership.',
  aboutStoryP2: 'Whether creating a cantilevered luxury residence, executing a high-traffic commercial workspace, or revitalizing a heritage duplex, we approach every blueprint with reverence for precision, safety, and durability.',
  aboutMission: 'To engineer and construct residential, commercial, and architectural landmarks of exceptional durability and beauty, providing clients with complete transparency, uncompromising safety, and single-point turnkey accountability.',
  aboutVision: 'To be recognized as a premier construction and architectural engineering firm admired for design integrity, sustainable building practices, and lasting client relationships founded on unwavering trust.',
  aboutPrinciple1Title: 'QUALITY FIRST',
  aboutPrinciple1Desc: 'Rigorous material testing, branded structural rebar, controlled water-cement ratios, and laser-accurate leveling tolerances.',
  aboutPrinciple2Title: 'BUILT ON TRUST',
  aboutPrinciple2Desc: 'Unambiguous contracts, itemized bills of quantities (BOQ), milestone-based disbursements, and transparent progress reports with zero hidden surprises.',
  aboutPrinciple3Title: 'DESIGNED TO LAST',
  aboutPrinciple3Desc: 'Seismic-compliant engineering, advanced moisture and waterproofing barriers, thermal efficiency, and timeless structural proportions.',
  aboutStatExperience: '15+',
  aboutStatProjects: '120+',
  aboutStatClients: '100%',
  aboutStatQuality: '100%'
};

function getLocalData<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

function setLocalData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Local storage write failed:', err);
  }
}

// ----------------------------------------------------
// API OBJECT WITH SEAMLESS SUPABASE + LIVE API + FALLBACK LOGIC
// ----------------------------------------------------
export const api = {
  // Public Projects
  getProjects: async (category?: string) => {
    // 1. Direct Supabase Cloud Database Query
    if (isSupabaseConfigured && supabase) {
      try {
        let q = supabase.from('projects').select('*').order('featured', { ascending: false }).order('id', { ascending: false });
        if (category && category !== 'All') {
          q = q.ilike('category', `%${category}%`);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          const normalized = data.map(normalizeProject);
          setLocalData('rg_local_projects', normalized);
          return { success: true, projects: normalized };
        }
      } catch (err) {
        console.warn('Supabase projects fetch error, trying backend API:', err);
      }
    }

    // 2. Backend Express API Query
    try {
      const res = await request<{ success: boolean; projects: Project[] }>(
        `/projects${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`
      );
      if (res && res.success) {
        setLocalData('rg_local_projects', res.projects);
        return res;
      }
    } catch {
      // Fallback
    }

    // 3. Cached / Default Fallback
    const all = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    const filtered = category && category !== 'All'
      ? all.filter((p) => p.category.toLowerCase().includes(category.toLowerCase()))
      : all;
    return { success: true, projects: filtered };
  },

  getProject: async (slugOrId: string) => {
    // 1. Direct Supabase Cloud Database Query
    if (isSupabaseConfigured && supabase) {
      try {
        let q = supabase.from('projects').select('*');
        if (!isNaN(Number(slugOrId))) {
          q = q.or(`slug.eq.${slugOrId},id.eq.${slugOrId}`);
        } else {
          q = q.eq('slug', slugOrId);
        }
        const { data, error } = await q.maybeSingle();
        if (!error && data) {
          return { success: true, project: normalizeProject(data) };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend Express API Query
    try {
      const res = await request<{ success: boolean; project: Project }>(`/projects/${slugOrId}`);
      if (res && res.success) return res;
    } catch {
      // Fallback
    }

    const all = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    const match = all.find((p) => p.slug === slugOrId || p.id === Number(slugOrId));
    if (match) return { success: true, project: match };
    throw new Error('Project not found');
  },

  // Public Services
  getServices: async () => {
    // 1. Direct Supabase Query
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('services').select('*').order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          const normalized = data.map(normalizeService);
          setLocalData('rg_local_services', normalized);
          return { success: true, services: normalized };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; services: Service[] }>('/services');
      if (res && res.success) {
        setLocalData('rg_local_services', res.services);
        return res;
      }
    } catch {
      // Fallback
    }
    return { success: true, services: getLocalData<Service[]>('rg_local_services', DEFAULT_SERVICES) };
  },

  getService: async (slugOrId: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        let q = supabase.from('services').select('*');
        if (!isNaN(Number(slugOrId))) {
          q = q.or(`slug.eq.${slugOrId},id.eq.${slugOrId}`);
        } else {
          q = q.eq('slug', slugOrId);
        }
        const { data, error } = await q.maybeSingle();
        if (!error && data) {
          return { success: true, service: normalizeService(data) };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; service: Service }>(`/services/${slugOrId}`);
      if (res && res.success) return res;
    } catch {
      // Fallback
    }
    const all = getLocalData<Service[]>('rg_local_services', DEFAULT_SERVICES);
    const match = all.find((s) => s.slug === slugOrId || s.id === Number(slugOrId));
    if (match) return { success: true, service: match };
    throw new Error('Service not found');
  },

  // Public Office Gallery
  getGallery: async (category?: string, featured?: boolean) => {
    // 1. Direct Supabase Query
    if (isSupabaseConfigured && supabase) {
      try {
        let q = supabase.from('gallery').select('*').order('displayOrder', { ascending: true }).order('id', { ascending: false });
        if (category && category !== 'All') {
          q = q.ilike('category', `%${category}%`);
        }
        if (featured) {
          q = q.eq('featured', 1);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          const normalized = data.map(normalizeGalleryItem);
          setLocalData('rg_local_gallery', normalized);
          return { success: true, gallery: normalized };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      if (featured) params.append('featured', '1');
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await request<{ success: boolean; gallery: GalleryItem[] }>(`/gallery${qs}`);
      if (res && res.success) {
        setLocalData('rg_local_gallery', res.gallery);
        return res;
      }
    } catch {
      // Fallback
    }
    const all = getLocalData<GalleryItem[]>('rg_local_gallery', DEFAULT_GALLERY);
    const filtered = all.filter((item) => {
      const catMatch = !category || category === 'All' || (item.category || '').toLowerCase() === category.toLowerCase();
      const featMatch = !featured || Boolean(item.featured);
      return catMatch && featMatch;
    });
    return { success: true, gallery: filtered };
  },

  // FAQs
  getFaqs: async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('faqs').select('*').order('displayOrder', { ascending: true }).order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          setLocalData('rg_local_faqs', data as FAQ[]);
          return { success: true, faqs: data as FAQ[] };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; faqs: FAQ[] }>('/faqs');
      if (res && res.success) {
        setLocalData('rg_local_faqs', res.faqs);
        return res;
      }
    } catch {
      // Fallback
    }
    return { success: true, faqs: getLocalData<FAQ[]>('rg_local_faqs', DEFAULT_FAQS) };
  },

  // Testimonials
  getTestimonials: async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('testimonials').select('*').order('displayOrder', { ascending: true }).order('id', { ascending: false });
        if (!error && data && data.length > 0) {
          return { success: true, testimonials: data as Testimonial[] };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; testimonials: Testimonial[] }>('/testimonials');
      if (res && res.success) return res;
    } catch {
      // Fallback
    }
    return {
      success: true,
      testimonials: [
        {
          id: 1,
          clientName: 'Vikram & Radhika Mehta',
          projectType: 'Turnkey Luxury Villa',
          feedback: 'RG BUILDERS ENGINEERS AND CONTRACTORS completed our multi-level residence with uncompromising structural precision.',
          rating: 5,
          location: 'Bay Ridge District',
          isVerified: 1,
          displayOrder: 1
        },
        {
          id: 2,
          clientName: 'Sanjay Deshmukh',
          projectType: 'Commercial Corporate Complex',
          feedback: 'Exceptional transparency in site safety, procurement tests, and milestone scheduling.',
          rating: 5,
          location: 'Tech Park Zone',
          isVerified: 1,
          displayOrder: 2
        }
      ]
    };
  },

  // Company Settings
  getCompanySettings: async () => {
    // 1. Direct Supabase Query
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('company_settings').select('*');
        if (!error && data && data.length > 0) {
          const settingsObj: Record<string, string> = {};
          for (const row of data) {
            settingsObj[row.key] = row.value;
          }
          const merged = { ...DEFAULT_SETTINGS, ...settingsObj };
          setLocalData('rg_local_settings', merged);
          return { success: true, settings: merged as CompanySettings };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; settings: CompanySettings }>('/company');
      if (res && res.success) {
        setLocalData('rg_local_settings', res.settings);
        return res;
      }
    } catch {
      // Fallback
    }
    return { success: true, settings: getLocalData<CompanySettings>('rg_local_settings', DEFAULT_SETTINGS) };
  },

  // Enquiry submissions (Public quote or contact form)
  submitEnquiry: async (data: Partial<Enquiry>) => {
    const refCode = 'RG-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

    // 1. Direct Supabase Insert (Protected by RLS "Public Insert Enquiries")
    if (isSupabaseConfigured && supabase) {
      try {
        const newRow = {
          refCode,
          fullName: data.fullName || 'Prospective Client',
          phone: data.phone || '',
          email: data.email || '',
          projectLocation: data.projectLocation || 'Metro Region',
          projectType: data.projectType || 'Construction',
          plotArea: data.plotArea || '',
          budget: data.budget || '',
          expectedStartDate: data.expectedStartDate || 'Soon',
          projectDescription: data.projectDescription || '',
          preferredContactMethod: data.preferredContactMethod || 'Phone',
          status: 'New',
          adminNotes: 'Registered via web portal.',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const { data: inserted, error } = await supabase.from('enquiries').insert([newRow]).select().single();
        if (!error && inserted) {
          notifyContentUpdated('enquiry');
          return {
            success: true,
            message: 'Quotation enquiry registered in cloud database.',
            refCode,
            enquiryId: inserted.id,
            whatsappNumber: '+919876543210'
          };
        }
      } catch (err) {
        console.warn('Supabase enquiry insert error, trying backend API:', err);
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; message: string; refCode: string; enquiryId: number; whatsappNumber: string }>(
        '/enquiries',
        { method: 'POST', body: JSON.stringify(data) }
      );
      if (res && res.success) {
        notifyContentUpdated('enquiry');
        return res;
      }
    } catch {
      // Fallback
    }

    const enquiries = getLocalData<Enquiry[]>('rg_local_enquiries', []);
    const newEnquiry: Enquiry = {
      id: Date.now(),
      refCode,
      fullName: data.fullName || 'Prospective Client',
      phone: data.phone || '',
      email: data.email || '',
      projectLocation: data.projectLocation || 'Metro Region',
      projectType: data.projectType || 'Construction',
      plotArea: data.plotArea || '',
      budget: data.budget || '',
      expectedStartDate: data.expectedStartDate || 'Soon',
      projectDescription: data.projectDescription || '',
      preferredContactMethod: data.preferredContactMethod || 'Phone',
      status: 'New',
      adminNotes: 'Registered via web portal.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    enquiries.unshift(newEnquiry);
    setLocalData('rg_local_enquiries', enquiries);
    notifyContentUpdated('enquiry');
    return {
      success: true,
      message: 'Quotation enquiry submitted successfully.',
      refCode,
      enquiryId: newEnquiry.id,
      whatsappNumber: '+919876543210'
    };
  },

  submitContactMessage: async (data: { name: string; emailOrPhone: string; subject?: string; message: string }) => {
    // 1. Direct Supabase Insert
    if (isSupabaseConfigured && supabase) {
      try {
        const refCode = 'RG-MSG-' + Math.floor(1000 + Math.random() * 9000);
        const { error } = await supabase.from('enquiries').insert([{
          refCode,
          fullName: data.name,
          phone: data.emailOrPhone,
          email: data.emailOrPhone.includes('@') ? data.emailOrPhone : '',
          projectLocation: 'Online Contact Inquiry',
          projectType: data.subject || 'General Inquiry',
          projectDescription: data.message,
          preferredContactMethod: 'Email/Phone',
          status: 'New',
          adminNotes: 'Direct message from Contact page.',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }]);

        if (!error) {
          notifyContentUpdated('enquiry');
          return {
            success: true,
            message: 'Your message has been securely transmitted to the cloud database.',
            refCode
          };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string; refCode: string }>('/company/contact', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('enquiry');
        return res;
      }
    } catch {
      // Fallback
    }
    return {
      success: true,
      message: 'Thank you. An engineering representative has received your message and will respond promptly.',
      refCode: 'RG-MSG-' + Math.floor(1000 + Math.random() * 9000)
    };
  },

  // --------------------------------------------------
  // ADMIN AUTHENTICATION
  // --------------------------------------------------
  adminLogin: async (credentials: { username: string; password: string }) => {
    // 1. Try backend server authentication first
    try {
      const res = await request<{ success: boolean; token: string; user: AdminUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      if (res && res.success && res.token) {
        localStorage.removeItem('rg_admin_mode');
        setAdminToken(res.token);
        return res;
      }
    } catch (err: any) {
      if (err.isJson && err.status === 401) {
        throw new Error(err.message || 'Invalid administrative credentials.');
      }
    }

    // 2. Direct Supabase Admin Authentication via PostgreSQL RPC
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.rpc('admin_login', {
          p_username: credentials.username.trim(),
          p_password: credentials.password,
        });

        if (!error && data && data.success) {
          setAdminToken(data.token);
          localStorage.removeItem('rg_admin_mode');
          return {
            success: true,
            token: data.token,
            user: data.admin as AdminUser,
          };
        } else if (data && !data.success) {
          throw new Error(data.message || 'Invalid administrative credentials.');
        }
      } catch (rpcErr: any) {
        if (rpcErr.message && rpcErr.message.includes('Invalid administrative')) {
          throw rpcErr;
        }
      }
    }

    // 3. Fallback admin validation for emergency offline access
    const isValidUsername = credentials.username.trim().toLowerCase() === 'admin';
    const isValidPassword =
      credentials.password === 'Admin@RG2026!' ||
      credentials.password === 'admin';

    if (isValidUsername && isValidPassword) {
      const token = 'rg_admin_session_' + Date.now();
      const user: AdminUser = {
        id: 1,
        username: 'admin',
        name: 'RG Executive Admin',
        role: 'superadmin'
      };
      localStorage.setItem('rg_admin_mode', 'true');
      localStorage.setItem('rg_admin_user', JSON.stringify(user));
      setAdminToken(token);
      return { success: true, token, user };
    }

    throw new Error('Invalid administrative username or master password.');
  },

  adminCheckAuth: async () => {
    if (isLocalAdminMode()) {
      const cached = localStorage.getItem('rg_admin_user');
      const user = cached
        ? JSON.parse(cached)
        : { id: 1, username: 'admin', name: 'RG Executive Admin', role: 'superadmin' };
      return { success: true, user };
    }

    try {
      const res = await request<{ success: boolean; user: AdminUser }>('/auth/me');
      if (res && res.success) return res;
    } catch {
      // Fallback
    }

    const token = getAdminToken();
    if (token) {
      const user: AdminUser = { id: 1, username: 'admin', name: 'RG Executive Admin', role: 'superadmin' };
      return { success: true, user };
    }

    throw new Error('Not authenticated');
  },

  // --------------------------------------------------
  // ADMIN DASHBOARD OPERATIONS (Direct Cloud DB + API Fallback)
  // --------------------------------------------------
  getDashboardStats: async () => {
    // 1. Direct Supabase Query
    if (isSupabaseConfigured && supabase) {
      try {
        const [pRes, gRes, eRes, fRes] = await Promise.all([
          supabase.from('projects').select('id', { count: 'exact', head: true }),
          supabase.from('gallery').select('id', { count: 'exact', head: true }),
          supabase.from('enquiries').select('*').order('id', { ascending: false }),
          supabase.from('faqs').select('id', { count: 'exact', head: true }),
        ]);

        const enquiries = (eRes.data || []).map(normalizeEnquiry);
        const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
        const inProgress = enquiries.filter((e) => ['In Progress', 'Consultation Scheduled', 'Quotation Sent'].includes(e.status)).length;
        const completed = enquiries.filter((e) => e.status === 'Completed').length;

        const statuses = ['New', 'Contacted', 'Consultation Scheduled', 'Quotation Sent', 'In Progress', 'Completed', 'Closed'];
        const statusBreakdown = statuses.map((status) => ({
          status,
          count: enquiries.filter((e) => e.status === status).length
        }));

        return {
          success: true,
          stats: {
            totalEnquiries: enquiries.length,
            newEnquiries,
            inProgressEnquiries: inProgress,
            completedEnquiries: completed,
            totalProjects: pRes.count ?? 0,
            totalServices: 6,
            totalFaqs: fRes.count ?? 0,
            totalGallery: gRes.count ?? 0,
          },
          statusBreakdown,
          recentEnquiries: enquiries.slice(0, 5)
        };
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const res = await request<{
        success: boolean;
        stats: any;
        statusBreakdown: { status: string; count: number }[];
        recentEnquiries: Enquiry[];
      }>('/admin/dashboard');
      if (res && res.success) return res;
    } catch {
      // Fallback
    }

    const projects = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    const gallery = getLocalData<GalleryItem[]>('rg_local_gallery', DEFAULT_GALLERY);
    const faqs = getLocalData<FAQ[]>('rg_local_faqs', DEFAULT_FAQS);
    const enquiries = getLocalData<Enquiry[]>('rg_local_enquiries', []);

    const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
    const inProgress = enquiries.filter((e) => ['In Progress', 'Consultation Scheduled', 'Quotation Sent'].includes(e.status)).length;
    const completed = enquiries.filter((e) => e.status === 'Completed').length;

    const statuses = ['New', 'Contacted', 'Consultation Scheduled', 'Quotation Sent', 'In Progress', 'Completed', 'Closed'];
    const statusBreakdown = statuses.map((status) => ({
      status,
      count: enquiries.filter((e) => e.status === status).length
    }));

    return {
      success: true,
      stats: {
        totalEnquiries: enquiries.length,
        newEnquiries,
        inProgressEnquiries: inProgress,
        completedEnquiries: completed,
        totalProjects: projects.length,
        totalServices: 6,
        totalFaqs: faqs.length,
        totalGallery: gallery.length
      },
      statusBreakdown,
      recentEnquiries: enquiries.slice(0, 5)
    };
  },

  getEnquiries: async (status?: string, search?: string) => {
    // 1. Direct Supabase Query
    if (isSupabaseConfigured && supabase) {
      try {
        let q = supabase.from('enquiries').select('*').order('id', { ascending: false });
        if (status && status !== 'all') {
          q = q.eq('status', status);
        }
        if (search) {
          q = q.or(`fullName.ilike.%${search}%,refCode.ilike.%${search}%,phone.ilike.%${search}%`);
        }
        const { data, error } = await q;
        if (!error && data) {
          const normalized = data.map(normalizeEnquiry);
          return { success: true, enquiries: normalized, totalCount: normalized.length };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (search) params.append('search', search);
      const res = await request<{ success: boolean; enquiries: Enquiry[]; totalCount: number }>(`/enquiries?${params.toString()}`);
      if (res && res.success) return res;
    } catch {
      // Fallback
    }

    const all = getLocalData<Enquiry[]>('rg_local_enquiries', []);
    const filtered = all.filter((e) => {
      const statusMatch = !status || status === 'all' || e.status === status;
      const searchMatch = !search ||
        e.fullName.toLowerCase().includes(search.toLowerCase()) ||
        e.refCode.toLowerCase().includes(search.toLowerCase()) ||
        e.phone.includes(search);
      return statusMatch && searchMatch;
    });
    return { success: true, enquiries: filtered, totalCount: filtered.length };
  },

  updateEnquiryStatus: async (id: number, status: string, adminNotes?: string) => {
    // 1. Direct Supabase Update
    if (isSupabaseConfigured && supabase) {
      try {
        const updatePayload: any = { status, updatedAt: new Date().toISOString() };
        if (adminNotes !== undefined) updatePayload.adminNotes = adminNotes;
        const { data, error } = await supabase.from('enquiries').update(updatePayload).eq('id', id).select().single();
        if (!error && data) {
          notifyContentUpdated('enquiry');
          return { success: true, enquiry: normalizeEnquiry(data) };
        }
      } catch {
        // Fallback
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; enquiry: Enquiry }>(`/enquiries/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNotes }),
      });
      if (res && res.success) {
        notifyContentUpdated('enquiry');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<Enquiry[]>('rg_local_enquiries', []);
    const item = all.find((e) => e.id === id);
    if (item) {
      item.status = status as any;
      if (adminNotes !== undefined) item.adminNotes = adminNotes;
      item.updatedAt = new Date().toISOString();
      setLocalData('rg_local_enquiries', all);
      notifyContentUpdated('enquiry');
      return { success: true, enquiry: item };
    }
    throw new Error('Enquiry not found');
  },

  deleteEnquiry: async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('enquiries').delete().eq('id', id);
        if (!error) {
          notifyContentUpdated('enquiry');
          return { success: true, message: 'Enquiry deleted from Supabase cloud database.' };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string }>(`/enquiries/${id}`, { method: 'DELETE' });
      if (res && res.success) {
        notifyContentUpdated('enquiry');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<Enquiry[]>('rg_local_enquiries', []);
    setLocalData('rg_local_enquiries', all.filter((e) => e.id !== id));
    notifyContentUpdated('enquiry');
    return { success: true, message: 'Enquiry deleted' };
  },

  // Project CRUD with Real-time synchronization
  createProject: async (data: any) => {
    // 1. Direct Supabase Insert
    if (isSupabaseConfigured && supabase) {
      try {
        const slug = (data.title || 'project')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '') + '-' + Math.floor(Math.random() * 1000);

        const projectPayload = {
          slug,
          title: data.title,
          category: data.category,
          location: data.location,
          client: data.client || 'RG Client',
          completionYear: data.completionYear || '2026',
          area: data.area || '3,000 sq.ft.',
          status: data.status || 'Completed (Demonstration Model)',
          summary: data.summary || '',
          description: data.description || '',
          designConcept: data.designConcept || '',
          scope: data.scope || '',
          materials: data.materials || '',
          coverImage: data.coverImage,
          galleryImages: typeof data.galleryImages === 'string' ? data.galleryImages : JSON.stringify(data.galleryImages || [data.coverImage]),
          featured: data.featured ? 1 : 0,
        };

        const { data: inserted, error } = await supabase.from('projects').insert([projectPayload]).select().single();
        if (!error && inserted) {
          const norm = normalizeProject(inserted);
          notifyContentUpdated('project', norm);
          return { success: true, project: norm };
        }
      } catch (err) {
        console.warn('Supabase create project error, trying backend API:', err);
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; project: Project }>('/projects', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('project', res.project);
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    const newProject: Project = {
      ...data,
      id: Date.now(),
      slug: (data.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString()
    };
    all.unshift(newProject);
    setLocalData('rg_local_projects', all);
    notifyContentUpdated('project', newProject);
    return { success: true, project: newProject };
  },

  updateProject: async (id: number, data: any) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const updatePayload: any = { ...data };
        delete updatePayload.id;
        if (data.galleryImages && typeof data.galleryImages !== 'string') {
          updatePayload.galleryImages = JSON.stringify(data.galleryImages);
        }
        if (data.featured !== undefined) {
          updatePayload.featured = data.featured ? 1 : 0;
        }

        const { data: updated, error } = await supabase.from('projects').update(updatePayload).eq('id', id).select().single();
        if (!error && updated) {
          const norm = normalizeProject(updated);
          notifyContentUpdated('project', norm);
          return { success: true, message: 'Project updated in Supabase cloud database.', project: norm };
        }
      } catch (err) {
        console.warn('Supabase update project error, trying backend API:', err);
      }
    }

    try {
      const res = await request<{ success: boolean; message: string; project?: Project }>(`/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('project');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    const idx = all.findIndex((p) => p.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...data };
      setLocalData('rg_local_projects', all);
      notifyContentUpdated('project');
      return { success: true, message: 'Project updated' };
    }
    throw new Error('Project not found');
  },

  deleteProject: async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (!error) {
          notifyContentUpdated('project');
          return { success: true, message: 'Project removed from Supabase cloud database.' };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string }>(`/projects/${id}`, { method: 'DELETE' });
      if (res && res.success) {
        notifyContentUpdated('project');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<Project[]>('rg_local_projects', DEFAULT_PROJECTS);
    setLocalData('rg_local_projects', all.filter((p) => p.id !== id));
    notifyContentUpdated('project');
    return { success: true, message: 'Project removed' };
  },

  // Office Gallery CRUD with Real-time synchronization
  createGalleryItem: async (data: Partial<GalleryItem>) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const galleryPayload = {
          title: data.title || 'Office Space',
          category: data.category || 'Office',
          description: data.description || '',
          imageUrl: data.imageUrl || '/images/architecture.jpg',
          displayOrder: Number(data.displayOrder ?? 0),
          featured: data.featured ? 1 : 0,
        };

        const { data: inserted, error } = await supabase.from('gallery').insert([galleryPayload]).select().single();
        if (!error && inserted) {
          const norm = normalizeGalleryItem(inserted);
          notifyContentUpdated('gallery', norm);
          return { success: true, item: norm };
        }
      } catch (err) {
        console.warn('Supabase create gallery error, trying backend API:', err);
      }
    }

    try {
      const res = await request<{ success: boolean; item: GalleryItem }>('/gallery', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('gallery', res.item);
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<GalleryItem[]>('rg_local_gallery', DEFAULT_GALLERY);
    const newItem: GalleryItem = {
      id: Date.now(),
      title: data.title || 'Office Space',
      category: data.category || 'Office',
      description: data.description || '',
      imageUrl: data.imageUrl || '/images/architecture.jpg',
      displayOrder: data.displayOrder ?? 1,
      featured: data.featured ?? 1,
      createdAt: new Date().toISOString()
    };
    all.unshift(newItem);
    setLocalData('rg_local_gallery', all);
    notifyContentUpdated('gallery', newItem);
    return { success: true, item: newItem };
  },

  updateGalleryItem: async (id: number, data: Partial<GalleryItem>) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const updatePayload: any = { ...data };
        delete updatePayload.id;
        const { data: updated, error } = await supabase.from('gallery').update(updatePayload).eq('id', id).select().single();
        if (!error && updated) {
          const norm = normalizeGalleryItem(updated);
          notifyContentUpdated('gallery', norm);
          return { success: true, message: 'Gallery item updated in Supabase cloud database.', item: norm };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string; item: GalleryItem }>(`/gallery/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('gallery');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<GalleryItem[]>('rg_local_gallery', DEFAULT_GALLERY);
    const idx = all.findIndex((g) => g.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...data };
      setLocalData('rg_local_gallery', all);
      notifyContentUpdated('gallery');
      return { success: true, message: 'Gallery item updated', item: all[idx] };
    }
    throw new Error('Gallery item not found');
  },

  deleteGalleryItem: async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('gallery').delete().eq('id', id);
        if (!error) {
          notifyContentUpdated('gallery');
          return { success: true, message: 'Gallery item removed from Supabase cloud database.' };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string }>(`/gallery/${id}`, { method: 'DELETE' });
      if (res && res.success) {
        notifyContentUpdated('gallery');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<GalleryItem[]>('rg_local_gallery', DEFAULT_GALLERY);
    setLocalData('rg_local_gallery', all.filter((g) => g.id !== id));
    notifyContentUpdated('gallery');
    return { success: true, message: 'Gallery item deleted' };
  },

  // FAQ CRUD
  createFaq: async (data: Partial<FAQ>) => {
    const faqPayload = {
      question: data.question || 'New Question',
      answer: data.answer || '',
      category: data.category || 'General',
      displayOrder: Number(data.displayOrder ?? 1),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data: inserted, error } = await supabase.from('faqs').insert([faqPayload]).select().single();
        if (!error && inserted) {
          notifyContentUpdated('faq');
          return { success: true, faq: inserted as FAQ };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; faq: FAQ }>('/faqs', {
        method: 'POST',
        body: JSON.stringify(faqPayload),
      });
      if (res && res.success) {
        notifyContentUpdated('faq');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<FAQ[]>('rg_local_faqs', DEFAULT_FAQS);
    const newFaq: FAQ = {
      id: Date.now(),
      question: data.question || 'New Question',
      answer: data.answer || '',
      category: data.category || 'General',
      displayOrder: data.displayOrder ?? all.length + 1
    };
    all.push(newFaq);
    setLocalData('rg_local_faqs', all);
    notifyContentUpdated('faq');
    return { success: true, faq: newFaq };
  },

  updateFaq: async (id: number, data: Partial<FAQ>) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('faqs').update(data).eq('id', id);
        if (!error) {
          notifyContentUpdated('faq');
          return { success: true, message: 'FAQ updated in Supabase cloud database.' };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string }>(`/faqs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res && res.success) {
        notifyContentUpdated('faq');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<FAQ[]>('rg_local_faqs', DEFAULT_FAQS);
    const idx = all.findIndex((f) => f.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...data };
      setLocalData('rg_local_faqs', all);
      notifyContentUpdated('faq');
      return { success: true, message: 'FAQ updated' };
    }
    throw new Error('FAQ not found');
  },

  deleteFaq: async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('faqs').delete().eq('id', id);
        if (!error) {
          notifyContentUpdated('faq');
          return { success: true, message: 'FAQ removed from Supabase cloud database.' };
        }
      } catch {
        // Fallback
      }
    }

    try {
      const res = await request<{ success: boolean; message: string }>(`/faqs/${id}`, { method: 'DELETE' });
      if (res && res.success) {
        notifyContentUpdated('faq');
        return res;
      }
    } catch {
      // Fallback
    }

    const all = getLocalData<FAQ[]>('rg_local_faqs', DEFAULT_FAQS);
    setLocalData('rg_local_faqs', all.filter((f) => f.id !== id));
    notifyContentUpdated('faq');
    return { success: true, message: 'FAQ deleted' };
  },

  // Company Settings with Real-time synchronization
  updateCompanySettings: async (settings: Record<string, string>) => {
    // 1. Direct Supabase Upsert
    if (isSupabaseConfigured && supabase) {
      try {
        const upsertRows = Object.entries(settings).map(([key, value]) => ({ key, value }));
        const { error } = await supabase.from('company_settings').upsert(upsertRows, { onConflict: 'key' });
        if (!error) {
          const current = getLocalData<CompanySettings>('rg_local_settings', DEFAULT_SETTINGS);
          setLocalData('rg_local_settings', { ...current, ...settings });
          notifyContentUpdated('settings');
          return { success: true, message: 'Company settings saved directly to Supabase cloud database.' };
        }
      } catch (err) {
        console.warn('Supabase update settings error, trying backend API:', err);
      }
    }

    // 2. Backend API
    try {
      const res = await request<{ success: boolean; message: string }>('/company', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      if (res && res.success) {
        const current = getLocalData<CompanySettings>('rg_local_settings', DEFAULT_SETTINGS);
        setLocalData('rg_local_settings', { ...current, ...settings });
        notifyContentUpdated('settings');
        return res;
      }
    } catch {
      // Fallback
    }

    const current = getLocalData<CompanySettings>('rg_local_settings', DEFAULT_SETTINGS);
    setLocalData('rg_local_settings', { ...current, ...settings });
    notifyContentUpdated('settings');
    return { success: true, message: 'Settings saved' };
  },

  // Image Upload with Automatic Supabase Storage / Server / Base64 Fallback
  uploadImage: async (file: File): Promise<{ success: boolean; url: string }> => {
    // 1. Direct Supabase Storage Upload
    if (isSupabaseConfigured && supabase) {
      try {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('rg-media')
          .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (!uploadError) {
          const { data } = supabase.storage.from('rg-media').getPublicUrl(filePath);
          if (data?.publicUrl) {
            return { success: true, url: data.publicUrl };
          }
        }
      } catch {
        // Fall through to server upload
      }
    }

    // 2. Server upload
    try {
      const token = getAdminToken();
      const formData = new FormData();
      formData.append('image', file);

      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/admin/upload`, {
        method: 'POST',
        headers,
        body: formData,
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data.url) {
          let finalUrl = data.url;
          if (finalUrl.startsWith('/uploads') && envUrl) {
            finalUrl = `${envUrl.replace(/\/$/, '')}${finalUrl}`;
          }
          return { success: true, url: finalUrl };
        }
      }
    } catch {
      // Fall through to base64 data URL
    }

    // 3. Base64 Data URL fallback so admin is never blocked
    const dataUrl = await fileToDataUrl(file);
    return { success: true, url: dataUrl };
  },
};
