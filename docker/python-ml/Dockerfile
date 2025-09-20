FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Create requirements file
RUN echo "tensorflow==2.15.0" > requirements.txt && \
    echo "numpy==1.24.3" >> requirements.txt && \
    echo "websockets==12.0" >> requirements.txt && \
    echo "aiohttp==3.9.0" >> requirements.txt && \
    echo "scikit-learn==1.3.0" >> requirements.txt && \
    echo "pandas==2.1.0" >> requirements.txt

# Install Python packages
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY production_websocket_server.py .
COPY complete_websocket_server.py .
COPY ai_aware_websocket_server.py .
COPY enhanced_ml_system.py .
COPY ml_framework.py .

# Copy models and training data
COPY trained_models/ ./trained_models/
COPY training_data/ ./training_data/

# Create logs directory
RUN mkdir -p /app/logs

# Expose ports
EXPOSE 8765 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD python -c "import asyncio, websockets; asyncio.run(websockets.connect('ws://localhost:8765'))" || exit 1

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV TF_CPP_MIN_LOG_LEVEL=2

# Run the production WebSocket server
CMD ["python", "-u", "production_websocket_server.py"]
