import dotenv from 'dotenv';
import { resolve } from 'node:path';

dotenv.config({
  path: resolve(process.cwd(), `.env.${process.env.NODE_ENV ?? 'developemnt'}`),
});

const getEnv = (
  key: string,
  required: boolean = true,
  defaultValue?: string,
): string => {
  const value = process.env[key] ?? defaultValue;
  if (required && !value) {
    throw new Error(`Environment variable ${key} is missing or empty`);
  }
  return value as string;
};

export default {
  port: parseInt(getEnv('PORT', false, '3000'), 10),
  nodeEnv: getEnv('NODE_ENV', false, 'developemnt'),

  superAdmin: {
    email: getEnv('SUPER_ADMIN_EMAIL', false),
    password: getEnv('SUPER_ADMIN_PASSWORD', false),
    firstName: getEnv('SUPER_ADMIN_FIRST_NAME', false, 'Super'),
    lastName: getEnv('SUPER_ADMIN_LAST_NAME', false, 'Admin'),
  },

  jwtSecret: getEnv('JWT_SECRET'),
  jwtExpiresIn: getEnv('JWT_EXPIRES_IN', false, '7d'),

  jwtRefreshSecret: getEnv('JWT_REFRESH_SECRET'),
  jwtRefreshExpiresIn: getEnv('JWT_REFRESH_EXPIRES_IN', false, '30d'),
};
