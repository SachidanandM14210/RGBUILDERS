import Database from 'better-sqlite3';
import { Pool, PoolConfig } from 'pg';
import path from 'path';
import bcrypt from 'bcryptjs';
import fs from 'fs';

const databaseUrl = (
  process.env.DATABASE_URL ||
  process.env.SUPABASE_DB_URL ||
  process.env.SUPABASE_DATABASE_URL ||
  ''
).trim();
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY);

// SQLite Setup (Local Dev or Non-Postgres Environment)
const sqlitePath = isServerless
  ? path.resolve('/tmp', 'rg_construction.sqlite')
  : path.resolve(process.cwd(), 'server', 'rg_construction.sqlite');

const sqliteDir = path.dirname(sqlitePath);
if (!fs.existsSync(sqliteDir)) {
  fs.mkdirSync(sqliteDir, { recursive: true });
}

let sqliteDb: Database.Database | null = null;
let pgPool: Pool | null = null;

if (databaseUrl) {
  // PostgreSQL Configuration (Supabase / Neon / Render Postgres)
  const isLocalPg = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');
  const poolConfig: PoolConfig = {
    connectionString: databaseUrl,
    ssl: isLocalPg ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };
  pgPool = new Pool(poolConfig);
  console.log('📦 Database Mode: PostgreSQL Cloud Database (Supabase / DATABASE_URL configured)');
} else {
  // SQLite Local Database
  sqliteDb = new Database(sqlitePath);
  sqliteDb.pragma('journal_mode = WAL');
  console.log(`📦 Database Mode: Local SQLite (${sqlitePath})`);
}

// Convert SQLite ? parameter placeholders to PostgreSQL $1, $2, $3...
function convertPlaceholders(sql: string): string {
  let index = 1;
  return sql.replace(/\?/g, () => `$${index++}`);
}

// Normalize PostgreSQL lowercase column names to camelCase for TypeScript interface consistency
function normalizeRow(row: any): any {
  if (!row || typeof row !== 'object') return row;
  const mapped: any = { ...row };
  if ('coverimage' in row && !('coverImage' in row)) mapped.coverImage = row.coverimage;
  if ('galleryimages' in row && !('galleryImages' in row)) mapped.galleryImages = row.galleryimages;
  if ('completionyear' in row && !('completionYear' in row)) mapped.completionYear = row.completionyear;
  if ('designconcept' in row && !('designConcept' in row)) mapped.designConcept = row.designconcept;
  if ('createdat' in row && !('createdAt' in row)) mapped.createdAt = row.createdat;
  if ('updatedat' in row && !('updatedAt' in row)) mapped.updatedAt = row.updatedat;
  if ('shortdesc' in row && !('shortDesc' in row)) mapped.shortDesc = row.shortdesc;
  if ('fulldesc' in row && !('fullDesc' in row)) mapped.fullDesc = row.fulldesc;
  if ('iconname' in row && !('iconName' in row)) mapped.iconName = row.iconname;
  if ('processsteps' in row && !('processSteps' in row)) mapped.processSteps = row.processsteps;
  if ('clientname' in row && !('clientName' in row)) mapped.clientName = row.clientname;
  if ('projecttype' in row && !('projectType' in row)) mapped.projectType = row.projecttype;
  if ('isverified' in row && !('isVerified' in row)) mapped.isVerified = row.isverified;
  if ('displayorder' in row && !('displayOrder' in row)) mapped.displayOrder = row.displayorder;
  if ('refcode' in row && !('refCode' in row)) mapped.refCode = row.refcode;
  if ('fullname' in row && !('fullName' in row)) mapped.fullName = row.fullname;
  if ('projectlocation' in row && !('projectLocation' in row)) mapped.projectLocation = row.projectlocation;
  if ('plotarea' in row && !('plotArea' in row)) mapped.plotArea = row.plotarea;
  if ('expectedstartdate' in row && !('expectedStartDate' in row)) mapped.expectedStartDate = row.expectedstartdate;
  if ('projectdescription' in row && !('projectDescription' in row)) mapped.projectDescription = row.projectdescription;
  if ('preferredcontactmethod' in row && !('preferredContactMethod' in row)) mapped.preferredContactMethod = row.preferredcontactmethod;
  if ('adminnotes' in row && !('adminNotes' in row)) mapped.adminNotes = row.adminnotes;
  if ('imageurl' in row && !('imageUrl' in row)) mapped.imageUrl = row.imageurl;
  if ('passwordhash' in row && !('passwordHash' in row)) mapped.passwordHash = row.passwordhash;
  return mapped;
}

export const db = {
  isPostgres: Boolean(pgPool),

  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    if (pgPool) {
      const pgSql = convertPlaceholders(sql);
      const result = await pgPool.query(pgSql, params);
      return result.rows.map(normalizeRow) as T[];
    } else if (sqliteDb) {
      const stmt = sqliteDb.prepare(sql);
      return stmt.all(...params) as T[];
    }
    throw new Error('No database connected');
  },

  async queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    if (pgPool) {
      const pgSql = convertPlaceholders(sql);
      const result = await pgPool.query(pgSql, params);
      return result.rows[0] ? (normalizeRow(result.rows[0]) as T) : null;
    } else if (sqliteDb) {
      const stmt = sqliteDb.prepare(sql);
      return (stmt.get(...params) as T) || null;
    }
    throw new Error('No database connected');
  },

  async execute(sql: string, params: any[] = []): Promise<{ lastInsertRowid?: number | string; changes: number }> {
    if (pgPool) {
      let pgSql = convertPlaceholders(sql);
      const isInsert = /^\s*INSERT\s+INTO/i.test(sql);
      const hasReturning = /RETURNING/i.test(sql);

      if (isInsert && !hasReturning) {
        pgSql += ' RETURNING id';
      }

      const result = await pgPool.query(pgSql, params);
      const lastInsertRowid = result.rows[0]?.id;
      return {
        lastInsertRowid,
        changes: result.rowCount ?? 0,
      };
    } else if (sqliteDb) {
      const stmt = sqliteDb.prepare(sql);
      const info = stmt.run(...params);
      return {
        lastInsertRowid: info.lastInsertRowid,
        changes: info.changes,
      };
    }
    throw new Error('No database connected');
  },

  async exec(sql: string): Promise<void> {
    if (pgPool) {
      await pgPool.query(sql);
    } else if (sqliteDb) {
      sqliteDb.exec(sql);
    }
  },
};

// Database Initialization & Seeding
export async function initDatabase(): Promise<void> {
  try {
    if (pgPool) {
      await initPostgres();
    } else if (sqliteDb) {
      await initSqlite();
    }
    console.log('✔ Central database tables initialized and verified.');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

async function initPostgres(): Promise<void> {
  // Admins
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      name VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'admin',
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Enquiries
  await db.exec(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id SERIAL PRIMARY KEY,
      refCode VARCHAR(100) UNIQUE NOT NULL,
      fullName VARCHAR(255) NOT NULL,
      phone VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      projectLocation VARCHAR(255) NOT NULL,
      projectType VARCHAR(100) NOT NULL,
      plotArea VARCHAR(100),
      budget VARCHAR(100),
      expectedStartDate VARCHAR(100),
      projectDescription TEXT NOT NULL,
      preferredContactMethod VARCHAR(50) DEFAULT 'Phone',
      status VARCHAR(50) DEFAULT 'New',
      adminNotes TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Projects
  await db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(255) UNIQUE NOT NULL,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      location VARCHAR(255) NOT NULL,
      client VARCHAR(255),
      completionYear VARCHAR(100),
      area VARCHAR(100),
      status VARCHAR(100) NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      designConcept TEXT,
      scope TEXT,
      materials TEXT,
      coverImage TEXT NOT NULL,
      galleryImages TEXT,
      featured INTEGER DEFAULT 0,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Services
  await db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(255) UNIQUE NOT NULL,
      title VARCHAR(255) NOT NULL,
      shortDesc TEXT NOT NULL,
      fullDesc TEXT NOT NULL,
      iconName VARCHAR(100) NOT NULL,
      image TEXT NOT NULL,
      features TEXT,
      processSteps TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Testimonials
  await db.exec(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id SERIAL PRIMARY KEY,
      clientName VARCHAR(255) NOT NULL,
      projectType VARCHAR(255) NOT NULL,
      feedback TEXT NOT NULL,
      rating INTEGER DEFAULT 5,
      location VARCHAR(255),
      isVerified INTEGER DEFAULT 0,
      displayOrder INTEGER DEFAULT 1,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // FAQs
  await db.exec(`
    CREATE TABLE IF NOT EXISTS faqs (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category VARCHAR(100) DEFAULT 'General',
      displayOrder INTEGER DEFAULT 1
    );
  `);

  // Company Settings
  await db.exec(`
    CREATE TABLE IF NOT EXISTS company_settings (
      key VARCHAR(255) PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Gallery
  await db.exec(`
    CREATE TABLE IF NOT EXISTS gallery (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) DEFAULT 'Office',
      description TEXT,
      imageUrl TEXT NOT NULL,
      displayOrder INTEGER DEFAULT 0,
      featured INTEGER DEFAULT 0,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await seedData();
}

async function initSqlite(): Promise<void> {
  // Admins
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Enquiries
  await db.exec(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      refCode TEXT UNIQUE NOT NULL,
      fullName TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      projectLocation TEXT NOT NULL,
      projectType TEXT NOT NULL,
      plotArea TEXT,
      budget TEXT,
      expectedStartDate TEXT,
      projectDescription TEXT NOT NULL,
      preferredContactMethod TEXT DEFAULT 'Phone',
      status TEXT DEFAULT 'New',
      adminNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Projects
  await db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      client TEXT,
      completionYear TEXT,
      area TEXT,
      status TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      designConcept TEXT,
      scope TEXT,
      materials TEXT,
      coverImage TEXT NOT NULL,
      galleryImages TEXT,
      featured INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Services
  await db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      shortDesc TEXT NOT NULL,
      fullDesc TEXT NOT NULL,
      iconName TEXT NOT NULL,
      image TEXT NOT NULL,
      features TEXT,
      processSteps TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Testimonials
  await db.exec(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clientName TEXT NOT NULL,
      projectType TEXT NOT NULL,
      feedback TEXT NOT NULL,
      rating INTEGER DEFAULT 5,
      location TEXT,
      isVerified INTEGER DEFAULT 0,
      displayOrder INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // FAQs
  await db.exec(`
    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      displayOrder INTEGER DEFAULT 1
    );
  `);

  // Company Settings
  await db.exec(`
    CREATE TABLE IF NOT EXISTS company_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Gallery
  await db.exec(`
    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT DEFAULT 'Office',
      description TEXT,
      imageUrl TEXT NOT NULL,
      displayOrder INTEGER DEFAULT 0,
      featured INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await seedData();
}

async function seedData(): Promise<void> {
  // 1. Seed Admin
  const adminCheck = await db.queryOne('SELECT id FROM admins WHERE username = ?', ['admin']);
  if (!adminCheck) {
    const passwordHash = bcrypt.hashSync('Admin@RG2026!', 10);
    await db.execute(
      'INSERT INTO admins (username, passwordHash, name, role) VALUES (?, ?, ?, ?)',
      ['admin', passwordHash, 'RG Executive Admin', 'superadmin']
    );
    console.log('✔ Master Admin account initialized: admin');
  }

  // 2. Seed Company Settings & About Content
  const defaultSettings: Record<string, string> = {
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

  for (const [key, value] of Object.entries(defaultSettings)) {
    await db.execute(
      'INSERT INTO company_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING',
      [key, value]
    );
  }
  console.log('✔ Company profile, contact settings & dynamic about content verified in database.');

  // 3. Seed Projects
  const projectCount = await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM projects');
  if (Number(projectCount?.count ?? 0) === 0) {
    const initialProjects = [
      {
        slug: 'horizon-luxury-villa',
        title: 'The Horizon Cantilever Villa',
        category: 'Villas',
        location: 'Coastal Ridge, Bay District',
        client: 'Private Client',
        completionYear: '2025',
        area: '6,400 sq.ft.',
        status: 'Completed (Demonstration Model)',
        summary: 'A breathtaking contemporary residence blending board-formed concrete, cantilevered terraces, and expansive glass overlooking the water.',
        description: 'Engineered on an undulating topography, The Horizon Cantilever Villa demonstrates modern architectural restraint and structural daring. Featuring dramatic post-tensioned slabs that float effortlessly over an infinity pool, the design seamlessly merges interior living spaces with coastal landscape.',
        designConcept: 'Biophilic minimalism prioritizing natural cross-ventilation, panoramic water views, and seamless indoor-outdoor transitions.',
        scope: 'Turnkey architectural planning, structural engineering, civil construction, landscape integration, and luxury interior finishing.',
        materials: 'Board-formed exposed concrete, thermal-break double glazing, natural slate masonry, sustainable teak wood accents, floating travertine stairs.',
        coverImage: '/images/hero.jpg',
        galleryImages: JSON.stringify(['/images/hero.jpg', '/images/residence.jpg', '/images/renovation.jpg']),
        featured: 1
      },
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
        description: 'An advanced architectural design study combining computational modeling, CNC timber milling, and passive shade geometry. Developed using parametric algorithms to optimize solar shielding while maintaining structural elegance.',
        designConcept: 'Biomimicry and computational geometry translated into sustainable timber architecture.',
        scope: 'Parametric 3D modeling, structural stress simulation, digital fabrication prototyping, and architectural construction documentation.',
        materials: 'Curved cross-laminated timber (CLT), recyclable steel connectors, micro-perforated acoustic skins.',
        coverImage: '/images/architecture.jpg',
        galleryImages: JSON.stringify(['/images/architecture.jpg', '/images/hero.jpg']),
        featured: 1
      }
    ];

    for (const p of initialProjects) {
      await db.execute(`
        INSERT INTO projects (
          slug, title, category, location, client, completionYear,
          area, status, summary, description, designConcept, scope,
          materials, coverImage, galleryImages, featured
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        p.slug, p.title, p.category, p.location, p.client, p.completionYear,
        p.area, p.status, p.summary, p.description, p.designConcept, p.scope,
        p.materials, p.coverImage, p.galleryImages, p.featured
      ]);
    }
    console.log('✔ Initial project portfolio models seeded.');
  }

  // 4. Seed Services
  const serviceCount = await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM services');
  if (Number(serviceCount?.count ?? 0) === 0) {
    const initialServices = [
      {
        slug: 'residential-construction',
        title: 'Residential Construction',
        shortDesc: 'Custom luxury homes, contemporary independent residences, and bespoke villas engineered with uncompromising structural integrity.',
        fullDesc: 'At RG BUILDERS ENGINEERS AND CONTRACTORS, residential construction is an art form. We engineer homes that stand as private landmarks, balancing modern aesthetics with enduring comfort. From deep foundation engineering to artisanal finishing, we handle every square foot with precision craftsmanship.',
        iconName: 'Home',
        image: '/images/residence.jpg',
        features: JSON.stringify([
          'Bespoke architectural layout customization',
          'High-grade earthquake-resistant RCC structure',
          'Premium thermal and acoustic insulation',
          'Smart home electrical & plumbing infrastructure',
          'Transparent milestone-based progress tracking'
        ]),
        processSteps: JSON.stringify([
          'Site topographical survey and soil load analysis',
          'Architectural 3D modeling & structural blue-printing',
          'Substructure piling, foundation & waterproofing',
          'Superstructure framing & masonry execution',
          'Artisanal finishing & rigorous quality handover'
        ])
      },
      {
        slug: 'commercial-construction',
        title: 'Commercial Construction',
        shortDesc: 'High-performance office complexes, modern retail hubs, and institutional spaces engineered for operational efficiency and prestige.',
        fullDesc: 'We construct commercial buildings that enhance brand prestige and optimize operational workflows. Our commercial projects combine advanced structural engineering with energy-efficient building envelopes and flexible open-span floor plates.',
        iconName: 'Building2',
        image: '/images/commercial.jpg',
        features: JSON.stringify([
          'Large clear-span structural engineering',
          'Advanced facade curtain walls and solar shading',
          'High-capacity MEP integration',
          'Fire safety, accessibility, and emergency compliance',
          'Rigorous on-site safety management protocols'
        ]),
        processSteps: JSON.stringify([
          'Commercial feasibility and site logistics planning',
          'Statutory compliance and structural approval',
          'Heavy civil foundation and structural framing',
          'Building envelope, curtain walls & glazing',
          'Interior fit-out coordination & occupancy certification'
        ])
      },
      {
        slug: 'architectural-design',
        title: 'Architectural Design',
        shortDesc: 'Comprehensive space planning, 3D conceptual modeling, and technical construction drawings tailored to your lifestyle and site context.',
        fullDesc: 'Our architectural team creates buildings that respond harmoniously to their natural surroundings and functional needs. We integrate parametric design tools, natural lighting studies, and computational airflow modeling into our blueprints.',
        iconName: 'Compass',
        image: '/images/architecture.jpg',
        features: JSON.stringify([
          'Conceptual space planning & circulation studies',
          'Photorealistic 3D rendering and VR walkthroughs',
          'Detailed structural and civil working drawings',
          'Passive solar and natural ventilation modeling',
          'Material selection and specification palettes'
        ]),
        processSteps: JSON.stringify([
          'Client vision discovery & spatial requirement mapping',
          'Site microclimate & sun-path analysis',
          'Conceptual schematics & massing models',
          'Design refinement & 3D client presentation',
          'Comprehensive construction documentation release'
        ])
      },
      {
        slug: 'renovation-remodeling',
        title: 'Renovation and Remodeling',
        shortDesc: 'Transformative structural modernization, interior remodeling, and architectural upgrades that breathe new life into existing spaces.',
        fullDesc: 'We specialize in complex structural renovations that elevate existing properties into modern masterpieces. From removing load-bearing walls with steel beams to complete interior redesigns, we preserve historical character while delivering contemporary luxury.',
        iconName: 'Hammer',
        image: '/images/renovation.jpg',
        features: JSON.stringify([
          'Structural stability assessment & wall removal',
          'Complete interior layout reconfiguration',
          'Plumbing, wiring, and HVAC modernization',
          'Architectural ceiling, lighting & millwork upgrades',
          'Clean, low-disruption construction protocols'
        ]),
        processSteps: JSON.stringify([
          'Structural audit and laser scan of existing spaces',
          'Architectural redesign & structural reinforcement plans',
          'Protective isolation & controlled demolition',
          'Structural alterations and MEP retrofitting',
          'Fine architectural finishing and thorough cleaning'
        ])
      },
      {
        slug: 'project-management',
        title: 'Project Management & Oversight',
        shortDesc: 'Independent construction supervision, rigorous quality audits, contractor coordination, and timeline enforcement.',
        fullDesc: 'Construction excellence requires uncompromising oversight. Our project management team acts as your trusted advocate on the ground, supervising material quality, verifying adherence to blueprints, managing schedules, and preventing budget overruns.',
        iconName: 'ClipboardCheck',
        image: '/images/site.jpg',
        features: JSON.stringify([
          'Daily on-site supervision and progress reporting',
          'Independent material laboratory test verification',
          'Critical-path schedule management (Gantt tracking)',
          'Subcontractor coordination and quality verification',
          'Cost monitoring and transparent invoice auditing'
        ]),
        processSteps: JSON.stringify([
          'Detailed project scheduling and milestone definition',
          'Contractor alignment & material benchmark setting',
          'Daily site logs and weekly digital progress audits',
          'Continuous quality inspections & slump/cube testing',
          'Defect liability verification & project close-out'
        ])
      },
      {
        slug: 'turnkey-construction',
        title: 'Turnkey Construction Solutions',
        shortDesc: 'End-to-end single-point accountability from raw land evaluation to final key handover, delivering peace of mind.',
        fullDesc: 'Our Turnkey Construction model takes complete responsibility for your project from the ground up. You enjoy a single point of contact, fixed milestone agreements, clear timelines, and flawless execution without the stress of managing dozens of individual contractors.',
        iconName: 'KeyRound',
        image: '/images/hero.jpg',
        features: JSON.stringify([
          'Single-point accountability from design to handover',
          'Fixed-scope milestone contracts with zero surprises',
          'Comprehensive material procurement from certified vendors',
          'Full statutory clearance and liaison support',
          'Post-handover warranty and maintenance support'
        ]),
        processSteps: JSON.stringify([
          'Initial feasibility, budget alignment & master contract',
          'Integrated design development and authority approvals',
          'Complete civil, structural, and architectural execution',
          'Interior fit-out, joinery, and landscape completion',
          'Comprehensive testing, commissioning, and key handover'
        ])
      }
    ];

    for (const s of initialServices) {
      await db.execute(`
        INSERT INTO services (slug, title, shortDesc, fullDesc, iconName, image, features, processSteps)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [s.slug, s.title, s.shortDesc, s.fullDesc, s.iconName, s.image, s.features, s.processSteps]);
    }
  }

  // 5. Seed FAQs
  const faqCount = await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM faqs');
  if (Number(faqCount?.count ?? 0) === 0) {
    const initialFaqs = [
      {
        question: 'What types of construction projects do you handle?',
        answer: 'RG BUILDERS ENGINEERS AND CONTRACTORS handles premium residential construction (custom homes, independent villas, estates), commercial buildings (corporate offices, retail complexes), complete architectural remodeling and structural renovations, as well as turnkey development solutions.',
        category: 'Services',
        displayOrder: 1
      },
      {
        question: 'How can I request a construction quotation?',
        answer: 'You can request a free quotation directly through our online "Request a Quote" form, by using our interactive Project Cost Estimator, or by contacting our team via WhatsApp or phone. We will review your site details and arrange an initial technical consultation.',
        category: 'Quotations',
        displayOrder: 2
      },
      {
        question: 'Can I discuss a customized house design?',
        answer: 'Yes, customized design is one of our core specialties. Our architectural and engineering team works closely with you to understand your lifestyle, spatial priorities, aesthetic preferences, and budget to design a completely bespoke architectural blueprint.',
        category: 'Design',
        displayOrder: 3
      },
      {
        question: 'Do you provide renovation services?',
        answer: 'Yes. We offer comprehensive structural and interior renovation services. We conduct thorough structural evaluations, reinforce load-bearing elements where needed, replace outdated plumbing and electrical networks, and deliver contemporary architectural upgrades.',
        category: 'Services',
        displayOrder: 4
      },
      {
        question: 'Can I monitor project progress remotely?',
        answer: 'We provide structured weekly photographic and video progress reports, updated milestone schedules, and designated project managers who conduct scheduled video walk-throughs for out-of-town or overseas clients.',
        category: 'Process',
        displayOrder: 5
      },
      {
        question: 'What information is needed for an initial estimate?',
        answer: 'To prepare a realistic preliminary estimate, we typically require your plot or building location, approximate built-up area (in sq. ft. or sq. m.), preferred construction category (Standard, Premium, or Luxury specifications), and any architectural drawings or layout preferences you may have.',
        category: 'Quotations',
        displayOrder: 6
      },
      {
        question: 'How is the project timeline determined?',
        answer: 'Project timelines are determined during the planning and proposal phase based on building square footage, structural complexity, foundation requirements, soil conditions, and municipal clearance schedules. We establish milestone schedules with clear progress checkpoints.',
        category: 'Process',
        displayOrder: 7
      },
      {
        question: 'How can I contact RG BUILDERS ENGINEERS AND CONTRACTORS?',
        answer: 'You can reach us through our verified phone line at +91 98765 43210, email us at contact@rgconstruction.com, connect instantly via our floating WhatsApp button, or visit our office during standard business hours.',
        category: 'Contact',
        displayOrder: 8
      }
    ];

    for (const f of initialFaqs) {
      await db.execute('INSERT INTO faqs (question, answer, category, displayOrder) VALUES (?, ?, ?, ?)', [
        f.question, f.answer, f.category, f.displayOrder
      ]);
    }
  }

  // 6. Seed Testimonials
  const testimonialCount = await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM testimonials');
  if (Number(testimonialCount?.count ?? 0) === 0) {
    const initialTestimonials = [
      {
        clientName: 'Demonstration Client — Residential Villa',
        projectType: 'Turnkey Luxury Villa',
        feedback: 'RG BUILDERS ENGINEERS AND CONTRACTORS demonstrated exceptional transparency from soil testing to final handover. The structural finish and cantilevered terraces exceeded our highest expectations.',
        rating: 5,
        location: 'Bay District',
        isVerified: 0,
        displayOrder: 1
      },
      {
        clientName: 'Demonstration Client — Commercial HQ',
        projectType: 'Commercial Corporate Building',
        feedback: 'The team managed complex curved glass engineering and structural steel framing ahead of schedule with zero safety incidents. True architectural craftsmanship.',
        rating: 5,
        location: 'Metro City CBD',
        isVerified: 0,
        displayOrder: 2
      },
      {
        clientName: 'Demonstration Client — Penthouse Remodel',
        projectType: 'Architectural Renovation',
        feedback: 'Transforming an older duplex into a light-flooded modern home required serious structural ingenuity. RG Builders Engineers and Contractors delivered seamless execution with flawless woodwork.',
        rating: 5,
        location: 'Highland Heights',
        isVerified: 0,
        displayOrder: 3
      }
    ];

    for (const t of initialTestimonials) {
      await db.execute(`
        INSERT INTO testimonials (clientName, projectType, feedback, rating, location, isVerified, displayOrder)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [t.clientName, t.projectType, t.feedback, t.rating, t.location, t.isVerified, t.displayOrder]);
    }
  }

  // 7. Seed Gallery
  const galleryCount = await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM gallery');
  if (Number(galleryCount?.count ?? 0) === 0) {
    const initialGallery = [
      {
        title: 'RG Architectural Design & Engineering Studio',
        category: 'Design Studio',
        description: 'Our central studio where building plans, structural schematics, and 3D architectural models are designed.',
        imageUrl: '/images/architecture.jpg',
        displayOrder: 1,
        featured: 1
      },
      {
        title: 'Executive Client Consultation Chamber',
        category: 'Consultation Rooms',
        description: 'Comfortable consultation space for discussing custom residential layouts, BOQ estimates, and project timelines.',
        imageUrl: '/images/renovation.jpg',
        displayOrder: 2,
        featured: 1
      },
      {
        title: 'Senior Civil Engineers Drafting & Project Management',
        category: 'Workspaces',
        description: 'Our structural engineering team reviewing slab reinforcement, structural analysis, and compliance.',
        imageUrl: '/images/site.jpg',
        displayOrder: 3,
        featured: 1
      },
      {
        title: 'Corporate Headquarters Reception & Welcome Lounge',
        category: 'Reception',
        description: 'Modern, professional reception area welcoming homeowners, entrepreneurs, and architectural clients.',
        imageUrl: '/images/hero.jpg',
        displayOrder: 4,
        featured: 1
      },
      {
        title: 'Executive Blueprint Conference Suite',
        category: 'Conference',
        description: 'Dedicated presentation facility for high-level commercial project reviews and material sample selections.',
        imageUrl: '/images/commercial.jpg',
        displayOrder: 5,
        featured: 1
      },
      {
        title: 'Material Specification & Finishes Display Room',
        category: 'Sample Room',
        description: 'Showroom display showcasing certified rebar grades, Italian marble samples, and acoustic glazing.',
        imageUrl: '/images/residence.jpg',
        displayOrder: 6,
        featured: 1
      }
    ];

    for (const g of initialGallery) {
      await db.execute(`
        INSERT INTO gallery (title, category, description, imageUrl, displayOrder, featured)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [g.title, g.category, g.description, g.imageUrl, g.displayOrder, g.featured]);
    }
    console.log('✔ Office Showcase gallery items seeded.');
  }
}
