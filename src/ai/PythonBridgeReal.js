/**
 * Real Python Bridge Implementation
 * Replaces mock implementation with actual WebSocket communication
 */

export class PythonBridgeReal {
    constructor(config = {}) {
        this.config = {
            host: 'localhost',
            port: 8765,
            reconnectInterval: 5000,
            requestTimeout: 30000,
            maxRetries: 3,
            ...config
        };
        
        this.socket = null;
        this.isConnected = false;
        this.isConnecting = false;
        this.pendingRequests = new Map();
        this.requestCounter = 0;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        
        // Event handlers
        this.onConnectionChange = null;
        this.onError = null;
        
        // Auto-connect on instantiation
        this.connect();
    }
    
    generateRequestId() {
        return `req_${Date.now()}_${++this.requestCounter}`;
    }
    
    async connect() {
        if (this.isConnected || this.isConnecting) {
            return;
        }
        
        this.isConnecting = true;
        
        try {
            const wsUrl = `ws://${this.config.host}:${this.config.port}`;
            console.log(`Connecting to Python bridge at ${wsUrl}...`);
            
            this.socket = new WebSocket(wsUrl);
            
            this.socket.onopen = () => {
                console.log('Python bridge connected successfully');
                this.isConnected = true;
                this.isConnecting = false;
                this.reconnectAttempts = 0;
                
                if (this.onConnectionChange) {
                    this.onConnectionChange(true);
                }
            };
            
            this.socket.onmessage = (event) => {
                this.handleMessage(event.data);
            };
            
            this.socket.onclose = (event) => {
                console.log('Python bridge connection closed:', event.code, event.reason);
                this.isConnected = false;
                this.isConnecting = false;
                
                if (this.onConnectionChange) {
                    this.onConnectionChange(false);
                }
                
                // Reject all pending requests
                this.rejectAllPendingRequests('Connection closed');
                
                // Attempt reconnection
                this.scheduleReconnect();
            };
            
            this.socket.onerror = (error) => {
                console.error('Python bridge WebSocket error:', error);
                this.isConnecting = false;
                
                if (this.onError) {
                    this.onError(error);
                }
            };
            
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            this.isConnecting = false;
            this.scheduleReconnect();
        }
    }
    
    scheduleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached. Giving up.');
            return;
        }
        
        this.reconnectAttempts++;
        const delay = this.config.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
        
        console.log(`Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);
        
        setTimeout(() => {
            if (!this.isConnected) {
                this.connect();
            }
        }, delay);
    }
    
    handleMessage(data) {
        try {
            const message = JSON.parse(data);
            const requestId = message.request_id;
            
            if (requestId && this.pendingRequests.has(requestId)) {
                const { resolve, reject, timeout } = this.pendingRequests.get(requestId);
                
                // Clear timeout
                clearTimeout(timeout);
                this.pendingRequests.delete(requestId);
                
                if (message.success !== false) {
                    resolve(message);
                } else {
                    reject(new Error(message.error || 'Unknown error'));
                }
            } else if (message.type === 'connection_established') {
                console.log('Python bridge connection established:', message);
            } else {
                console.log('Received unhandled message:', message);
            }
            
        } catch (error) {
            console.error('Failed to parse message from Python bridge:', error);
        }
    }
    
    rejectAllPendingRequests(reason) {
        for (const [requestId, { reject, timeout }] of this.pendingRequests) {
            clearTimeout(timeout);
            reject(new Error(reason));
        }
        this.pendingRequests.clear();
    }
    
    async sendRequest(request) {
        if (!this.isConnected) {
            throw new Error('Python bridge not connected');
        }
        
        const requestId = this.generateRequestId();
        const requestWithId = {
            ...request,
            request_id: requestId,
            timestamp: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            // Set up timeout
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(requestId);
                reject(new Error(`Request timeout after ${this.config.requestTimeout}ms`));
            }, this.config.requestTimeout);
            
            // Store request
            this.pendingRequests.set(requestId, { resolve, reject, timeout });
            
            // Send request
            try {
                this.socket.send(JSON.stringify(requestWithId));
            } catch (error) {
                clearTimeout(timeout);
                this.pendingRequests.delete(requestId);
                reject(error);
            }
        });
    }
    
    async callBuilder(builderName, params = {}) {
        const request = {
            action: 'build',
            builder: builderName,
            params: params
        };
        
        let lastError;
        
        // Retry logic
        for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
            try {
                const response = await this.sendRequest(request);
                
                if (response.success) {
                    return {
                        success: true,
                        result: response.result,
                        executionTime: response.execution_time,
                        builder: response.builder,
                        timestamp: response.timestamp
                    };
                } else {
                    throw new Error(response.error || 'Builder execution failed');
                }
                
            } catch (error) {
                lastError = error;
                console.warn(`Builder call attempt ${attempt} failed:`, error.message);
                
                if (attempt < this.config.maxRetries) {
                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
                }
            }
        }
        
        throw lastError;
    }
    
    async buildBase(baseType, resources = {}, constraints = {}) {
        return await this.callBuilder('working_ai_builder', {
            method: 'build_base',
            base_type: baseType,
            resources: resources,
            constraints: constraints
        });
    }
    
    async buildStructure(structureType, position = {}) {
        return await this.callBuilder('working_ai_builder', {
            method: 'build_structure',
            structure_type: structureType,
            position: position
        });
    }
    
    async analyzeBase(baseData) {
        return await this.callBuilder('smart_rust_builder', {
            method: 'analyze_base',
            base_data: baseData
        });
    }
    
    async simulateRaid(baseLayout, raidParams = {}) {
        return await this.callBuilder('raid_simulator', {
            method: 'simulate_raid',
            base_layout: baseLayout,
            raid_params: raidParams
        });
    }
    
    async loadBaseTemplate(templateName) {
        return await this.callBuilder('json_base_loader', {
            method: 'load_template',
            template_name: templateName
        });
    }
    
    async getStatus() {
        const request = {
            action: 'status'
        };
        
        return await this.sendRequest(request);
    }
    
    async ping() {
        const request = {
            action: 'ping'
        };
        
        const response = await this.sendRequest(request);
        return response.pong === true;
    }
    
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
        this.isConnected = false;
        this.rejectAllPendingRequests('Disconnected by user');
    }
    
    getConnectionStatus() {
        return {
            connected: this.isConnected,
            connecting: this.isConnecting,
            reconnectAttempts: this.reconnectAttempts,
            pendingRequests: this.pendingRequests.size
        };
    }
    
    // Event handler setters
    onConnectionChanged(callback) {
        this.onConnectionChange = callback;
    }
    
    onErrorOccurred(callback) {
        this.onError = callback;
    }
}

export default PythonBridgeReal;
