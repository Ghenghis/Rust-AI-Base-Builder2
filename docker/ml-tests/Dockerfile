FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies for testing
RUN apk add --no-cache git

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Install test dependencies
RUN npm install --save-dev jest jest-junit

# Copy ML source code and tests
COPY src/ai/ml/ ./src/ai/ml/

# Create test reports directory
RUN mkdir -p /app/test-reports

# Health check script
COPY docker/ml-tests/healthcheck.js ./healthcheck.js

# Set environment variables
ENV NODE_ENV=test
ENV CI=true

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Default command runs tests
CMD ["npm", "run", "test:ml"]
