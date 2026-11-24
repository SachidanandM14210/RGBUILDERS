import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { initDatabase, db } from './db';
import authRoutes from './routes/auth';
import enquiryRoutes from './routes/enquiries';
import projectRoutes from './routes/projects';
import serviceRoutes from './routes/services';
import faqRoutes from './routes/faqs';
import testimonialRoutes from './routes/testimonials';
import companyRoutes from './routes/company';
import galleryRoutes from './routes/gallery';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure /api responses are never cached by browsers or CDNs
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Static uploads directory
app.use('/uploads', express.static(path.resolve(process.cwd(), 'public', 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint with database status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'RG BUILDERS ENGINEERS AND CONTRACTORS Core API',
    database: db.isPostgres ? 'PostgreSQL (Cloud Database)' : 'SQLite (Local Database)',
    timestamp: new Date().toISOString()
  });
});

// In production, serve frontend from 'dist' if available
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start Express Server & initialize database
async function startServer() {
  await initDatabase();

  if (!process.env.VERCEL) {
    app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`🏗️ RG BUILDERS ENGINEERS AND CONTRACTORS Backend Server Running`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`📊 Health: http://localhost:${PORT}/api/health`);
      console.log(`🗄️ Database: ${db.isPostgres ? 'PostgreSQL (Cloud)' : 'SQLite (Local)'}`);
      console.log(`=========================================`);
    });
  }
}

startServer().catch((err) => {
  console.error('Fatal Server Boot Error:', err);
});

export default app;
