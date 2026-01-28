import { DataSource } from 'typeorm';
import { seedSolarTerms } from './solar-terms.seed';
import { seedCategories } from './categories.seed';
import { seedAdmin } from './admin.seed';
import { seedSystemConfigs } from './system-config.seed';
import { seedRegions } from './regions.seed';
import { seedEntries } from './entries.seed';

export async function runSeeds(dataSource: DataSource) {
  console.log('Running seeds...');
  
  await seedSolarTerms(dataSource);
  await seedCategories(dataSource);
  await seedSystemConfigs(dataSource);
  await seedAdmin(dataSource);
  await seedRegions(dataSource);
  await seedEntries(dataSource);
  
  console.log('All seeds completed!');
}
