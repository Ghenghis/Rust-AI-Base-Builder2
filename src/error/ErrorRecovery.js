// Error Recovery System
export class ErrorRecovery {
    constructor() {
        this.errorHandlers = new Map();
        this.recoveryStrategies = new Map();
        this.errorLog = [];
        this.maxRetries = 3;
        
        this.setupHandlers();
        this.setupDefaultStrategies();
    }
    
    setupHandlers() {
        // Global error handler
        window.addEventListener('error', (e) => {
            this.handleError(e.error || { message: e.message, stack: e.stack });
            e.preventDefault();
        });
        
        // Promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            this.handleError({ message: e.reason?.message || e.reason, type: 'promise' });
            e.preventDefault();
        });
    }
    
    setupDefaultStrategies() {
        // WebSocket reconnection strategy
        this.registerRecovery('websocket', async (error, attempt) => {
            console.log(`Attempting WebSocket reconnection (attempt ${attempt})...`);
            
            // Wait with exponential backoff
            await this.delay(Math.pow(2, attempt - 1) * 1000);
            
            // Try to reconnect
            if (window.PythonBridge) {
                return await window.PythonBridge.reconnect();
            }
            
            return false;
        });
        
        // Network error recovery
        this.registerRecovery('network', async (error, attempt) => {
            console.log(`Attempting network recovery (attempt ${attempt})...`);
            
            // Wait before retry
            await this.delay(1000 * attempt);
            
            // Could implement retry logic here
            return true;
        });
        
        // Memory error recovery
        this.registerRecovery('memory', async (error) => {
            console.log('Attempting memory recovery...');
            
            // Clear caches and unused data
            if (window.caches) {
                const cacheNames = await window.caches.keys();
                await Promise.all(cacheNames.map(name => window.caches.delete(name)));
            }
            
            // Clear in-memory storage
            if (window.MLModelStorage) {
                window.MLModelStorage = {};
            }
            
            // Trigger garbage collection if possible
            if (window.gc) {
                window.gc();
            }
            
            return true;
        });
    }
    
    handleError(error) {
        // Log the error
        this.logError(error);
        
        // Classify error type
        const errorType = this.classifyError(error);
        
        // Try specific handler
        if (this.errorHandlers.has(errorType)) {
            try {
                const handler = this.errorHandlers.get(errorType);
                return handler(error);
            } catch (handlerError) {
                console.error('Error handler failed:', handlerError);
            }
        }
        
        // Try recovery strategy
        if (this.recoveryStrategies.has(errorType)) {
            this.attemptRecovery(errorType, error);
        } else {
            console.error('Unhandled error:', error);
        }
    }
    
    classifyError(error) {
        const message = error.message || String(error);
        
        if (message.includes('WebSocket') || message.includes('websocket')) {
            return 'websocket';
        }
        
        if (message.includes('network') || message.includes('fetch')) {
            return 'network';
        }
        
        if (message.includes('memory') || message.includes('heap')) {
            return 'memory';
        }
        
        if (error.type === 'promise') {
            return 'promise';
        }
        
        return 'unknown';
    }
    
    logError(error) {
        const errorEntry = {
            timestamp: Date.now(),
            message: error.message || String(error),
            stack: error.stack,
            type: this.classifyError(error)
        };
        
        this.errorLog.push(errorEntry);
        
        // Keep only last 100 errors
        if (this.errorLog.length > 100) {
            this.errorLog.shift();
        }
        
        // Also log to monitoring system if available
        if (window.MonitoringSystem) {
            window.MonitoringSystem.logError(error);
        }
    }
    
    async attemptRecovery(errorType, error, attempt = 1) {
        if (attempt > this.maxRetries) {
            console.error(`Max recovery attempts reached for ${errorType} error`);
            return false;
        }
        
        const strategy = this.recoveryStrategies.get(errorType);
        
        try {
            console.log(`Attempting recovery for ${errorType} error (attempt ${attempt}/${this.maxRetries})`);
            const success = await strategy(error, attempt);
            
            if (success) {
                console.log(`Recovery successful for ${errorType} error`);
                return true;
            } else {
                // Retry with next attempt
                return this.attemptRecovery(errorType, error, attempt + 1);
            }
        } catch (recoveryError) {
            console.error(`Recovery failed for ${errorType}:`, recoveryError);
            return this.attemptRecovery(errorType, error, attempt + 1);
        }
    }
    
    registerHandler(errorType, handler) {
        this.errorHandlers.set(errorType, handler);
    }
    
    registerRecovery(errorType, strategy) {
        this.recoveryStrategies.set(errorType, strategy);
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // Circuit breaker pattern
    createCircuitBreaker(fn, options = {}) {
        const {
            threshold = 5,
            timeout = 60000,
            onOpen = () => {},
            onClose = () => {}
        } = options;
        
        let failures = 0;
        let lastFailTime = 0;
        let isOpen = false;
        
        return async (...args) => {
            // Check if circuit should close
            if (isOpen && Date.now() - lastFailTime > timeout) {
                isOpen = false;
                failures = 0;
                onClose();
                console.log('Circuit breaker closed');
            }
            
            // If circuit is open, fail fast
            if (isOpen) {
                throw new Error('Circuit breaker is open');
            }
            
            try {
                const result = await fn(...args);
                failures = 0;
                return result;
            } catch (error) {
                failures++;
                lastFailTime = Date.now();
                
                if (failures >= threshold) {
                    isOpen = true;
                    onOpen();
                    console.log('Circuit breaker opened');
                }
                
                throw error;
            }
        };
    }
    
    getErrorStats() {
        const errorsByType = {};
        
        for (const error of this.errorLog) {
            errorsByType[error.type] = (errorsByType[error.type] || 0) + 1;
        }
        
        return {
            totalErrors: this.errorLog.length,
            errorsByType,
            recentErrors: this.errorLog.slice(-10)
        };
    }
    
    clearErrorLog() {
        this.errorLog = [];
    }
}

// Create and export singleton instance
const errorRecovery = new ErrorRecovery();
window.ErrorRecovery = errorRecovery;

export default errorRecovery;
