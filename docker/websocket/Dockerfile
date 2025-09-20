# WebSocket Server Dockerfile
# Optimized for real-time communication and ML integration

FROM python:3.11-slim AS base

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies with caching
FROM base AS deps
COPY requirements.txt requirements_complete.txt* ./
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir \
    websockets==11.0.3 \
    numpy==1.24.3 \
    tensorflow==2.13.0 \
    scikit-learn==1.3.0 \
    joblib==1.3.2 \
    redis==4.6.0 \
    asyncio \
    aioredis \
    prometheus-client \
    python-json-logger

# Production stage
FROM base AS runtime

# Copy Python packages
COPY --from=deps /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=deps /usr/local/bin /usr/local/bin

# Copy application code
COPY complete_websocket_server.py /app/websocket_server.py
COPY smart_rust_builder.py /app/
COPY working_ai_builder.py /app/
COPY trained_models /app/trained_models

# Create non-root user
RUN useradd -m -u 1000 wsuser && \
    chown -R wsuser:wsuser /app

USER wsuser

# Environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    WEBSOCKET_HOST=0.0.0.0 \
    WEBSOCKET_PORT=8765

EXPOSE 8765

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD python -c "import asyncio, websockets; asyncio.run(websockets.connect('ws://localhost:8765/health'))" || exit 1

CMD ["python", "-u", "websocket_server.py"]