import { Pool } from 'pg';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

async function runMigration() {
  const databaseUrl = process.env.DATABASE_URL?.trim() || process.env.SUPABASE_DB_URL?.trim();
  const supabaseUrl = process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  console.log('========================================================');
  console.log('🚀 RG BUILDERS ENGINEERS AND CONTRACTORS - SUPABASE MIGRATION');
  console.log('========================================================');

  const migrationSqlPath = path.resolve(process.cwd(), 'supabase', 'complete_migration.sql');
  if (!fs.existsSync(migrationSqlPath)) {
    throw new Error(`Migration SQL file not found at: ${migrationSqlPath}`);
  }
  const fullSql = fs.readFileSync(migrationSqlPath, 'utf-8');

  if (databaseUrl && (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://'))) {
    console.log('📡 Connecting via PostgreSQL direct connection (DATABASE_URL)...');
    const isLocalPg = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');
    const pool = new Pool({
      connectionString: databaseUrl,
      ssl: isLocalPg ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000,
    });

    try {
      const client = await pool.connect();
      console.log('✔ Connected to Supabase PostgreSQL database.');

      console.log('⏳ Executing complete migration script (tables, RLS, indexes, and records)...');
      await client.query(fullSql);
      console.log('✔ Migration SQL executed successfully.');

      // Verify row counts
      const tables = ['admins', 'company_settings', 'projects', 'services', 'testimonials', 'faqs', 'gallery', 'enquiries'];
      console.log('\n📊 Verifying Supabase PostgreSQL record counts:');
      for (const t of tables) {
        const res = await client.query(`SELECT count(*) as count FROM public.${t}`);
        console.log(`  - ${t}: ${res.rows[0].count} records`);
      }

      client.release();
      await pool.end();
      console.log('\n🎉 ALL SQLITE RECORDS SUCCESSFULLY MIGRATED TO SUPABASE POSTGRESQL!');
    } catch (err: any) {
      console.error('❌ Migration failed:', err.message);
      process.exit(1);
    }
  } else if (supabaseUrl && serviceRoleKey) {
    console.log(`📡 Connecting to Supabase Project: ${supabaseUrl}`);
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Verify connection
    const { data, error } = await supabase.from('projects').select('count', { count: 'exact', head: true });
    if (error) {
      console.log(`Notice: Database tables may not exist yet. Please execute 'supabase/complete_migration.sql' in your Supabase SQL Editor.`);
      console.log(`Instructions:`);
      console.log(`  1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/_/sql`);
      console.log(`  2. Click 'New query'`);
      console.log(`  3. Paste the contents of 'supabase/complete_migration.sql'`);
      console.log(`  4. Click 'Run' (Ctrl+Enter)`);
    } else {
      console.log(`✔ Connected to Supabase via JavaScript Client.`);
      console.log(`Existing projects count: ${data}`);
    }
  } else {
    console.log('\n⚠️ No DATABASE_URL or SUPABASE_SERVICE_ROLE_KEY found in environment.');
    console.log('To run this migration automatically, add your Supabase credentials to your .env file:');
    console.log('  DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres\n');
    console.log('OR you can perform a 1-click migration right now:');
    console.log('  1. Open your Supabase Dashboard (https://supabase.com/dashboard)');
    console.log('  2. Go to "SQL Editor"');
    console.log('  3. Open and copy the file: "supabase/complete_migration.sql"');
    console.log('  4. Paste into the SQL Editor and click "Run"!\n');
  }
}

runMigration().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
