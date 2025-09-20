/**
 * In-Memory Storage Replacement for localStorage
 * Compatible with all environments including Claude.ai
 */

class InMemoryStorage {
    constructor() {
        this.storage = new Map();
    }
    
    setItem(key, value) {
        this.storage.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
    
    getItem(key) {
        return this.storage.get(key) || null;
    }
    
    removeItem(key) {
        this.storage.delete(key);
    }
    
    clear() {
        this.storage.clear();
    }
    
    get length() {
        return this.storage.size;
    }
    
    key(index) {
        return Array.from(this.storage.keys())[index];
    }
}

// Global storage instance
const storage = new InMemoryStorage();

// Polyfill for environments without localStorage
if (typeof window !== 'undefined' && !window.localStorage) {
    window.localStorage = storage;
}

export default storage;
