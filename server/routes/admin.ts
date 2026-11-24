import { Router } from 'express';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';

const router = Router();

// Configure Cloudinary if environment variables are provided
const hasCloudinary = Boolean(
  process.env.CLOUDINARY_URL ||
  (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
);

if (hasCloudinary) {
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
  console.log('☁ Cloud Storage: Cloudinary is active for persistent image uploads.');
} else {
  console.log('📁 Local Storage: Local disk uploads active (/public/uploads).');
}

// Local uploads directory (fallback)
const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Use memory storage when Cloudinary is active, disk storage as local fallback
const storage = hasCloudinary
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, safeName);
      }
    });

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|avif|gif/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only valid image files (JPG, PNG, WEBP, AVIF, GIF) are allowed.'));
    }
  }
});

// Helper for Cloudinary stream upload
function uploadToCloudinary(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'rg_constructions',
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error('Cloudinary upload failed'));
        } else {
          resolve(result.secure_url);
        }
      }
    );
    uploadStream.end(buffer);
  });
}

// GET /api/admin/dashboard - High-level statistics
router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const totalEnquiries = Number((await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM enquiries'))?.count ?? 0);
    const newEnquiries = Number((await db.queryOne<{ count: number | string }>("SELECT count(*) as count FROM enquiries WHERE status = 'New'"))?.count ?? 0);
    const inProgressEnquiries = Number((await db.queryOne<{ count: number | string }>("SELECT count(*) as count FROM enquiries WHERE status = 'In Progress' OR status = 'Consultation Scheduled' OR status = 'Quotation Sent'"))?.count ?? 0);
    const completedEnquiries = Number((await db.queryOne<{ count: number | string }>("SELECT count(*) as count FROM enquiries WHERE status = 'Completed'"))?.count ?? 0);

    const totalProjects = Number((await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM projects'))?.count ?? 0);
    const totalServices = Number((await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM services'))?.count ?? 0);
    const totalFaqs = Number((await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM faqs'))?.count ?? 0);
    const totalGallery = Number((await db.queryOne<{ count: number | string }>('SELECT count(*) as count FROM gallery'))?.count ?? 0);

    const recentEnquiries = await db.query(`
      SELECT id, refCode, fullName, phone, email, projectType, budget, status, createdAt
      FROM enquiries
      ORDER BY id DESC
      LIMIT 5
    `);

    const statusBreakdown = await db.query(`
      SELECT status, count(*) as count
      FROM enquiries
      GROUP BY status
    `);

    res.json({
      success: true,
      stats: {
        totalEnquiries,
        newEnquiries,
        inProgressEnquiries,
        completedEnquiries,
        totalProjects,
        totalServices,
        totalFaqs,
        totalGallery,
      },
      statusBreakdown,
      recentEnquiries
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to compile dashboard statistics.' });
  }
});

// POST /api/admin/upload - Cloud / Persistent Image upload
router.post('/upload', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No image file uploaded.' });
      return;
    }

    if (hasCloudinary && req.file.buffer) {
      // Direct Cloudinary Cloud Upload
      const secureUrl = await uploadToCloudinary(req.file.buffer);
      res.json({
        success: true,
        message: 'Image uploaded to cloud storage successfully.',
        url: secureUrl,
        size: req.file.size
      });
      return;
    }

    // Local Disk Fallback
    const publicUrl = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      message: 'Image uploaded successfully.',
      url: publicUrl,
      fileName: req.file.filename,
      size: req.file.size
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    res.status(500).json({ success: false, message: error.message || 'File upload failed.' });
  }
});

export default router;
