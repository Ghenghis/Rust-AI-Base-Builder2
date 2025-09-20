#!/usr/bin/env node
/**
 * Build Script for Rust Base Builder WASM Module
 * Handles installation of dependencies and compilation of Rust to WebAssembly
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const os = require('os');

// Configuration
const CONFIG = {
    rustupUrl: 'https://sh.rustup.rs',
    wasmPackUrl: 'https://rustwasm.github.io/wasm-pack/installer/init.ps1',
    wasmOptUrl: 'https://github.com/WebAssembly/binaryen/releases/latest/download/binaryen-version_116-x86_64-windows.tar.gz',
    targetDir: path.join(process.cwd(), 'public', 'wasm'),
    rustSrcDir: path.join(process.cwd(), 'src', 'ai', 'wasm')
};

// Check if a command exists
function commandExists(command) {
    try {
        execSync(`command -v ${command} > /dev/null 2>&1`);
        return true;
    } catch (e) {
        return false;
    }
}

// Run a command with error handling
async function runCommand(command, args = [], options = {}) {
    return new Promise((resolve, reject) => {
        console.log(`🚀 Running: ${command} ${args.join(' ')}`);
        const proc = spawn(command, args, {
            stdio: 'inherit',
            shell: process.platform === 'win32',
            ...options
        });
        
        proc.on('close', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`Command failed: ${command} ${args.join(' ')}`));
            }
        });
        
        proc.on('error', (error) => {
            reject(new Error(`Failed to start ${command}: ${error.message}`));
        });
    });
}

// Install Rust using rustup
async function installRust() {
    console.log('🛠️  Installing Rust...');
    try {
        if (process.platform === 'win32') {
            // Download and run rustup-init.exe on Windows
            await runCommand('curl', [
                '--proto', '=https', '--tlsv1.2',
                '-sSf', CONFIG.rustupUrl, '|', 'sh', '-s', '--', '-y',
                '--default-toolchain', 'stable',
                '--component', 'rust-src', 'rustfmt', 'clippy'
            ]);
        } else {
            // Use curl to install rustup on Unix-like systems
            await runCommand('curl', [
                '--proto', '=https', '--tlsv1.2',
                '-sSf', CONFIG.rustupUrl, '|', 'sh', '-s', '--', '-y',
                '--default-toolchain', 'stable',
                '--component', 'rust-src', 'rustfmt', 'clippy'
            ]);
        }
        
        // Add WebAssembly target
        await runCommand('rustup', ['target', 'add', 'wasm32-unknown-unknown']);
        
        // Install wasm-bindgen-cli
        await runCommand('cargo', ['install', 'wasm-bindgen-cli']);
        
        console.log('✅ Rust installed successfully');
    } catch (error) {
        console.error('❌ Failed to install Rust:', error.message);
        throw error;
    }
}

// Install wasm-pack
async function installWasmPack() {
    console.log('📦 Installing wasm-pack...');
    try {
        if (process.platform === 'win32') {
            // Use PowerShell to install wasm-pack on Windows
            await runCommand('powershell', [
                '-NoProfile',
                '-InputFormat', 'None',
                '-ExecutionPolicy', 'Bypass',
                '-Command', `iex "& { $(irm ${CONFIG.wasmPackUrl}) } -f"`
            ]);
        } else {
            // Use curl to install wasm-pack on Unix-like systems
            await runCommand('curl', [
                'https://rustwasm.github.io/wasm-pack/installer/init.sh',
                '-sSf', '|', 'sh'
            ]);
        }
        console.log('✅ wasm-pack installed successfully');
    } catch (error) {
        console.error('❌ Failed to install wasm-pack:', error.message);
        throw error;
    }
}

// Install wasm-opt for additional optimizations
async function installWasmOpt() {
    console.log('⚡ Installing wasm-opt...');
    try {
        if (process.platform === 'win32') {
            // On Windows, we'll use the pre-built binary from binaryen
            const tempDir = path.join(os.tmpdir(), 'wasm-opt-install');
            await fs.ensureDir(tempDir);
            
            console.log('Downloading wasm-opt...');
            await runCommand('curl', [
                '-L', CONFIG.wasmOptUrl, '-o', 'binaryen.tar.gz'
            ], { cwd: tempDir });
            
            console.log('Extracting wasm-opt...');
            await runCommand('tar', [
                '-xzf', 'binaryen.tar.gz', '--strip-components=1'
            ], { cwd: tempDir });
            
            // Copy wasm-opt to a directory in PATH
            const binDir = path.join(process.env.USERPROFILE, '.cargo', 'bin');
            await fs.ensureDir(binDir);
            await fs.copyFile(
                path.join(tempDir, 'bin', 'wasm-opt.exe'),
                path.join(binDir, 'wasm-opt.exe')
            );
            
            // Clean up
            await fs.remove(tempDir);
        } else {
            // On Unix-like systems, we can use the package manager
            if (commandExists('brew')) {
                await runCommand('brew', ['install', 'binaryen']);
            } else if (commandExists('apt-get')) {
                await runCommand('sudo', ['apt-get', 'install', 'binaryen']);
            } else if (commandExists('yum')) {
                await runCommand('sudo', ['yum', 'install', 'binaryen']);
            } else {
                console.warn('⚠️  Could not install wasm-opt automatically. Please install it manually.');
                return;
            }
        }
        
        console.log('✅ wasm-opt installed successfully');
    } catch (error) {
        console.warn('⚠️  Failed to install wasm-opt (not critical, continuing without it):', error.message);
    }
}

// Build the WASM module
async function buildWasm() {
    console.log('🔨 Building WASM module...');
    try {
        // Ensure target directory exists
        await fs.ensureDir(CONFIG.targetDir);
        
        // Build with wasm-pack
        await runCommand('wasm-pack', [
            'build',
            '--target', 'web',
            '--out-dir', CONFIG.targetDir,
            '--release',
            '--no-typescript',
            '--no-pack',
            '--',
            '--features', 'wasm-bindgen/weak-refs',
            '-Z', 'build-std=std,panic_abort',
            '-Z', 'build-std-features=std_detect_dlsym_getauxval'
        ], { cwd: CONFIG.rustSrcDir });
        
        // Optimize with wasm-opt if available
        const wasmFile = path.join(CONFIG.targetDir, 'spatial_core_bg.wasm');
        if (fs.existsSync(wasmFile) && commandExists('wasm-opt')) {
            console.log('⚡ Optimizing WASM with wasm-opt...');
            await runCommand('wasm-opt', [
                wasmFile,
                '-O3',
                '--enable-bulk-memory',
                '--enable-threads',
                '--enable-simd',
                '--enable-multivalue',
                '--enable-reference-types',
                '--enable-nontrapping-float-to-int',
                '--enable-sign-ext',
                '--zero-filled-memory',
                '--strip-debug',
                '--strip-dwarf',
                '--strip-producers',
                '-o', wasmFile
            ]);
        }
        
        console.log('✅ WASM module built successfully');
    } catch (error) {
        console.error('❌ Failed to build WASM module:', error.message);
        throw error;
    }
}

// Main function
async function main() {
    console.log('🚀 Starting Rust Base Builder WASM build process...');
    
    try {
        // Check for Rust
        if (!commandExists('cargo') || !commandExists('rustc')) {
            console.log('Rust not found, installing...');
            await installRust();
        } else {
            console.log('✅ Rust is already installed');
        }
        
        // Check for wasm-pack
        if (!commandExists('wasm-pack')) {
            console.log('wasm-pack not found, installing...');
            await installWasmPack();
        } else {
            console.log('✅ wasm-pack is already installed');
        }
        
        // Install wasm-opt (optional but recommended)
        if (!commandExists('wasm-opt')) {
            await installWasmOpt();
        } else {
            console.log('✅ wasm-opt is already installed');
        }
        
        // Build the WASM module
        await buildWasm();
        
        console.log('✨ Build completed successfully!');
        console.log(`\nNext steps:
1. The WASM module is available in: ${CONFIG.targetDir}
2. Import it in your JavaScript code using:
   import init, { Vector3, FastAStar } from './wasm/spatial_core.js';
   
   async function main() {
       await init();
       // Your code here
   }`);
    } catch (error) {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    }
}

// Run the build process
main();
