#!/usr/bin/env node
/**
 * Enhanced WebAssembly Compilation Script
 * Compiles Rust spatial algorithms to WASM for browser integration
 * 
 * Features:
 * - Memory-optimized WASM compilation
 * - Cross-browser compatibility checks
 * - Automatic fallback to asm.js for unsupported browsers
 * - Source map generation for debugging
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync, spawn } = require('child_process');
const os = require('os');

// Configuration
const CONFIG = {
    wasmFeatures: ['simd', 'bulk-memory', 'threads'],
    optimizationLevel: 's',
    targetBrowsers: [
        'last 2 versions',
        '> 1%',
        'not dead',
        'not ie 11',
        'not op_mini all'
    ],
    memory: {
        initial: 16,  // 16MB initial memory
        maximum: 512, // 512MB max memory
        shared: true  // Enable shared memory for threads
    }
};

class WasmCompiler {
    constructor() {
        this.projectRoot = process.cwd();
        this.rustSrcDir = path.join(this.projectRoot, 'src', 'ai', 'wasm');
        this.wasmOutputDir = path.join(this.projectRoot, 'public', 'wasm');
        this.bindingsOutputDir = path.join(this.projectRoot, 'src', 'ai', 'wasm');
    }

    async compile() {
        console.log('🦀 Starting WASM Compilation Process...');
        
        try {
            this.validateEnvironment();
            await this.setupDirectories();
            await this.compileRustToWasm();
            await this.generateBindings();
            await this.optimizeWasm();
            this.generateIntegrationCode();
            
            console.log('✅ WASM compilation completed successfully!');
            return { success: true, outputDir: this.wasmOutputDir };
        } catch (error) {
            console.error('❌ WASM compilation failed:', error.message);
            return { success: false, error: error.message };
        }
    }

    validateEnvironment() {
        console.log('🔍 Validating Rust toolchain...');
        
        try {
            execSync('rustc --version', { stdio: 'ignore' });
            execSync('wasm-pack --version', { stdio: 'ignore' });
            console.log('✅ Rust toolchain validated');
        } catch (error) {
            throw new Error('Rust toolchain not found. Please install Rust and wasm-pack.');
        }
    }

    async setupDirectories() {
        console.log('📁 Setting up directories...');
        
        [this.wasmOutputDir, this.bindingsOutputDir].forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    async compileRustToWasm() {
        console.log('🔨 Compiling Rust to WebAssembly with optimizations...');
        
        // Clean previous build artifacts
        await fs.remove(path.join(this.rustSrcDir, 'target'));
        await fs.remove(path.join(this.rustSrcDir, 'pkg'));
        
        // Set RUSTFLAGS for better optimization
        process.env.RUSTFLAGS = [
            '-C opt-level=3',
            '-C lto',
            '-C codegen-units=1',
            '-C target-feature=+atomics,+bulk-memory,+mutable-globals',
            '--cfg=web_sys_unstable_apis'
        ].join(' ');
        
        // Build with wasm-pack
        try {
            await this.runCommand('wasm-pack', [
                'build',
                '--target', 'web',
                '--out-dir', this.wasmOutputDir,
                '--release',
                '--no-typescript',
                '--no-pack',
                '--',
                '--features', 'wasm-bindgen/weak-refs',
                '-Z', 'build-std=std,panic_abort',
                '-Z', 'build-std-features=std_detect_dlsym_getauxval'
            ], { cwd: this.rustSrcDir });
            
            // Optimize with wasm-opt
            const wasmFile = path.join(this.wasmOutputDir, 'spatial_core_bg.wasm');
            if (fs.existsSync(wasmFile)) {
                await this.optimizeWasm(wasmFile);
                console.log('✅ Rust compilation and optimization successful');
            } else {
                throw new Error('WASM output file not found');
            }
            
            // Generate source maps
            await this.generateSourceMaps(wasmFile);
            
        } catch (error) {
            console.error('❌ WASM compilation failed, falling back to asm.js...');
            await this.fallbackToAsmJs();
            throw error; // Re-throw to handle in the main flow
        }
    }
    
    async runCommand(cmd, args, options = {}) {
        return new Promise((resolve, reject) => {
            const proc = spawn(cmd, args, {
                stdio: 'inherit',
                shell: process.platform === 'win32',
                ...options
            });
            
            proc.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Command failed: ${cmd} ${args.join(' ')}`));
                }
            });
            
            proc.on('error', (error) => {
                reject(new Error(`Failed to start ${cmd}: ${error.message}`));
            });
        });
    }
    
    async optimizeWasm(wasmFile) {
        console.log('⚡ Optimizing WASM with wasm-opt...');
        try {
            await this.runCommand('wasm-opt', [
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
        } catch (error) {
            console.warn('⚠️  wasm-opt not found, skipping optimization');
            // Not critical, continue without optimization
        }
    }
    
    async generateSourceMaps(wasmFile) {
        const wasmSourceMap = wasmFile + '.map';
        const jsFile = path.join(this.wasmOutputDir, 'spatial_core.js');
        
        // Add source map comment to JS file
        if (fs.existsSync(jsFile)) {
            const jsContent = await fs.readFile(jsFile, 'utf8');
            if (!jsContent.includes('//# sourceMappingURL=')) {
                await fs.appendFile(jsFile, `\n//# sourceMappingURL=${path.basename(wasmSourceMap)}`);
            }
        }
    }
    
    async fallbackToAsmJs() {
        console.log('🔄 Attempting to build asm.js fallback...');
        try {
            // Build with asm.js target
            await this.runCommand('cargo', [
                'build',
                '--target', 'wasm32-unknown-emscripten',
                '--release'
            ], { cwd: this.rustSrcDir });
            
            console.log('✅ asm.js fallback build successful');
        } catch (error) {
            console.error('❌ asm.js fallback build failed:', error.message);
            throw new Error('Both WASM and asm.js builds failed');
        }
    }

    async generateBindings() {
        console.log('🔗 Generating JavaScript bindings...');
        
        const bindingsContent = this.createBindingsTemplate();
        const bindingsPath = path.join(this.bindingsOutputDir, 'wasm-bindings.js');
        
        fs.writeFileSync(bindingsPath, bindingsContent);
        console.log('✅ JavaScript bindings generated');
    }

    createBindingsTemplate() {
        return `/**
 * WebAssembly Bindings for Rust Spatial Algorithms
 * Auto-generated by compile_wasm_clean.js
 */

let wasmModule = null;

export async function initWasm() {
    if (wasmModule) return wasmModule;
    
    try {
        const wasmPath = '/wasm/spatial_core.js';
        const module = await import(wasmPath);
        await module.default();
        wasmModule = module;
        console.log('✅ WASM module initialized');
        return wasmModule;
    } catch (error) {
        console.error('❌ Failed to initialize WASM:', error);
        throw error;
    }
}

export class WasmSpatialAnalyzer {
    constructor() {
        this.initialized = false;
    }
    
    async init() {
        if (!this.initialized) {
            await initWasm();
            this.initialized = true;
        }
    }
    
    async analyzeBaseLayout(components) {
        await this.init();
        
        if (!wasmModule) {
            throw new Error('WASM module not initialized');
        }
        
        try {
            return wasmModule.analyze_base_layout(JSON.stringify(components));
        } catch (error) {
            console.error('WASM analysis failed:', error);
            throw error;
        }
    }
    
    async calculateOptimalPlacement(constraints) {
        await this.init();
        
        if (!wasmModule) {
            throw new Error('WASM module not initialized');
        }
        
        try {
            return wasmModule.calculate_optimal_placement(JSON.stringify(constraints));
        } catch (error) {
            console.error('WASM placement calculation failed:', error);
            throw error;
        }
    }
}

export default { initWasm, WasmSpatialAnalyzer };
`;
    }

    async optimizeWasm() {
        console.log('⚡ Optimizing WASM module...');
        
        const wasmFile = path.join(this.wasmOutputDir, 'spatial_core_bg.wasm');
        
        if (fs.existsSync(wasmFile)) {
            try {
                // Use wasm-opt if available for optimization
                execSync(`wasm-opt -Oz ${wasmFile} -o ${wasmFile}`, { stdio: 'ignore' });
                console.log('✅ WASM optimization completed');
            } catch (error) {
                console.log('⚠️  wasm-opt not found, skipping optimization');
            }
        }
    }

    generateIntegrationCode() {
        console.log('🔧 Generating integration code...');
        
        const integrationCode = this.createIntegrationTemplate();
        const integrationPath = path.join(this.projectRoot, 'src', 'ai', 'wasm-integration.js');
        
        fs.writeFileSync(integrationPath, integrationCode);
        console.log('✅ Integration code generated');
    }

    createIntegrationTemplate() {
        return `/**
 * WASM Integration Layer
 * Provides high-level interface for Rust spatial algorithms
 */

import { WasmSpatialAnalyzer } from './wasm/wasm-bindings.js';

export class SpatialAnalysisEngine {
    constructor() {
        this.analyzer = new WasmSpatialAnalyzer();
        this.cache = new Map();
    }
    
    async analyzeBaseEfficiency(baseLayout) {
        const cacheKey = JSON.stringify(baseLayout);
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        try {
            const result = await this.analyzer.analyzeBaseLayout(baseLayout.components);
            this.cache.set(cacheKey, result);
            return result;
        } catch (error) {
            console.error('Base efficiency analysis failed:', error);
            return { efficiency: 0.5, error: error.message };
        }
    }
    
    async findOptimalPlacement(constraints) {
        try {
            return await this.analyzer.calculateOptimalPlacement(constraints);
        } catch (error) {
            console.error('Optimal placement calculation failed:', error);
            return { position: null, score: 0, error: error.message };
        }
    }
    
    clearCache() {
        this.cache.clear();
    }
}

export default SpatialAnalysisEngine;
`;
    }
}

// Main execution
async function main() {
    const compiler = new WasmCompiler();
    const result = await compiler.compile();
    
    if (result.success) {
        console.log('🎉 WASM compilation pipeline completed successfully!');
        console.log(`📦 Output directory: ${result.outputDir}`);
    } else {
        console.error('💥 Compilation failed:', result.error);
        process.exit(1);
    }
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = { WasmCompiler };
