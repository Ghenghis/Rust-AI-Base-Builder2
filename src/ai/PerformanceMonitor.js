/**
 * Performance Monitor for Rust AI Framework
 * Ensures <100ms decision time and 60 FPS targets
 * Fixed stuttering issues with proper memory management and throttling
 */

export class PerformanceMonitor {
    constructor() {
        this.metrics = {
            decisionTimes: [],
            frameRates: [],
            memoryUsage: []
        };
        this.targets = {
            maxDecisionTime: 100, // ms
            minFrameRate: 60 // fps
        };
        
        // Prevent memory leaks and stuttering
        this.maxSamples = 100; // Limit array size
        this.throttleInterval = 16; // ~60fps throttling
        this.lastRecordTime = 0;
        this.warningThrottle = 1000; // Throttle warnings to 1 per second
        this.lastWarningTime = 0;
        
        // Performance optimization
        this.cachedReport = null;
        this.reportCacheTime = 0;
        this.reportCacheDuration = 100; // Cache for 100ms
    }
    
    recordDecision(time) {
        this._recordMetric('decisionTimes', time, {
            threshold: this.targets.maxDecisionTime,
            comparison: 'greater',
            warningMessage: `Decision time ${time}ms exceeds target ${this.targets.maxDecisionTime}ms`
        });
    }
    
    recordFrameRate(fps) {
        this._recordMetric('frameRates', fps, {
            threshold: this.targets.minFrameRate,
            comparison: 'less',
            warningMessage: `Frame rate ${fps} below target ${this.targets.minFrameRate}`
        });
    }
    
    _recordMetric(metricType, value, warningConfig) {
        // Throttle recording to prevent stuttering
        const now = performance.now();
        if (now - this.lastRecordTime < this.throttleInterval) {
            return;
        }
        this.lastRecordTime = now;
        
        // Maintain bounded array size
        this.metrics[metricType].push(value);
        if (this.metrics[metricType].length > this.maxSamples) {
            this.metrics[metricType].shift();
        }
        
        // Throttled warning system
        const shouldWarn = warningConfig.comparison === 'greater' 
            ? value > warningConfig.threshold 
            : value < warningConfig.threshold;
            
        if (shouldWarn && now - this.lastWarningTime > this.warningThrottle) {
            console.warn(warningConfig.warningMessage);
            this.lastWarningTime = now;
        }
        
        // Invalidate cache
        this.cachedReport = null;
    }
    
    recordMemoryUsage() {
        // Only record if performance.memory is available
        if (performance.memory) {
            const memUsage = performance.memory.usedJSHeapSize / 1024 / 1024; // MB
            this.metrics.memoryUsage.push(memUsage);
            if (this.metrics.memoryUsage.length > this.maxSamples) {
                this.metrics.memoryUsage.shift();
            }
        }
    }
    
    getReport() {
        const now = performance.now();
        
        // Return cached report if still valid
        if (this.cachedReport && now - this.reportCacheTime < this.reportCacheDuration) {
            return this.cachedReport;
        }
        
        // Calculate averages efficiently
        const avgDecisionTime = this.calculateAverage(this.metrics.decisionTimes);
        const avgFrameRate = this.calculateAverage(this.metrics.frameRates);
        const avgMemoryUsage = this.calculateAverage(this.metrics.memoryUsage);
        
        this.cachedReport = {
            avgDecisionTime,
            avgFrameRate,
            avgMemoryUsage,
            sampleCount: {
                decisions: this.metrics.decisionTimes.length,
                frameRates: this.metrics.frameRates.length,
                memory: this.metrics.memoryUsage.length
            },
            meetsTargets: avgDecisionTime < this.targets.maxDecisionTime && avgFrameRate >= this.targets.minFrameRate
        };
        
        this.reportCacheTime = now;
        return this.cachedReport;
    }
    
    calculateAverage(array) {
        if (array.length === 0) return 0;
        return array.reduce((sum, value) => sum + value, 0) / array.length;
    }
    
    reset() {
        this.metrics.decisionTimes = [];
        this.metrics.frameRates = [];
        this.metrics.memoryUsage = [];
        this.cachedReport = null;
        this.lastRecordTime = 0;
        this.lastWarningTime = 0;
    }
    
    // Cleanup method to prevent memory leaks
    cleanup() {
        this.reset();
    }
}

export default PerformanceMonitor;
