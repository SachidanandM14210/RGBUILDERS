import { db, initDatabase } from './db';
import request from 'supertest';
import app from './index';

async function runTests() {
  console.log('🧪 Starting End-to-End Synchronization & API Test Suite...\n');

  await initDatabase();

  // 1. Health Check
  const healthRes = await request(app).get('/api/health');
  console.log(`[TEST 1] Health Check: Status ${healthRes.status}, Database: ${healthRes.body.database}`);
  if (healthRes.status !== 200 || healthRes.body.status !== 'online') {
    throw new Error('Health check failed');
  }

  // 2. Admin Authentication
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ username: 'admin', password: 'Admin@RG2026!' });
  console.log(`[TEST 2] Admin Login: Status ${loginRes.status}, Token received: ${Boolean(loginRes.body.token)}`);
  if (!loginRes.body.token) throw new Error('Admin login failed');
  const token = loginRes.body.token;

  // 3. Add Project through Admin
  const testProjectPayload = {
    title: 'Automated Sync Landmark Test Tower',
    category: 'Commercial',
    location: 'Sector 55, Cyber Horizon',
    client: 'Apex Tech Conglomerate',
    completionYear: '2026',
    area: '150,000 sq.ft.',
    status: 'Under Construction (Live Site)',
    summary: 'A 15-story state of the art glass curtain-wall corporate campus with high efficiency structural framing.',
    description: 'Detailed civil engineering project with post-tensioned slabs and sustainable seismic-resistant design.',
    coverImage: '/images/commercial.jpg',
    featured: 1
  };

  const createProjRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send(testProjectPayload);
  console.log(`[TEST 3] Create Project: Status ${createProjRes.status}, Created ID: ${createProjRes.body.project?.id}`);
  const createdProjectId = createProjRes.body.project?.id;
  const createdProjectSlug = createProjRes.body.project?.slug;
  if (!createdProjectId) throw new Error('Project creation failed');

  // 4. Verify Project appears on Public API
  const publicProjRes = await request(app).get('/api/projects');
  const foundInPublic = publicProjRes.body.projects.find((p: any) => p.id === createdProjectId);
  console.log(`[TEST 4] Public Website Sync: Found created project in public list: ${Boolean(foundInPublic)} (${foundInPublic?.title})`);
  if (!foundInPublic) throw new Error('New project did not appear on public website API');

  // 5. Edit Project through Admin
  const updatedTitle = 'Automated Sync Landmark Test Tower (REVISED ARCHITECTURE)';
  const editProjRes = await request(app)
    .put(`/api/projects/${createdProjectId}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ ...testProjectPayload, title: updatedTitle });
  console.log(`[TEST 5] Edit Project: Status ${editProjRes.status}`);

  // 6. Verify Public Website Displays Updated Information
  const publicUpdatedRes = await request(app).get(`/api/projects/${createdProjectSlug}`);
  console.log(`[TEST 6] Public Website Sync (Updated): Retrieved title: "${publicUpdatedRes.body.project?.title}"`);
  if (publicUpdatedRes.body.project?.title !== updatedTitle) {
    throw new Error('Public website did not reflect updated project title');
  }

  // 7. Add Office Gallery Photo through Admin
  const testGalleryPayload = {
    title: 'Senior Civil Engineers Blueprint Analysis Room',
    category: 'Workspaces',
    description: 'Drafting desks with structural calculation workstations.',
    imageUrl: '/images/site.jpg',
    displayOrder: 99,
    featured: 1
  };

  const createGalRes = await request(app)
    .post('/api/gallery')
    .set('Authorization', `Bearer ${token}`)
    .send(testGalleryPayload);
  console.log(`[TEST 7] Create Gallery Item: Status ${createGalRes.status}, ID: ${createGalRes.body.item?.id}`);
  const createdGalleryId = createGalRes.body.item?.id;

  // 8. Verify Gallery appears on Public Website
  const publicGalRes = await request(app).get('/api/gallery');
  const foundInGallery = publicGalRes.body.gallery.find((g: any) => g.id === createdGalleryId);
  console.log(`[TEST 8] Public Gallery Sync: Found new office photo in public gallery: ${Boolean(foundInGallery)}`);
  if (!foundInGallery) throw new Error('Gallery item did not appear on public website API');

  // 9. Delete Project through Admin
  const deleteProjRes = await request(app)
    .delete(`/api/projects/${createdProjectId}`)
    .set('Authorization', `Bearer ${token}`);
  console.log(`[TEST 9] Delete Project: Status ${deleteProjRes.status}`);

  // 10. Verify Project Disappears from Public Website
  const publicAfterDelete = await request(app).get('/api/projects');
  const stillExists = publicAfterDelete.body.projects.some((p: any) => p.id === createdProjectId);
  console.log(`[TEST 10] Public Website Sync (Delete): Project removed from public list: ${!stillExists}`);
  if (stillExists) throw new Error('Deleted project still appears on public website');

  // 11. Delete Gallery Item through Admin
  const deleteGalRes = await request(app)
    .delete(`/api/gallery/${createdGalleryId}`)
    .set('Authorization', `Bearer ${token}`);
  console.log(`[TEST 11] Delete Gallery Item: Status ${deleteGalRes.status}`);

  console.log('\n=========================================');
  console.log('✅ ALL SYNCHRONIZATION TESTS PASSED PERFECTLY!');
  console.log('=========================================');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\n❌ Test failure:', err);
  process.exit(1);
});

