# ─── Build stage ──────────────────────────────────────────────
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml turbo.json ./
COPY apps ./apps
COPY packages ./packages
COPY sdk ./sdk
COPY templates ./templates
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps ./apps
COPY --from=deps /app/packages ./packages
COPY --from=deps /app/sdk ./sdk
COPY --from=deps /app/templates ./templates
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml turbo.json tsconfig.base.json ./
RUN pnpm run build

# ─── Runtime: API ─────────────────────────────────────────────
FROM base AS api
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/packages ./packages
COPY --from=build /app/sdk ./sdk
COPY --from=deps /app/node_modules ./node_modules
RUN cd apps/api && npx prisma generate
EXPOSE 4000
CMD ["node", "apps/api/dist/index.js"]

# ─── Runtime: Web ─────────────────────────────────────────────
FROM node:20-alpine AS web
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/web/dist ./apps/web/dist
COPY --from=build /app/apps/web/package.json ./apps/web/package.json
RUN npm install -g serve
EXPOSE 5173
CMD ["serve", "-s", "apps/web/dist", "-l", "5173"]
