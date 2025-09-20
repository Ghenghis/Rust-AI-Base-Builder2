# High-Performance Multi-Stage Dockerfile for Rust Base Builder
# Optimized for fast builds, small images, and responsive performance

# Stage 1: Base Node.js image with build tools
FROM node:20-alpine AS base
WORKDIR /app

# Install system dependencies for performance
RUN apk add --no-cache \
    git \
    python3 \
    make \
    g++ \
    libc6-compat \
    && npm install -g pnpm

# Stage 2: Dependencies installation with caching
FROM base AS deps
COPY package*.json pnpm-lock.yaml* ./
RUN --mount=type=cache,target=/root/.pnpm \
    pnpm install --frozen-lockfile --prefer-offline

# Stage 3: Build stage with optimizations
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build optimizations
ENV NODE_ENV=production
ENV VITE_BUILD_CACHE=true
ENV VITE_OPTIMIZE_DEPS=true

# Pre-warm Vite cache and build
RUN --mount=type=cache,target=/app/node_modules/.vite \
    --mount=type=cache,target=/app/.vite \
    pnpm run build

# Stage 4: Python ML services
FROM python:3.11-slim AS python-ml
WORKDIR /app

# Install Python dependencies with caching
COPY requirements.txt ./
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --no-cache-dir -r requirements.txt

COPY *.py ./
COPY src/ai/ ./src/ai/

# Stage 5: Production runtime
FROM node:20-alpine AS runtime
WORKDIR /app

# Install runtime dependencies only
RUN apk add --no-cache \
    python3 \
    py3-pip \
    supervisor \
    nginx

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=python-ml /app ./python-services

# Copy configuration files
COPY docker/high-performance/nginx.conf /etc/nginx/nginx.conf
COPY docker/high-performance/supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Performance optimizations
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=4096"
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:80/health || exit 1

EXPOSE 80 3000 8000

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
