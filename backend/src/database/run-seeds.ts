import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { runSeeds } from './seeds';
import {
  User,
  Region,
  SolarTerm,
  Category,
  Entry,
  Media,
  Vote,
  Favorite,
  Comment,
  Notification,
  Report,
  SystemConfig,
  AdminLog,
} from './entities';

// Load environment variables
config({ path: '.env.local' });
config({ path: '.env' });

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'folklore',
  password: process.env.DATABASE_PASSWORD || 'folklore_dev',
  database: process.env.DATABASE_NAME || 'folklore',
  entities: [
    User,
    Region,
    SolarTerm,
    Category,
    Entry,
    Media,
    Vote,
    Favorite,
    Comment,
    Notification,
    Report,
    SystemConfig,
    AdminLog,
  ],
  synchronize: true,
});

async function main() {
  try {
    await dataSource.initialize();
    console.log('Database connected');
    
    await runSeeds(dataSource);
    
    await dataSource.destroy();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error running seeds:', error);
    process.exit(1);
  }
}

main();
