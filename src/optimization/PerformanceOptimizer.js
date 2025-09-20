// Performance Optimization System
export class PerformanceOptimizer {
    constructor() {
        this.cache = new Map();
        this.memoized = new Map();
        this.objectPools = new Map();
    }
    
    // Memoization decorator for expensive functions
    memoize(fn, keyGenerator) {
        const memoKey = fn.name || 'anonymous';
        
        return (...args) => {
            const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
            const cacheKey = `${memoKey}:${key}`;
            
            if (this.memoized.has(cacheKey)) {
                return this.memoized.get(cacheKey);
            }
            
            const result = fn(...args);
            this.memoized.set(cacheKey, result);
            
            // Limit cache size to prevent memory issues
            if (this.memoized.size > 1000) {
                const firstKey = this.memoized.keys().next().value;
                this.memoized.delete(firstKey);
            }
            
            return result;
        };
    }
    
    // Throttle function calls
    throttle(fn, delay = 100) {
        let lastCall = 0;
        let lastResult;
        
        return (...args) => {
            const now = Date.now();
            
            if (now - lastCall >= delay) {
                lastCall = now;
                lastResult = fn(...args);
                return lastResult;
            }
            
            return lastResult;
        };
    }
    
    // Debounce function calls
    debounce(fn, delay = 100) {
        let timeoutId;
        
        return (...args) => {
            clearTimeout(timeoutId);
            
            return new Promise((resolve) => {
                timeoutId = setTimeout(() => {
                    resolve(fn(...args));
                }, delay);
            });
        };
    }
    
    // Request Animation Frame throttling
    throttleRAF(fn) {
        let rafId = null;
        let lastArgs = null;
        
        return (...args) => {
            lastArgs = args;
            
            if (!rafId) {
                rafId = requestAnimationFrame(() => {
                    fn(...lastArgs);
                    rafId = null;
                });
            }
        };
    }
    
    // Object pooling for frequent allocations
    createObjectPool(factory, reset, options = {}) {
        const {
            initialSize = 10,
            maxSize = 100,
            name = 'pool'
        } = options;
        
        const pool = {
            available: [],
            inUse: new Set(),
            factory,
            reset,
            stats: {
                created: 0,
                reused: 0,
                active: 0
            }
        };
        
        // Pre-populate pool
        for (let i = 0; i < initialSize; i++) {
            pool.available.push(factory());
            pool.stats.created++;
        }
        
        this.objectPools.set(name, pool);
        
        return {
            acquire: () => this.acquireFromPool(name),
            release: (obj) => this.releaseToPool(name, obj),
            getStats: () => pool.stats
        };
    }
    
    acquireFromPool(poolName) {
        const pool = this.objectPools.get(poolName);
        if (!pool) throw new Error(`Pool ${poolName} not found`);
        
        let obj;
        
        if (pool.available.length > 0) {
            obj = pool.available.pop();
            pool.stats.reused++;
        } else {
            obj = pool.factory();
            pool.stats.created++;
        }
        
        pool.inUse.add(obj);
        pool.stats.active++;
        
        return obj;
    }
    
    releaseToPool(poolName, obj) {
        const pool = this.objectPools.get(poolName);
        if (!pool) return;
        
        if (pool.inUse.has(obj)) {
            pool.inUse.delete(obj);
            pool.reset(obj);
            pool.available.push(obj);
            pool.stats.active--;
        }
    }
    
    // Cache with TTL (Time To Live)
    cacheWithTTL(key, value, ttl = 60000) {
        const entry = {
            value,
            expires: Date.now() + ttl
        };
        
        this.cache.set(key, entry);
        
        // Clean expired entries periodically
        if (!this.cleanupInterval) {
            this.cleanupInterval = setInterval(() => {
                this.cleanExpiredCache();
            }, 60000); // Clean every minute
        }
    }
    
    getFromCache(key) {
        const entry = this.cache.get(key);
        
        if (!entry) return null;
        
        if (Date.now() > entry.expires) {
            this.cache.delete(key);
            return null;
        }
        
        return entry.value;
    }
    
    cleanExpiredCache() {
        const now = Date.now();
        
        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expires) {
                this.cache.delete(key);
            }
        }
    }
    
    // Batch processing for multiple operations
    createBatchProcessor(processor, options = {}) {
        const {
            batchSize = 10,
            delay = 100
        } = options;
        
        let batch = [];
        let timeoutId = null;
        
        const processBatch = async () => {
            if (batch.length === 0) return;
            
            const currentBatch = batch;
            batch = [];
            
            try {
                await processor(currentBatch);
            } catch (error) {
                console.error('Batch processing failed:', error);
            }
        };
        
        return {
            add: (item) => {
                batch.push(item);
                
                if (batch.length >= batchSize) {
                    processBatch();
                } else if (!timeoutId) {
                    timeoutId = setTimeout(() => {
                        timeoutId = null;
                        processBatch();
                    }, delay);
                }
            },
            
            flush: () => processBatch()
        };
    }
    
    // Virtual scrolling helper
    virtualScroll(container, items, itemHeight, renderItem) {
        const scrollTop = container.scrollTop;
        const containerHeight = container.clientHeight;
        
        const startIndex = Math.floor(scrollTop / itemHeight);
        const endIndex = Math.min(
            items.length - 1,
            Math.ceil((scrollTop + containerHeight) / itemHeight)
        );
        
        const visibleItems = [];
        const offsetY = startIndex * itemHeight;
        
        for (let i = startIndex; i <= endIndex; i++) {
            visibleItems.push({
                item: items[i],
                index: i,
                offset: (i - startIndex) * itemHeight
            });
        }
        
        return {
            visibleItems,
            offsetY,
            totalHeight: items.length * itemHeight
        };
    }
    
    // Lazy loading wrapper
    lazy(loader) {
        let module = null;
        let loading = null;
        
        return async () => {
            if (module) return module;
            
            if (!loading) {
                loading = loader().then(m => {
                    module = m;
                    loading = null;
                    return m;
                }).catch(error => {
                    loading = null;
                    throw error;
                });
            }
            
            return loading;
        };
    }
    
    // Performance profiling
    profile(name, fn) {
        return async (...args) => {
            const start = performance.now();
            
            try {
                const result = await fn(...args);
                const duration = performance.now() - start;
                
                console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
                
                // Log to monitoring if available
                if (window.MonitoringSystem) {
                    window.MonitoringSystem.logDecision({ name }, duration);
                }
                
                return result;
            } catch (error) {
                const duration = performance.now() - start;
                console.error(`[PERF] ${name} failed after ${duration.toFixed(2)}ms:`, error);
                throw error;
            }
        };
    }
    
    // Get optimization statistics
    getStats() {
        const poolStats = {};
        
        for (const [name, pool] of this.objectPools.entries()) {
            poolStats[name] = pool.stats;
        }
        
        return {
            cacheSize: this.cache.size,
            memoizedSize: this.memoized.size,
            objectPools: poolStats
        };
    }
    
    // Clear all caches and pools
    clear() {
        this.cache.clear();
        this.memoized.clear();
        
        for (const pool of this.objectPools.values()) {
            pool.available = [];
            pool.inUse.clear();
        }
        
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
    }
}

// Create and export singleton instance
const performanceOptimizer = new PerformanceOptimizer();
window.PerformanceOptimizer = performanceOptimizer;

export default performanceOptimizer;
