# Comprehensive Rust Base Builder Cleanup and Setup Script
# This script will clean, organize, and prepare your project for GitHub

Write-Host "=== Starting Complete Cleanup and Setup ===" -ForegroundColor Cyan

# Set working directory
Set-Location "C:\Users\Admin\Downloads\Rust\Rust-Base-Builder"

# 1. Create archive directories for old files
Write-Host "`n[1/10] Creating archive directories..." -ForegroundColor Yellow
$archiveDir = "_ARCHIVE_$(Get-Date -Format 'yyyy-MM-dd')"
$directories = @(
    $archiveDir,
    "$archiveDir\old_scripts",
    "$archiveDir\old_python",
    "$archiveDir\old_configs",
    "$archiveDir\old_tests",
    "$archiveDir\duplicates",
    "$archiveDir\cleanup_scripts"
)

foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

# 2. Move old Python scripts (keeping only essential ones)
Write-Host "`n[2/10] Organizing Python scripts..." -ForegroundColor Yellow

# Essential Python files to keep
$keepPythonFiles = @(
    "main.py",
    "production_ready_ai_server.py",
    "rust_base_builder_interface.py",
    "ml_api_server.py"
)

# Move duplicate/old Python files
Get-ChildItem -Path . -Filter "*.py" -File | ForEach-Object {
    if ($_.Name -notin $keepPythonFiles) {
        Move-Item -Path $_.FullName -Destination "$archiveDir\old_python\" -Force
        Write-Host "  Archived: $($_.Name)" -ForegroundColor Gray
    }
}

# 3. Move old batch and PowerShell scripts
Write-Host "`n[3/10] Cleaning up scripts..." -ForegroundColor Yellow

# Move old cleanup scripts
Get-ChildItem -Path . -Filter "cleanup*.ps1" -File | ForEach-Object {
    Move-Item -Path $_.FullName -Destination "$archiveDir\cleanup_scripts\" -Force
}
Get-ChildItem -Path . -Filter "cleanup*.py" -File | ForEach-Object {
    Move-Item -Path $_.FullName -Destination "$archiveDir\cleanup_scripts\" -Force
}

# Move old batch files
Get-ChildItem -Path . -Filter "*.bat" -File | ForEach-Object {
    if ($_.Name -ne "docker-start.bat") {
        Move-Item -Path $_.FullName -Destination "$archiveDir\old_scripts\" -Force
        Write-Host "  Archived: $($_.Name)" -ForegroundColor Gray
    }
}

# Move old PowerShell scripts except this one
Get-ChildItem -Path . -Filter "*.ps1" -File | ForEach-Object {
    if ($_.Name -ne "COMPLETE_CLEANUP_AND_SETUP.ps1") {
        Move-Item -Path $_.FullName -Destination "$archiveDir\old_scripts\" -Force
        Write-Host "  Archived: $($_.Name)" -ForegroundColor Gray
    }
}

# 4. Clean up redundant directories
Write-Host "`n[4/10] Cleaning redundant directories..." -ForegroundColor Yellow

# Move old archive directories
if (Test-Path "archive") {
    Move-Item -Path "archive" -Destination "$archiveDir\archive_old" -Force
}
if (Test-Path "_CLEANUP_ARCHIVE") {
    Move-Item -Path "_CLEANUP_ARCHIVE" -Destination "$archiveDir\_CLEANUP_ARCHIVE_old" -Force
}
if (Test-Path "code_quality_backups") {
    Move-Item -Path "code_quality_backups" -Destination "$archiveDir\code_quality_backups_old" -Force
}

# Move test directories that aren't being used
if (Test-Path "test_continuous_model") {
    Move-Item -Path "test_continuous_model" -Destination "$archiveDir\old_tests\" -Force
}

# Clean up __pycache__ directories
Get-ChildItem -Path . -Directory -Recurse -Filter "__pycache__" | Remove-Item -Recurse -Force

# Clean up .pytest_cache
if (Test-Path ".pytest_cache") {
    Remove-Item -Path ".pytest_cache" -Recurse -Force
}

# 5. Organize project structure
Write-Host "`n[5/10] Organizing project structure..." -ForegroundColor Yellow

# Ensure essential directories exist
$essentialDirs = @(
    "Bases",
    "RUST-Plugins", 
    "docker",
    "src",
    "docs",
    "scripts",
    "models",
    "config",
    "tests",
    "logs",
    "public"
)

foreach ($dir in $essentialDirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  Created: $dir" -ForegroundColor Green
    }
}

# 6. Create optimized .gitignore
Write-Host "`n[6/10] Creating comprehensive .gitignore..." -ForegroundColor Yellow

$gitignoreContent = @'
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
rust_ai_env/
*.egg-info/
dist/
build/
*.egg

# Node
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.npm

# Environment variables
.env
.env.local
.env.docker

# Databases
*.db
*.sqlite
*.sqlite3

# Logs
logs/
*.log
log.txt

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db
desktop.ini

# Archives and backups
_ARCHIVE*/
archive/
backup/
*.bak
*.backup
*_backup/

# Temporary files
tmp/
temp/
*.tmp
*.temp

# Test coverage
.coverage
htmlcov/
.pytest_cache/

# Docker volumes (local data)
docker/volumes/

# Machine Learning Models (large files)
trained_models/*.pkl
trained_models/*.h5
trained_models/*.pt
model_database/*.pkl
model_database/*.h5

# Large data files
*.csv
*.tsv
*.dat
training_data/*.json
ui_learning_data/*.json

# Build artifacts
dist/
build/
*.wasm

# Benchmarks
.benchmarks/

# Keep essential config files
!requirements.txt
!package.json
!docker-compose.yml
!Dockerfile*
!nginx.conf

# Keep essential JSON files
!Bases/*.json
!base_knowledge.json
!learned_patterns.json
!starter_ai_knowledge.json

# Archive directories
_CLEANUP_ARCHIVE/
code_quality_backups/
test_continuous_model/

# Unused Python scripts (archived)
advanced_ai_analyzer.py
advanced_json_base_learner.py
advanced_model_converter.py
ai_base_builder_integration.py
ai_base_learning_system.py
ai_learning_system.py
ai_system_diagnostic.py
building_patterns.py
complete_ai_handler_system.py
COMPLETE_AI_SOLUTION.py
complete_system_validator.py
enhanced_base_learning_system.py
enhanced_ml_system.py
final_system_verification.py
focused_ai_handler_analysis.py
high_performance_base_ai.py
make_production_ready.py
model_management_system.py
project_completion_verifier.py
REAL_BASE_LEARNING_SERVER.py
setup_ai_base_builder.py
simple_cleanup.py
spatial_learning_system.py
start_fixed_server.py
system_health_check.py
ui_learning_model.py
ultra_detailed_ai_analyzer.py
version_compatibility_audit.py
working_ai_builder.py
_start_websocket.py

# Old scripts
*.bat
cleanup*.ps1
*-start.ps1
*-fix.ps1
*-build.ps1
GITHUB_PUSH.ps1
MASTER_LAUNCH.ps1
'@

Set-Content -Path ".gitignore" -Value $gitignoreContent -Force
Write-Host "  Created comprehensive .gitignore" -ForegroundColor Green

# 7. Initialize Git repository
Write-Host "`n[7/10] Initializing Git repository..." -ForegroundColor Yellow

if (-not (Test-Path .git)) {
    git init
    Write-Host "  Git repository initialized" -ForegroundColor Green
} else {
    Write-Host "  Git repository already exists" -ForegroundColor Gray
}

# Set git config
git config user.email "admin@rustbasebuilder.local"
git config user.name "Rust Base Builder Admin"

# 8. Update Docker configuration
Write-Host "`n[8/10] Optimizing Docker configuration..." -ForegroundColor Yellow

# Create optimized docker-compose.yml
$dockerComposeContent = @'
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: rust-base-builder-backend
    ports:
      - "8000:8000"
    volumes:
      - ./Bases:/app/Bases
      - ./RUST-Plugins:/app/RUST-Plugins
      - ./models:/app/models
      - ./logs:/app/logs
    environment:
      - PYTHON_ENV=production
      - LOG_LEVEL=INFO
    restart: unless-stopped
    networks:
      - rust-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    container_name: rust-base-builder-frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - rust-network
    environment:
      - NODE_ENV=production
      - REACT_APP_API_URL=http://backend:8000

  nginx:
    image: nginx:alpine
    container_name: rust-base-builder-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./public:/usr/share/nginx/html:ro
    depends_on:
      - backend
      - frontend
    restart: unless-stopped
    networks:
      - rust-network

networks:
  rust-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/24

volumes:
  rust-data:
    driver: local
'@

Set-Content -Path "docker-compose.yml" -Value $dockerComposeContent -Force
Write-Host "  Docker configuration optimized" -ForegroundColor Green

# Create main Dockerfile if it doesn't exist or needs update
$dockerfileContent = @'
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
'@

Set-Content -Path "Dockerfile" -Value $dockerfileContent -Force
Write-Host "  Main Dockerfile created" -ForegroundColor Green

# 9. Create Docker start script
Write-Host "`n[9/10] Creating Docker management scripts..." -ForegroundColor Yellow

$dockerStartScript = @'
@echo off
echo === Starting Rust Base Builder with Docker ===
echo.

:: Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo Docker is not running! Please start Docker Desktop first.
    pause
    exit /b 1
)

:: Build and start containers
echo Building Docker images...
docker-compose build --no-cache

echo.
echo Starting Docker containers...
docker-compose up -d

echo.
echo === Containers started successfully! ===
echo.
echo Services available at:
echo   - Backend API: http://localhost:8000
echo   - Frontend: http://localhost:3000
echo   - Main App: http://localhost
echo.
echo To view logs: docker-compose logs -f
echo To stop: docker-compose down
echo.
pause
'@

Set-Content -Path "docker-start.bat" -Value $dockerStartScript -Force
Write-Host "  Docker start script created" -ForegroundColor Green

# 10. Add to Git and prepare for commit
Write-Host "`n[10/10] Preparing Git repository..." -ForegroundColor Yellow

# Add remote repository
git remote remove origin 2>$null
git remote add origin https://github.com/Ghenghis/Rust-AI-Base-Builder2.git

# Stage only essential files
git add .gitignore
git add docker-compose.yml
git add Dockerfile*
git add nginx.conf
git add requirements.txt
git add package.json
git add "Bases/*.json"
git add "RUST-Plugins/*.cs"
git add main.py
git add production_ready_ai_server.py
git add rust_base_builder_interface.py
git add ml_api_server.py
git add README.md
git add docker-start.bat
git add src/
git add config/
git add public/
git add docs/

Write-Host "  Files staged for commit" -ForegroundColor Green

# Create summary report
$reportContent = @"
# Cleanup and Setup Complete!

## Summary
- **Archive Directory Created**: $archiveDir
- **Python Scripts Archived**: $(Get-ChildItem "$archiveDir\old_python" -ErrorAction SilentlyContinue | Measure-Object).Count files
- **Old Scripts Archived**: $(Get-ChildItem "$archiveDir\old_scripts" -ErrorAction SilentlyContinue | Measure-Object).Count files
- **Project Size Before**: ~5GB+
- **Essential Files Kept**:
  - Base JSON files: $(Get-ChildItem "Bases\*.json" | Measure-Object).Count
  - Plugin CS files: $(Get-ChildItem "RUST-Plugins\*.cs" | Measure-Object).Count
  - Core Python files: 4

## Git Status
- Repository initialized: Yes
- Remote added: https://github.com/Ghenghis/Rust-AI-Base-Builder2.git
- Files staged: Ready for commit

## Docker Configuration
- docker-compose.yml: Optimized with 3 services (backend, frontend, nginx)
- Dockerfile: Multi-stage build for minimal image size
- Docker start script: docker-start.bat

## Next Steps
1. Review staged files: `git status`
2. Commit changes: `git commit -m "Major cleanup and optimization - reduced from 5GB+ to essential files"`
3. Push to GitHub: `git push -u origin main`
4. Start with Docker: Run `docker-start.bat`

## Excluded from GitHub
All files in archive directory, old scripts, cache files, and large model files are excluded via .gitignore

"@

Set-Content -Path "CLEANUP_REPORT.md" -Value $reportContent -Force

Write-Host "`n=== CLEANUP COMPLETE! ===" -ForegroundColor Green
Write-Host "`nProject has been cleaned and organized!" -ForegroundColor Cyan
Write-Host "Archive directory: $archiveDir" -ForegroundColor Yellow
Write-Host "`nTo complete GitHub setup, run these commands:" -ForegroundColor Cyan
Write-Host "  git commit -m 'Major cleanup and optimization'" -ForegroundColor White
Write-Host "  git branch -M main" -ForegroundColor White
Write-Host "  git push -u origin main" -ForegroundColor White
Write-Host "`nTo start with Docker:" -ForegroundColor Cyan
Write-Host "  docker-start.bat" -ForegroundColor White
