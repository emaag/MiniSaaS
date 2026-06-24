# Multi-stage Docker build for Next.js production deployment.
#
# Three stages minimize the final image size:
# 1. deps   — installs node_modules (cached separately so code changes don't re-install)
# 2. builder — builds the Next.js app using the standalone output mode
# 3. runner  — production image with only the built artifacts (no source code or dev deps)
#
# Using node:20-alpine as base for minimal footprint (~50MB vs ~350MB for debian).

FROM node:20-alpine AS base

# Stage 1: Install dependencies
# Separated from the build stage so npm ci is cached when only source code changes.
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Stage 2: Build the application
# Copies node_modules from deps stage and source code, then builds.
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate
RUN npm run build

# Stage 3: Production runner
# Copies the standalone build output, static assets, and Prisma runtime.
# Runs as non-root user (nextjs) for security best practice.
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user for security — never run production containers as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy only what's needed to run:
# - public/ for static assets
# - .next/standalone for the self-contained server
# - .next/static for compiled client-side JS/CSS
# - Prisma client runtime from node_modules
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
