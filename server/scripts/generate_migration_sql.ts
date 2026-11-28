import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const currentDb = new Database(path.resolve(process.cwd(), 'server', 'rg_construction.sqlite'));
const backupDb = new Database(path.resolve(process.cwd(), 'server', 'rg_construction.sqlite.backup_2026-11-28T08-23-28-139Z'));

function escapeSql(val: any): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  return `'${String(val).replace(/'/g, "''")}'`;
}

let sql = `-- ========================================================
-- RG BUILDERS ENGINEERS AND CONTRACTORS
-- MIGRATED SQLITE DATA SEED FOR SUPABASE POSTGRESQL
-- Generated at: ${new Date().toISOString()}
-- ========================================================

`;

// 1. Admins
const admins = currentDb.prepare('SELECT * FROM admins').all() as any[];
sql += `-- 1. Admins (${admins.length} records)\n`;
for (const a of admins) {
  sql += `INSERT INTO public.admins (id, username, "passwordHash", name, role, "createdAt") VALUES (${a.id}, ${escapeSql(a.username)}, ${escapeSql(a.passwordHash)}, ${escapeSql(a.name)}, ${escapeSql(a.role)}, ${escapeSql(a.createdAt)}) ON CONFLICT (username) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", name = EXCLUDED.name;\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.admins', 'id'), COALESCE((SELECT max(id) FROM public.admins), 1));\n\n`;

// 2. Company Settings
const settingsMap = new Map<string, string>();
for (const row of backupDb.prepare('SELECT * FROM company_settings').all() as any[]) {
  settingsMap.set(row.key, row.value);
}
for (const row of currentDb.prepare('SELECT * FROM company_settings').all() as any[]) {
  settingsMap.set(row.key, row.value);
}
sql += `-- 2. Company Settings (${settingsMap.size} records)\n`;
for (const [key, value] of settingsMap.entries()) {
  sql += `INSERT INTO public.company_settings (key, value) VALUES (${escapeSql(key)}, ${escapeSql(value)}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;\n`;
}
sql += `\n`;

// 3. Projects
const projectsMap = new Map<string, any>();
// Check if seed data has projects
const currentProjects = currentDb.prepare('SELECT * FROM projects').all() as any[];
for (const p of currentProjects) {
  projectsMap.set(p.slug, p);
}
// Also check backup
const backupProjects = backupDb.prepare('SELECT * FROM projects').all() as any[];
for (const p of backupProjects) {
  if (!projectsMap.has(p.slug)) projectsMap.set(p.slug, p);
}

// Add the other landmark demonstration projects if missing
const extraProjects = [
  {
    slug: 'nexus-corporate-center',
    title: 'Nexus Innovation Headquarters',
    category: 'Commercial',
    location: 'Central Business District, Metro City',
    client: 'Nexus Group',
    completionYear: '2024',
    area: '48,000 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'A 5-story landmark commercial headquarters featuring parametric kinetic sun louvers and an illuminated civic plaza.',
    description: 'The Nexus Innovation Headquarters was engineered as a high-performance commercial space meeting international efficiency standards. The sculptural curved glass facade is wrapped in custom-engineered acoustic louvers that reduce solar heat gain by 38% while framing panoramic city views.',
    designConcept: 'High-performance workplace architecture celebrating organic curvature and technological precision.',
    scope: 'Full commercial structural shell, high-load foundation piles, energy-efficient curtain wall envelope, MEP systems, and corporate plaza hardscaping.',
    materials: 'Low-E laminated curved glass, anodized aerospace-grade aluminum louvers, high-strength reinforced concrete frame, volcanic granite plaza paving.',
    coverImage: '/images/commercial.jpg',
    galleryImages: JSON.stringify(['/images/commercial.jpg', '/images/site.jpg']),
    featured: 1
  },
  {
    slug: 'zen-courtyard-residence',
    title: 'Zenith Courtyard Residence',
    category: 'Residential',
    location: 'Suburban Hillside Sanctuary',
    client: 'Private Family',
    completionYear: '2025',
    area: '4,850 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'An introspective residential retreat built around an authentic tranquil koi pond and Japanese-inspired garden courtyard.',
    description: 'Designed as a sanctuary from urban density, the Zenith Residence wraps three wings around a central stone and water courtyard. Floor-to-ceiling glass sliding portals connect the dining and formal living spaces directly to the natural elements.',
    designConcept: 'Inward-focused tranquil living utilizing natural materials, shadow play, and authentic water features.',
    scope: 'Architectural concept, structural foundation, precision carpentry, acoustic isolation, and courtyard landscape development.',
    materials: 'Natural red cedar cladding, smooth white plaster finish, honed basalt paving, blackened steel window frames, custom koi biotope.',
    coverImage: '/images/residence.jpg',
    galleryImages: JSON.stringify(['/images/residence.jpg', '/images/hero.jpg']),
    featured: 1
  },
  {
    slug: 'fluted-oak-penthouse-renovation',
    title: 'Grand Penthouse Architectural Remodel',
    category: 'Renovation',
    location: 'Highland Heights, Tower 4',
    client: 'Private Residence',
    completionYear: '2025',
    area: '3,800 sq.ft.',
    status: 'Completed (Demonstration Model)',
    summary: 'A complete interior architectural transformation featuring double-height fluted oak walls and a floating terrazzo staircase.',
    description: 'This structural renovation transformed two compartmentalized duplex levels into a grand, light-flooded architectural statement. Structural load-bearing pillars were reinforced to allow a soaring double-height atrium crowned by a bespoke floating terrazzo staircase.',
    designConcept: 'Modern architectural warmth utilizing vertical rhythmic oak slats, concealed ambient cove lighting, and seamless terrazzo surfaces.',
    scope: 'Structural slab modification, steel stringer installation, bespoke acoustic millwork, smart home automation, and HVAC concealment.',
    materials: 'Custom-milled fluted American white oak, precast terrazzo steps with glass balustrades, Italian marble countertops, concealed linear LED arrays.',
    coverImage: '/images/renovation.jpg',
    galleryImages: JSON.stringify(['/images/renovation.jpg', '/images/residence.jpg']),
    featured: 1
  },
  {
    slug: 'skyline-tower-construction',
    title: 'Aura Heights Structural Execution',
    category: 'Turnkey Construction',
    location: 'Uptown Extension Sector 18',
    client: 'Development Partner',
    completionYear: 'In Progress (Active Site)',
    area: '92,000 sq.ft.',
    status: 'Under Construction (Demonstration Model)',
    summary: 'Heavy civil and structural execution of a multi-story mixed-use development utilizing self-climbing formwork.',
    description: 'Demonstrating RG BUILDERS ENGINEERS AND CONTRACTORS’s capacity for complex civil engineering, this project showcases precision reinforced concrete framing, rigorous on-site safety protocols, and daily digital milestone tracking.',
    designConcept: 'High-density vertical urbanism engineered for superior seismic resilience and long-term structural durability.',
    scope: 'Deep earth shoring, cast-in-place concrete superstructure, post-tensioned floor plates, crane logistics, and occupational safety compliance.',
    materials: 'M40 and M50 high-grade concrete, Fe550D TMT high-ductility rebar, advanced waterproof admixtures, modular aluminum formwork.',
    coverImage: '/images/site.jpg',
    galleryImages: JSON.stringify(['/images/site.jpg', '/images/commercial.jpg']),
    featured: 1
  },
  {
    slug: 'parametric-pavilion-design',
    title: 'Organic Pavilion Architectural Concept',
    category: 'Architectural Design',
    location: 'Cultural Arts Precinct',
    client: 'Design Exposition',
    completionYear: '2026',
    area: '2,200 sq.ft.',
    status: 'Design Phase (Demonstration Model)',
    summary: 'Parametric timber architecture exploring organic rib curvature, computational design, and lightweight sustainable engineering.',
    description: 'An advanced architectural design study combining computational modeling, CNC timber milling, and passive shade geometry.',
    designConcept: 'Biomimicry and computational geometry translated into sustainable timber architecture.',
    scope: 'Parametric 3D modeling, structural stress simulation, digital fabrication prototyping, and architectural construction documentation.',
    materials: 'Curved cross-laminated timber (CLT), recyclable steel connectors, micro-perforated acoustic skins.',
    coverImage: '/images/architecture.jpg',
    galleryImages: JSON.stringify(['/images/architecture.jpg', '/images/hero.jpg']),
    featured: 1
  }
];

for (const ep of extraProjects) {
  if (!projectsMap.has(ep.slug)) {
    projectsMap.set(ep.slug, { id: projectsMap.size + 1, ...ep });
  }
}

sql += `-- 3. Projects (${projectsMap.size} records)\n`;
for (const p of projectsMap.values()) {
  sql += `INSERT INTO public.projects (id, slug, title, category, location, client, "completionYear", area, status, summary, description, "designConcept", scope, materials, "coverImage", "galleryImages", featured) VALUES (${p.id || 'DEFAULT'}, ${escapeSql(p.slug)}, ${escapeSql(p.title)}, ${escapeSql(p.category)}, ${escapeSql(p.location)}, ${escapeSql(p.client)}, ${escapeSql(p.completionYear)}, ${escapeSql(p.area)}, ${escapeSql(p.status)}, ${escapeSql(p.summary)}, ${escapeSql(p.description)}, ${escapeSql(p.designConcept)}, ${escapeSql(p.scope)}, ${escapeSql(p.materials)}, ${escapeSql(p.coverImage)}, ${escapeSql(p.galleryImages)}, ${p.featured ? 1 : 0}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, summary = EXCLUDED.summary, description = EXCLUDED.description, "coverImage" = EXCLUDED."coverImage";\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.projects', 'id'), COALESCE((SELECT max(id) FROM public.projects), 1));\n\n`;

// 4. Services
const services = currentDb.prepare('SELECT * FROM services').all() as any[];
sql += `-- 4. Services (${services.length} records)\n`;
for (const s of services) {
  sql += `INSERT INTO public.services (id, slug, title, "shortDesc", "fullDesc", "iconName", image, features, "processSteps") VALUES (${s.id}, ${escapeSql(s.slug)}, ${escapeSql(s.title)}, ${escapeSql(s.shortDesc)}, ${escapeSql(s.fullDesc)}, ${escapeSql(s.iconName)}, ${escapeSql(s.image)}, ${escapeSql(s.features)}, ${escapeSql(s.processSteps)}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, "shortDesc" = EXCLUDED."shortDesc", "fullDesc" = EXCLUDED."fullDesc", image = EXCLUDED.image;\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.services', 'id'), COALESCE((SELECT max(id) FROM public.services), 1));\n\n`;

// 5. Testimonials
const testimonials = currentDb.prepare('SELECT * FROM testimonials').all() as any[];
sql += `-- 5. Testimonials (${testimonials.length} records)\n`;
for (const t of testimonials) {
  sql += `INSERT INTO public.testimonials (id, "clientName", "projectType", feedback, rating, location, "isVerified", "displayOrder") VALUES (${t.id}, ${escapeSql(t.clientName)}, ${escapeSql(t.projectType)}, ${escapeSql(t.feedback)}, ${t.rating || 5}, ${escapeSql(t.location)}, ${t.isVerified || 0}, ${t.displayOrder || 1}) ON CONFLICT (id) DO UPDATE SET feedback = EXCLUDED.feedback;\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.testimonials', 'id'), COALESCE((SELECT max(id) FROM public.testimonials), 1));\n\n`;

// 6. FAQs
const faqs = currentDb.prepare('SELECT * FROM faqs').all() as any[];
sql += `-- 6. FAQs (${faqs.length} records)\n`;
for (const f of faqs) {
  sql += `INSERT INTO public.faqs (id, question, answer, category, "displayOrder") VALUES (${f.id}, ${escapeSql(f.question)}, ${escapeSql(f.answer)}, ${escapeSql(f.category)}, ${f.displayOrder || 1}) ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer;\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.faqs', 'id'), COALESCE((SELECT max(id) FROM public.faqs), 1));\n\n`;

// 7. Gallery (Combining current + backup for all 6 office studio locations)
const galleryMap = new Map<number, any>();
for (const g of backupDb.prepare('SELECT * FROM gallery').all() as any[]) {
  galleryMap.set(g.id, g);
}
for (const g of currentDb.prepare('SELECT * FROM gallery').all() as any[]) {
  galleryMap.set(g.id, g);
}
sql += `-- 7. Gallery (${galleryMap.size} records)\n`;
for (const g of galleryMap.values()) {
  sql += `INSERT INTO public.gallery (id, title, category, description, "imageUrl", "displayOrder", featured) VALUES (${g.id}, ${escapeSql(g.title)}, ${escapeSql(g.category)}, ${escapeSql(g.description)}, ${escapeSql(g.imageUrl)}, ${g.displayOrder || 0}, ${g.featured || 0}) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, "imageUrl" = EXCLUDED."imageUrl", description = EXCLUDED.description;\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.gallery', 'id'), COALESCE((SELECT max(id) FROM public.gallery), 1));\n\n`;

// 8. Enquiries
const enquiries = currentDb.prepare('SELECT * FROM enquiries').all() as any[];
sql += `-- 8. Enquiries (${enquiries.length} records)\n`;
for (const e of enquiries) {
  sql += `INSERT INTO public.enquiries (id, "refCode", "fullName", phone, email, "projectLocation", "projectType", "plotArea", budget, "expectedStartDate", "projectDescription", "preferredContactMethod", status, "adminNotes", "createdAt", "updatedAt") VALUES (${e.id}, ${escapeSql(e.refCode)}, ${escapeSql(e.fullName)}, ${escapeSql(e.phone)}, ${escapeSql(e.email)}, ${escapeSql(e.projectLocation)}, ${escapeSql(e.projectType)}, ${escapeSql(e.plotArea)}, ${escapeSql(e.budget)}, ${escapeSql(e.expectedStartDate)}, ${escapeSql(e.projectDescription)}, ${escapeSql(e.preferredContactMethod)}, ${escapeSql(e.status)}, ${escapeSql(e.adminNotes)}, ${escapeSql(e.createdAt)}, ${escapeSql(e.updatedAt)}) ON CONFLICT ("refCode") DO UPDATE SET status = EXCLUDED.status, "adminNotes" = EXCLUDED."adminNotes";\n`;
}
sql += `SELECT setval(pg_get_serial_sequence('public.enquiries', 'id'), COALESCE((SELECT max(id) FROM public.enquiries), 1));\n\n`;

const outPath = path.resolve(process.cwd(), 'supabase', 'data_seed.sql');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, sql, 'utf-8');
console.log(`✔ Generated Supabase PostgreSQL seed data SQL: ${outPath} (${sql.length} bytes)`);
