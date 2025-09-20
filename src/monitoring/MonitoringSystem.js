// Production Monitoring System
export class MonitoringSystem {
    constructor() {
        this.metrics = {
            fps: [],
            memory: [],
            decisions: [],
            errors: []
        };
        
        this.startMonitoring();
    }
    
    startMonitoring() {
        // Monitor FPS
        let lastTime = performance.now();
        const measureFPS = () => {
            const now = performance.now();
            const fps = 1000 / (now - lastTime);
            lastTime = now;
            
            this.metrics.fps.push({ time: now, value: fps });
            
            // Keep only last 100 samples
            if (this.metrics.fps.length > 100) {
                this.metrics.fps.shift();
            }
            
            requestAnimationFrame(measureFPS);
        };
        measureFPS();
        
        // Monitor memory (if available)
        setInterval(() => {
            if (performance.memory) {
                this.metrics.memory.push({
                    time: Date.now(),
                    value: performance.memory.usedJSHeapSize
                });
                
                // Keep only last 100 samples
                if (this.metrics.memory.length > 100) {
                    this.metrics.memory.shift();
                }
            }
        }, 5000);
        
        // Error handler
        window.addEventListener('error', (e) => {
            this.logError(e.error || e);
        });
        
        window.addEventListener('unhandledrejection', (e) => {
            this.logError(e.reason);
        });
    }
    
    logError(error) {
        const errorEntry = {
            time: Date.now(),
            message: error.message || String(error),
            stack: error.stack
        };
        
        this.metrics.errors.push(errorEntry);
        
        // Keep only last 50 errors
        if (this.metrics.errors.length > 50) {
            this.metrics.errors.shift();
        }
    }
    
    logDecision(decision, time) {
        this.metrics.decisions.push({
            time: Date.now(),
            decision,
            duration: time
        });
        
        // Keep only last 100 decisions
        if (this.metrics.decisions.length > 100) {
            this.metrics.decisions.shift();
        }
    }
    
    getReport() {
        const avgFPS = this.metrics.fps.length > 0
            ? this.metrics.fps.reduce((sum, m) => sum + m.value, 0) / this.metrics.fps.length
            : 0;
        
        const lastMemory = this.metrics.memory[this.metrics.memory.length - 1];
        const memoryUsage = lastMemory ? lastMemory.value : 0;
        
        return {
            avgFPS,
            memoryUsage,
            errorCount: this.metrics.errors.length,
            decisionCount: this.metrics.decisions.length,
            recentErrors: this.metrics.errors.slice(-5),
            performance: this.getPerformanceMetrics()
        };
    }
    
    getPerformanceMetrics() {
        const recentDecisions = this.metrics.decisions.slice(-10);
        const avgDecisionTime = recentDecisions.length > 0
            ? recentDecisions.reduce((sum, d) => sum + d.duration, 0) / recentDecisions.length
            : 0;
        
        return {
            avgDecisionTime,
            totalDecisions: this.metrics.decisions.length,
            errorRate: this.metrics.errors.length / Math.max(1, this.metrics.decisions.length)
        };
    }
    
    reset() {
        this.metrics = {
            fps: [],
            memory: [],
            decisions: [],
            errors: []
        };
    }
}

// Create and export singleton instance
const monitoringSystem = new MonitoringSystem();
window.MonitoringSystem = monitoringSystem;

export default monitoringSystem;
