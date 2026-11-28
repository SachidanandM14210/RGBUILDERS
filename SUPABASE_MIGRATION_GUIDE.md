# RG BUILDERS ENGINEERS AND CONTRACTORS
## Complete Supabase Cloud PostgreSQL Migration Guide

This document provides exact, step-by-step instructions for completing the migration from your local SQLite database to your cloud-hosted **Supabase PostgreSQL** database.

---

### Step 1: Create a Free Supabase Project (Takes 2 Minutes)
1. Go to [https://supabase.com](https://supabase.com) and sign in (or sign up with GitHub).
2. Click **New Project**.
3. Fill in the project details:
   - **Name**: `RG Builders Cloud Database`
   - **Database Password**: Set a strong password (save this securely).
   - **Region**: Choose a region closest to your audience (e.g., *South Asia (Mumbai)* or *Southeast Asia (Singapore)*).
4. Click **Create new project** and wait ~1 minute for provisioning.

---

### Step 2: One-Click Database Schema & Data Migration
All tables, relationships, indexes, Row Level Security (RLS) policies, and existing SQLite records have been compiled into a single master script:
📁 **[`supabase/complete_migration.sql`](file:///c:/Users/sachi/Desktop/rg%20constructions/supabase/complete_migration.sql)**

To execute it:
1. In your Supabase Dashboard, click on **SQL Editor** in the left sidebar (icon with `>_`).
2. Click **New query**.
3. Open the file [`supabase/complete_migration.sql`](file:///c:/Users/sachi/Desktop/rg%20constructions/supabase/complete_migration.sql) in your code editor, copy the entire content, and paste it into the Supabase SQL Editor.
4. Click the green **Run** button (or press `Ctrl + Enter`).
5. You will see `Success. No rows returned` (or statements completed).

#### What this script automatically creates:
- ✅ **All 8 Tables**: `admins`, `company_settings`, `projects`, `services`, `testimonials`, `faqs`, `gallery`, `enquiries`.
- ✅ **Full Data Migration**: All existing SQLite projects, office gallery locations, services, company settings, and admin accounts are inserted with IDs preserved.
- ✅ **Automatic Sequence Reset**: PostgreSQL identity counters are synchronized to allow future inserts without ID collisions.
- ✅ **Row Level Security (RLS)**:
  - **Public Read Access**: Visitors can view published projects, office gallery photos, services, testimonials, FAQs, and company info.
  - **Protected Enquiries**: Visitors can submit project quote requests and messages, but **cannot view** other people's submissions.
  - **Admin Control**: Only authenticated administrators or the backend service role have full write/edit/delete access.
- ✅ **Realtime Replication**: Instant live sync enabled across all public pages.
- ✅ **Admin Login Function**: Secure `admin_login` RPC using PostgreSQL `pgcrypto` bcrypt verification.

---

### Step 3: Configure Netlify Environment Variables
To connect your publicly hosted Netlify frontend to your Supabase Cloud Database:

1. In your Supabase Dashboard, go to **Project Settings** (gear icon) > **API**.
2. Find:
   - **Project URL** (e.g. `https://xyzprojectid.supabase.co`)
   - **anon / public key** (a long token starting with `eyJ...`)
3. Open your [Netlify Dashboard](https://app.netlify.com):
   - Navigate to your site > **Site configuration** (or **Site settings**) > **Environment variables**.
   - Add the following variables:
     | Key | Value | Description |
     |---|---|---|
     | `VITE_SUPABASE_URL` | `https://your-project-id.supabase.co` | Your Supabase Project URL |
     | `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Your Supabase Anon Public Key |
4. Click **Trigger deploy** > **Clear cache and deploy site** on Netlify.

---

### Step 4: (Optional) If Running the Node.js / Express Backend
If you are also hosting the Express backend separately (e.g. on Render, Railway, or Fly.io):
1. In Supabase Dashboard, go to **Project Settings** > **Database**.
2. Scroll to **Connection string** > Select **URI**.
3. Copy the connection string and add it to your backend environment variables as `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```
4. Restart your backend server. The backend will automatically output:
   `📦 Database Mode: PostgreSQL Cloud Database (Supabase / DATABASE_URL configured)`

---

### Step 5: Verification Checklist

1. **Public Website Verification**:
   - Open your hosted website.
   - Navigate to **Projects Portfolio** — landmark projects load directly from Supabase PostgreSQL.
   - Navigate to **Office Gallery** — office studio spaces load directly from Supabase PostgreSQL.
   - Navigate to **About Us** — real-time company statistics and philosophy load from Supabase `company_settings`.
2. **Quotation & Contact Submission Verification**:
   - Submit a quotation request via the **Get a Free Quote** page.
   - The enquiry is saved directly to the Supabase `enquiries` table in the cloud.
3. **Admin Dashboard Verification**:
   - Navigate to `/admin/login`.
   - Log in using your master credentials (`admin` / `Admin@RG2026!`).
   - Add, edit, or delete a project or office photo.
   - Verify that changes are saved immediately to the cloud database.
4. **Live Synchronization**:
   - With the public website open in one tab and the Admin Dashboard in another, edit a project title.
   - The public website updates automatically in real-time via Supabase Realtime subscriptions without requiring a page refresh or Netlify redeploy!

---

### SQLite Backup Notice
Your original SQLite database has been safely preserved:
- Active copy: [`server/rg_construction.sqlite`](file:///c:/Users/sachi/Desktop/rg%20constructions/server/rg_construction.sqlite)
- Dedicated backup copy: [`server/rg_construction.sqlite.backup_pre_supabase_migration`](file:///c:/Users/sachi/Desktop/rg%20constructions/server/rg_construction.sqlite.backup_pre_supabase_migration)
