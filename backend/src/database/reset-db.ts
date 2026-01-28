import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env.local') });

async function resetDatabase() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'folklore',
    password: process.env.DATABASE_PASSWORD || 'folklore_dev',
    database: process.env.DATABASE_NAME || 'folklore',
  });

  try {
    await dataSource.initialize();
    console.log('Connected to database');

    // Drop all tables in correct order (respecting foreign key constraints)
    const tables = [
      'admin_logs',
      'notifications',
      'reports',
      'comments',
      'votes',
      'favorites',
      'media',
      'entry_revisions',
      'entries',
      'system_configs',
      'solar_terms',
      'categories',
      'regions',
      'users',
    ];

    for (const table of tables) {
      await dataSource.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
      console.log(`Dropped ${table} table`);
    }

    await dataSource.destroy();
    console.log('Database reset complete. Run the app to recreate tables, then run seeds.');
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  }
}

resetDatabase();
