import dotenv from 'dotenv';
import { resolve } from 'node:path';

dotenv.config({
  path: resolve(process.cwd(), `.env.${process.env.NODE_ENV ?? 'developemnt'}`),
});

export default {
  port: process.env.PORT ?? 3000,
  nodeEnv: process.env.NODE_ENV ?? 'developemnt',
};
