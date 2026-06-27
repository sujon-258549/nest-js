import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

dotenv.config({
  path: resolve(process.cwd(), `.env.${process.env.NODE_ENV ?? 'developemnt'}`),
});

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in environment file');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
