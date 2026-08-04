import { betterAuth } from 'better-auth';
import { prisma } from './prisma.js';
import { config } from '../config/index.js';

export const auth = betterAuth({
  secret: config.betterAuth.secret,
  baseURL: config.betterAuth.url,
  database: prisma,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    },
  },
  trustedOrigins: [config.appUrl, ...config.corsOrigins],
});

export type Session = typeof auth.$Infer.Session;
