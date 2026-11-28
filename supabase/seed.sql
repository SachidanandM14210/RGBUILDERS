-- =====================================================================
-- RG BUILDERS ENGINEERS AND CONTRACTORS - DATA MIGRATION SEED
-- =====================================================================
-- This file populates all tables in Supabase PostgreSQL with the exact
-- data migrated from the local SQLite database, preserving original IDs
-- and updating auto-increment sequences.
-- =====================================================================

BEGIN;

-- 1. Admins (1 rows)
INSERT INTO public.admins (id, username, password_hash, name, role, created_at)
VALUES (1, 'admin', '$2b$10$8C7knW57oJAI2Rv4KN8pHuyvNhgQnn1eEWx0XV0Q95N/rBBCnCtm.', 'RG Executive Admin', 'superadmin', '2026-10-30 13:59:41')
ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name, role = EXCLUDED.role;

-- 2. Company Settings (34 rows)
INSERT INTO public.company_settings (key, value)
VALUES ('companyName', 'RG BUILDERS')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('tagline', 'Building Dreams. Creating Landmarks.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('secondaryTagline', 'Your Vision. Our Foundation.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('phone', '+91 8943190233')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('email', 'sachidanandm14210@gmail.com')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('whatsapp', '+918943190233')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('address', 'RG BUILDERS NEAR CONVENT ROAD VATAKARA')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('businessHours', 'Monday – Saturday: 9:00 AM – 7:00 PM (IST) | Sunday: Closed')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('socialInstagram', 'https://instagram.com/rgconstruction')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('socialLinkedIn', 'https://linkedin.com/company/rg-construction')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('socialFacebook', 'https://facebook.com/rgconstruction')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('rateStandardSqFt', '1850')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('ratePremiumSqFt', '2400')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('rateLuxurySqFt', '3200')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutHeroTitle', 'MORE THAN BUILDINGS. WE BUILD TRUST.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutHeroSubtitle', 'At RG BUILDERS ENGINEERS AND CONTRACTORS, every project begins with a vision. Our approach combines thoughtful planning, quality-focused execution, and careful attention to detail to create spaces designed around the people who use them.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutBadge', 'Our Identity & Purpose')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutImage', '/images/residence.jpg')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPhilosophyQuote', 'A building is not merely reinforced steel and poured concrete; it is a permanent backdrop to human lives, dreams, and enterprise. We construct with that gravity in mind.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStoryHeading', 'ARCHITECTURAL PRECISION · CIVIL INTEGRITY')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStoryP1', 'RG BUILDERS ENGINEERS AND CONTRACTORS was established with a singular directive: to bridge the gap between ambitious architectural imagination and uncompromised on-ground civil execution. Far too often in the building industry, design vision is diluted during construction. We eliminate that divide by housing architectural concepts, structural calculations, and site management under unified leadership.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStoryP2', 'Whether creating a cantilevered luxury residence, executing a high-traffic commercial workspace, or revitalizing a heritage duplex, we approach every blueprint with reverence for precision, safety, and durability.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutMission', 'To engineer and construct residential, commercial, and architectural landmarks of exceptional durability and beauty, providing clients with complete transparency, uncompromising safety, and single-point turnkey accountability.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutVision', 'To be recognized as a premier construction and architectural engineering firm admired for design integrity, sustainable building practices, and lasting client relationships founded on unwavering trust.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple1Title', 'QUALITY FIRST')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple1Desc', 'Rigorous material testing, branded structural rebar, controlled water-cement ratios, and laser-accurate leveling tolerances.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple2Title', 'BUILT ON TRUST')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple2Desc', 'Unambiguous contracts, itemized bills of quantities (BOQ), milestone-based disbursements, and transparent progress reports with zero hidden surprises.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple3Title', 'DESIGNED TO LAST')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutPrinciple3Desc', 'Seismic-compliant engineering, advanced moisture and waterproofing barriers, thermal efficiency, and timeless structural proportions.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStatExperience', '15+')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStatProjects', '120+')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStatClients', '100%')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.company_settings (key, value)
VALUES ('aboutStatQuality', '100%')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 3. Services (6 rows)
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (1, 'residential-construction', 'Residential Construction', 'Custom luxury homes, contemporary independent residences, and bespoke villas engineered with uncompromising structural integrity.', 'At RG CONSTRUCTION, residential construction is an art form. We engineer homes that stand as private landmarks, balancing modern aesthetics with enduring comfort. From deep foundation engineering to artisanal finishing, we handle every square foot with precision craftsmanship.', 'Home', '/images/residence.jpg', '["Bespoke architectural layout customization","High-grade earthquake-resistant RCC structure","Premium thermal and acoustic insulation","Smart home electrical & plumbing infrastructure","Transparent milestone-based progress tracking"]', '["Site topographical survey and soil load analysis","Architectural 3D modeling & structural blue-printing","Substructure piling, foundation & waterproofing","Superstructure framing & masonry execution","Artisanal finishing & rigorous quality handover"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (2, 'commercial-construction', 'Commercial Construction', 'High-performance office complexes, modern retail hubs, and institutional spaces engineered for operational efficiency and prestige.', 'We construct commercial buildings that enhance brand prestige and optimize operational workflows. Our commercial projects combine advanced structural engineering with energy-efficient building envelopes and flexible open-span floor plates.', 'Building2', '/images/commercial.jpg', '["Large clear-span structural engineering","Advanced facade curtain walls and solar shading","High-capacity MEP (Mechanical, Electrical, Plumbing) integration","Fire safety, accessibility, and emergency compliance","Rigorous on-site safety management protocols"]', '["Commercial feasibility and site logistics planning","Statutory compliance and structural approval","Heavy civil foundation and structural framing","Building envelope, curtain walls & glazing","Interior fit-out coordination & occupancy certification"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (3, 'architectural-design', 'Architectural Design', 'Comprehensive space planning, 3D conceptual modeling, and technical construction drawings tailored to your lifestyle and site context.', 'Our architectural team creates buildings that respond harmoniously to their natural surroundings and functional needs. We integrate parametric design tools, natural lighting studies, and computational airflow modeling into our blueprints.', 'Compass', '/images/architecture.jpg', '["Conceptual space planning & circulation studies","Photorealistic 3D rendering and VR walkthroughs","Detailed structural and civil working drawings","Passive solar and natural ventilation modeling","Material selection and specification palettes"]', '["Client vision discovery & spatial requirement mapping","Site microclimate & sun-path analysis","Conceptual schematics & massing models","Design refinement & 3D client presentation","Comprehensive construction documentation release"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (4, 'renovation-remodeling', 'Renovation and Remodeling', 'Transformative structural modernization, interior remodeling, and architectural upgrades that breathe new life into existing spaces.', 'We specialize in complex structural renovations that elevate existing properties into modern masterpieces. From removing load-bearing walls with steel beams to complete interior redesigns, we preserve historical character while delivering contemporary luxury.', 'Hammer', '/images/renovation.jpg', '["Structural stability assessment & wall removal","Complete interior layout reconfiguration","Plumbing, wiring, and HVAC modernization","Architectural ceiling, lighting & millwork upgrades","Clean, low-disruption construction protocols"]', '["Structural audit and laser scan of existing spaces","Architectural redesign & structural reinforcement plans","Protective isolation & controlled demolition","Structural alterations and MEP retrofitting","Fine architectural finishing and thorough cleaning"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (5, 'project-management', 'Project Management & Oversight', 'Independent construction supervision, rigorous quality audits, contractor coordination, and timeline enforcement.', 'Construction excellence requires uncompromising oversight. Our project management team acts as your trusted advocate on the ground, supervising material quality, verifying adherence to blueprints, managing schedules, and preventing budget overruns.', 'ClipboardCheck', '/images/site.jpg', '["Daily on-site supervision and progress reporting","Independent material laboratory test verification","Critical-path schedule management (Gantt tracking)","Subcontractor coordination and quality verification","Cost monitoring and transparent invoice auditing"]', '["Detailed project scheduling and milestone definition","Contractor alignment & material benchmark setting","Daily site logs and weekly digital progress audits","Continuous quality inspections & slump/cube testing","Defect liability verification & project close-out"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;
INSERT INTO public.services (id, slug, title, short_desc, full_desc, icon_name, image, features, process_steps, created_at)
VALUES (6, 'turnkey-construction', 'Turnkey Construction Solutions', 'End-to-end single-point accountability from raw land evaluation to final key handover, delivering peace of mind.', 'Our Turnkey Construction model takes complete responsibility for your project from the ground up. You enjoy a single point of contact, fixed milestone agreements, clear timelines, and flawless execution without the stress of managing dozens of individual contractors.', 'KeyRound', '/images/hero.jpg', '["Single-point accountability from design to handover","Fixed-scope milestone contracts with zero surprises","Comprehensive material procurement from certified vendors","Full statutory clearance and liaison support","Post-handover warranty and maintenance support"]', '["Initial feasibility, budget alignment & master contract","Integrated design development and authority approvals","Complete civil, structural, and architectural execution","Interior fit-out, joinery, and landscape completion","Comprehensive testing, commissioning, and key handover"]', '2026-10-30 13:59:41')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc, icon_name = EXCLUDED.icon_name, image = EXCLUDED.image, features = EXCLUDED.features, process_steps = EXCLUDED.process_steps;

-- 4. Projects (1 rows)
INSERT INTO public.projects (id, slug, title, category, location, client, completion_year, area, status, summary, description, design_concept, scope, materials, cover_image, gallery_images, featured, is_published, created_at)
VALUES (14, 'horizon-luxury-villa', 'The Horizon Cantilever Villa', 'Villas', 'Coastal Ridge, Bay District', 'Private Client', '2025', '6,400 sq.ft.', 'Completed (Demonstration Model)', 'A breathtaking contemporary residence blending board-formed concrete, cantilevered terraces, and expansive glass overlooking the water.', 'Engineered on an undulating topography, The Horizon Cantilever Villa demonstrates modern architectural restraint and structural daring. Featuring dramatic post-tensioned slabs that float effortlessly over an infinity pool, the design seamlessly merges interior living spaces with coastal landscape.', 'Biophilic minimalism prioritizing natural cross-ventilation, panoramic water views, and seamless indoor-outdoor transitions.', 'Turnkey architectural planning, structural engineering, civil construction, landscape integration, and luxury interior finishing.', 'Board-formed exposed concrete, thermal-break double glazing, natural slate masonry, sustainable teak wood accents, floating travertine stairs.', '/images/hero.jpg', '["/images/hero.jpg","/images/residence.jpg","/images/renovation.jpg"]', 1, TRUE, '2026-11-01 06:09:31')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category, location = EXCLUDED.location, client = EXCLUDED.client, completion_year = EXCLUDED.completion_year, area = EXCLUDED.area, status = EXCLUDED.status, summary = EXCLUDED.summary, description = EXCLUDED.description, design_concept = EXCLUDED.design_concept, scope = EXCLUDED.scope, materials = EXCLUDED.materials, cover_image = EXCLUDED.cover_image, gallery_images = EXCLUDED.gallery_images, featured = EXCLUDED.featured;

-- 5. Gallery (1 rows)
INSERT INTO public.gallery (id, title, category, description, image_url, display_order, featured, created_at)
VALUES (11, 'Executive Blueprint Conference Suite', 'Conference', 'Dedicated presentation facility for high-level commercial project reviews and material sample selections.', '/images/commercial.jpg', 5, 1, '2026-11-01 06:32:10')
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category, description = EXCLUDED.description, image_url = EXCLUDED.image_url, display_order = EXCLUDED.display_order, featured = EXCLUDED.featured;

-- 6. Testimonials (3 rows)
INSERT INTO public.testimonials (id, client_name, project_type, feedback, rating, location, is_verified, display_order, created_at)
VALUES (1, 'Demonstration Client — Residential Villa', 'Turnkey Luxury Villa', 'RG CONSTRUCTION demonstrated exceptional transparency from soil testing to final handover. The structural finish and cantilevered terraces exceeded our highest expectations.', 5, 'Bay District', 0, 1, '2026-10-30 13:59:41')
ON CONFLICT (id) DO UPDATE SET client_name = EXCLUDED.client_name, project_type = EXCLUDED.project_type, feedback = EXCLUDED.feedback, rating = EXCLUDED.rating, location = EXCLUDED.location, is_verified = EXCLUDED.is_verified, display_order = EXCLUDED.display_order;
INSERT INTO public.testimonials (id, client_name, project_type, feedback, rating, location, is_verified, display_order, created_at)
VALUES (2, 'Demonstration Client — Commercial HQ', 'Commercial Corporate Building', 'The team managed complex curved glass engineering and structural steel framing ahead of schedule with zero safety incidents. True architectural craftsmanship.', 5, 'Metro City CBD', 0, 2, '2026-10-30 13:59:41')
ON CONFLICT (id) DO UPDATE SET client_name = EXCLUDED.client_name, project_type = EXCLUDED.project_type, feedback = EXCLUDED.feedback, rating = EXCLUDED.rating, location = EXCLUDED.location, is_verified = EXCLUDED.is_verified, display_order = EXCLUDED.display_order;
INSERT INTO public.testimonials (id, client_name, project_type, feedback, rating, location, is_verified, display_order, created_at)
VALUES (3, 'Demonstration Client — Penthouse Remodel', 'Architectural Renovation', 'Transforming an older duplex into a light-flooded modern home required serious structural ingenuity. RG Construction delivered seamless execution with flawless woodwork.', 5, 'Highland Heights', 0, 3, '2026-10-30 13:59:41')
ON CONFLICT (id) DO UPDATE SET client_name = EXCLUDED.client_name, project_type = EXCLUDED.project_type, feedback = EXCLUDED.feedback, rating = EXCLUDED.rating, location = EXCLUDED.location, is_verified = EXCLUDED.is_verified, display_order = EXCLUDED.display_order;

-- 7. FAQs (8 rows)
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (1, 'What types of construction projects do you handle?', 'RG CONSTRUCTION handles premium residential construction (custom homes, independent villas, estates), commercial buildings (corporate offices, retail complexes), complete architectural remodeling and structural renovations, as well as turnkey development solutions.', 'Services', 1)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (2, 'How can I request a construction quotation?', 'You can request a free quotation directly through our online "Request a Quote" form, by using our interactive Project Cost Estimator, or by contacting our team via WhatsApp or phone. We will review your site details and arrange an initial technical consultation.', 'Quotations', 2)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (3, 'Can I discuss a customized house design?', 'Yes, customized design is one of our core specialties. Our architectural and engineering team works closely with you to understand your lifestyle, spatial priorities, aesthetic preferences, and budget to design a completely bespoke architectural blueprint.', 'Design', 3)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (4, 'Do you provide renovation services?', 'Yes. We offer comprehensive structural and interior renovation services. We conduct thorough structural evaluations, reinforce load-bearing elements where needed, replace outdated plumbing and electrical networks, and deliver contemporary architectural upgrades.', 'Services', 4)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (5, 'Can I monitor project progress remotely?', 'We provide structured weekly photographic and video progress reports, updated milestone schedules, and designated project managers who conduct scheduled video walk-throughs for out-of-town or overseas clients.', 'Process', 5)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (6, 'What information is needed for an initial estimate?', 'To prepare a realistic preliminary estimate, we typically require your plot or building location, approximate built-up area (in sq. ft. or sq. m.), preferred construction category (Standard, Premium, or Luxury specifications), and any architectural drawings or layout preferences you may have.', 'Quotations', 6)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (7, 'How is the project timeline determined?', 'Project timelines are determined during the planning and proposal phase based on building square footage, structural complexity, foundation requirements, soil conditions, and municipal clearance schedules. We establish milestone schedules with clear progress checkpoints.', 'Process', 7)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;
INSERT INTO public.faqs (id, question, answer, category, display_order)
VALUES (8, 'How can I contact RG CONSTRUCTION?', 'You can reach us through our verified phone line at +91 98765 43210, email us at contact@rgconstruction.com, connect instantly via our floating WhatsApp button, or visit our office during standard business hours.', 'Contact', 8)
ON CONFLICT (id) DO UPDATE SET question = EXCLUDED.question, answer = EXCLUDED.answer, category = EXCLUDED.category, display_order = EXCLUDED.display_order;

-- 8. Enquiries (1 rows)
INSERT INTO public.enquiries (id, ref_code, full_name, phone, email, project_location, project_type, plot_area, budget, expected_start_date, project_description, preferred_contact_method, status, admin_notes, created_at, updated_at)
VALUES (7, 'RG-2026-3709', 'sachidanand m', '+918943190233', 'sachidanandm14210@gmail.com', 'kozhikode', 'New House Construction', '2000', 'Not Yet Decided', 'Next 30–60 Days', 'I want to construct a modern, elegant, and durable residential building with a contemporary architectural style. The building should have a well-planned layout, spacious bedrooms, a comfortable living room, a modern kitchen, attached bathrooms, proper ventilation, and plenty of natural lighting. The design should include an attractive exterior elevation, a stylish entrance, a functional staircase, and sufficient parking space.

The building should be constructed using high-quality materials, a strong reinforced cement concrete (RCC) foundation, and a structurally safe framework suitable for the site conditions. I prefer a modern design that combines aesthetics, functionality, energy efficiency, and long-term durability. The project should include proper electrical wiring, plumbing, drainage, waterproofing, and rainwater management systems.

Please suggest the most suitable architectural design, floor plan, construction materials, and estimated budget based on the site dimensions and requirements. All construction work should follow applicable building regulations and safety standards.', 'Phone', 'New', '', '2026-10-30 16:08:32', '2026-10-30 16:08:32')
ON CONFLICT (ref_code) DO UPDATE SET status = EXCLUDED.status, admin_notes = EXCLUDED.admin_notes, updated_at = EXCLUDED.updated_at;

-- Reset ID sequences to the maximum existing ID
SELECT setval(pg_get_serial_sequence('public.admins', 'id'), COALESCE((SELECT MAX(id) FROM public.admins), 1));
SELECT setval(pg_get_serial_sequence('public.projects', 'id'), COALESCE((SELECT MAX(id) FROM public.projects), 1));
SELECT setval(pg_get_serial_sequence('public.services', 'id'), COALESCE((SELECT MAX(id) FROM public.services), 1));
SELECT setval(pg_get_serial_sequence('public.gallery', 'id'), COALESCE((SELECT MAX(id) FROM public.gallery), 1));
SELECT setval(pg_get_serial_sequence('public.testimonials', 'id'), COALESCE((SELECT MAX(id) FROM public.testimonials), 1));
SELECT setval(pg_get_serial_sequence('public.faqs', 'id'), COALESCE((SELECT MAX(id) FROM public.faqs), 1));
SELECT setval(pg_get_serial_sequence('public.enquiries', 'id'), COALESCE((SELECT MAX(id) FROM public.enquiries), 1));

COMMIT;
