# Multi-stage build for optimized image size
FROM python:3.11-slim as builder

WORKDIR /build

# Install build dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# Production stage
FROM python:3.11-slim

WORKDIR /app

# Copy Python dependencies from builder
COPY --from=builder /root/.local /root/.local

# Make sure scripts in .local are usable
ENV PATH=/root/.local/bin:$PATH

# Copy application files
COPY main.py .
COPY production_ready_ai_server.py .
COPY rust_base_builder_interface.py .
COPY ml_api_server.py .
COPY config/ ./config/
COPY models/ ./models/
COPY Bases/ ./Bases/
COPY RUST-Plugins/ ./RUST-Plugins/

# Create necessary directories
RUN mkdir -p /app/logs /app/models /app/training_data

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health')" || exit 1

# Run the application
CMD ["python", "-u", "production_ready_ai_server.py"]
