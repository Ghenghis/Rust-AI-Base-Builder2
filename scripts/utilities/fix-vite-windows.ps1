# Automated Vite Repair Script for Windows 11
# This script identifies and fixes common Vite installation issues on Windows

Write-Host "🔧 Starting Vite Repair Process..." -ForegroundColor Green

# Step 1: Clean existing installation
Write-Host "📁 Cleaning existing installation..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "✅ Removed node_modules" -ForegroundColor Green
}

if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "✅ Removed package-lock.json" -ForegroundColor Green
}

if (Test-Path ".vite") {
    Remove-Item -Recurse -Force ".vite"
    Write-Host "✅ Removed .vite cache" -ForegroundColor Green
}

# Step 2: Clear npm cache
Write-Host "🗑️ Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force
Write-Host "✅ NPM cache cleared" -ForegroundColor Green

# Step 3: Install dependencies with specific flags for Windows
Write-Host "📦 Installing dependencies with Windows-specific flags..." -ForegroundColor Yellow
npm install --no-optional --legacy-peer-deps
Write-Host "✅ Dependencies installed" -ForegroundColor Green

# Step 4: Verify Vite installation
Write-Host "🔍 Verifying Vite installation..." -ForegroundColor Yellow
if (Test-Path "node_modules/vite") {
    Write-Host "✅ Vite package found" -ForegroundColor Green
} else {
    Write-Host "❌ Vite package missing, attempting manual install..." -ForegroundColor Red
    npm install vite@latest --save-dev --no-optional
}

# Step 5: Test Vite version
Write-Host "📋 Testing Vite version..." -ForegroundColor Yellow
npx vite --version

# Step 6: Create simple vite config for testing
Write-Host "⚙️ Creating optimized vite.config.js..." -ForegroundColor Yellow
@"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { 
    chunkSizeWarningLimit: 5000,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  base: '/Rust-Base-Builder/',
  server: {
    host: true,
    port: 5173
  },
  resolve: {
    alias: {}
  }
})
"@ | Out-File -FilePath "vite.config.js" -Encoding UTF8

Write-Host "✅ Vite config created" -ForegroundColor Green

# Step 7: Update tsconfig for compatibility
Write-Host "📝 Updating TypeScript config..." -ForegroundColor Yellow
@"
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "resolveJsonModule": true
  },
  "include": ["vite.config.js"]
}
"@ | Out-File -FilePath "tsconfig.node.json" -Encoding UTF8

Write-Host "✅ TypeScript config updated" -ForegroundColor Green

Write-Host "🎉 Vite repair process completed!" -ForegroundColor Green
Write-Host "🚀 Try running: npm run dev" -ForegroundColor Cyan
