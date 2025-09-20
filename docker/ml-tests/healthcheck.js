#!/usr/bin/env node

/**
 * Health check script for ML tests container
 */

const fs = require('fs');
const path = require('path');

function validateNodeJs() {
    if (!process.version) {
        throw new Error('Node.js not available');
    }
}

function validateTestDirectory() {
    const testDir = path.join(__dirname, 'src', 'ai', 'ml', '__tests__');
    if (!fs.existsSync(testDir)) {
        throw new Error('Test directory not found');
    }
}

function validateJest() {
    try {
        require.resolve('jest');
    } catch (error) {
        throw new Error('Jest not available');
    }
}

function checkMemoryUsage() {
    const memUsage = process.memoryUsage();
    const memUsageMB = memUsage.heapUsed / 1024 / 1024;
    
    if (memUsageMB > 512) {
        console.warn(`High memory usage: ${memUsageMB.toFixed(2)}MB`);
    }
    
    return memUsageMB;
}

function logHealthStatus(memUsageMB) {
    console.log('✅ Health check passed');
    console.log(`Memory usage: ${memUsageMB.toFixed(2)}MB`);
    console.log(`Node.js version: ${process.version}`);
}

function checkHealth() {
    try {
        validateNodeJs();
        validateTestDirectory();
        validateJest();
        
        const memUsageMB = checkMemoryUsage();
        logHealthStatus(memUsageMB);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Health check failed:', error.message);
        process.exit(1);
    }
}

checkHealth();
