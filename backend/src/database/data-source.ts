import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env from the project root
config({ path: resolve(process.cwd(), '../.env') });

const AppDataSource = new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  entities: [resolve(process.cwd(), 'src/**/*.entity.ts')],
  migrations: [resolve(process.cwd(), 'src/database/migrations/*.ts')],

  synchronize: false,
});

export default AppDataSource;