// WebSocket Service for Real-time AI Communication
// Connects frontend to ML-powered backend for intelligent base building

export interface AIMessage {
  type: string;
  data?: any;
  position?: { x: number; y: number };
  resources?: Record<string, number>;
  timestamp?: string;
}

export interface AIResponse {
  type: string;
  recommendation?: string;
  defense_score?: number;
  pattern_detected?: string;
  confidence?: number;
  [key: string]: any;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectInterval: number = 5000;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;
  private messageHandlers: Map<string, (data: AIResponse) => void> = new Map();
  private messageQueue: AIMessage[] = [];
  private isConnected: boolean = false;
  
  constructor() {
    this.connect();
  }
  
  private connect(): void {
    const wsHost = import.meta.env.VITE_WEBSOCKET_HOST || 'localhost';
    const wsPort = import.meta.env.VITE_WEBSOCKET_PORT || 8765;
    const wsUrl = `ws://${wsHost}:${wsPort}`;
    
    console.log(`🔌 Connecting to AI Backend at ${wsUrl}...`);
    
    try {
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('✅ Connected to AI Backend');
        console.log('🤖 AI Models Active - Real-time ML predictions enabled');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        
        // Send initialization message
        this.sendMessage({
          type: 'init',
          data: {
            client: 'rust-base-builder-frontend',
            version: '1.0.0',
            capabilities: ['3d-rendering', 'real-time-updates', 'ml-integration']
          }
        });
        
        // Process queued messages
        this.processMessageQueue();
      };
      
      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const response: AIResponse = JSON.parse(event.data);
          console.log('📥 AI Response:', response);
          
          // Handle different response types
          this.handleResponse(response);
          
          // Call registered handlers
          const handler = this.messageHandlers.get(response.type);
          if (handler) {
            handler(response);
          }
        } catch (error) {
          console.error('Error parsing AI response:', error);
        }
      };
      
      this.ws.onerror = (error: Event) => {
        console.error('❌ WebSocket error:', error);
      };
      
      this.ws.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        this.isConnected = false;
        this.ws = null;
        
        // Attempt reconnection
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`⏳ Reconnecting in ${this.reconnectInterval / 1000}s... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => this.connect(), this.reconnectInterval);
        } else {
          console.error('❌ Max reconnection attempts reached. Please check if the AI backend is running.');
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }
  
  private handleResponse(response: AIResponse): void {
    switch (response.type) {
      case 'connection':
        console.log('🎮 AI System Status:', response);
        break;
        
      case 'position_analysis':
        console.log(`📊 Defense Score: ${response.defense_score?.toFixed(1)}`);
        console.log(`💡 Recommendation: ${response.recommendation}`);
        break;
        
      case 'building_recommendation':
        console.log(`🏗️ Recommended Building: ${response.recommended}`);
        console.log(`📈 Confidence: ${(response.confidence! * 100).toFixed(1)}%`);
        break;
        
      case 'grid_analysis':
        console.log(`🎯 Pattern Detected: ${response.pattern_detected}`);
        console.log(`⚡ Efficiency: ${(response.efficiency_score! * 100).toFixed(1)}%`);
        break;
        
      case 'error':
        console.error('AI Error:', response.message);
        break;
    }
  }
  
  private processMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
      }
    }
  }
  
  public sendMessage(message: AIMessage): void {
    const msgWithTimestamp = {
      ...message,
      timestamp: new Date().toISOString()
    };
    
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('📤 Sending to AI:', msgWithTimestamp);
      this.ws.send(JSON.stringify(msgWithTimestamp));
    } else {
      console.warn('WebSocket not connected, queuing message');
      this.messageQueue.push(msgWithTimestamp);
    }
  }
  
  public onMessage(type: string, handler: (data: AIResponse) => void): void {
    this.messageHandlers.set(type, handler);
  }
  
  public offMessage(type: string): void {
    this.messageHandlers.delete(type);
  }
  
  // AI-specific methods
  
  public async analyzePosition(x: number, y: number, terrain: string = 'grass'): Promise<void> {
    this.sendMessage({
      type: 'analyze_position',
      position: { x, y },
      data: { terrain }
    });
  }
  
  public async recommendBuilding(
    position: { x: number; y: number },
    resources: Record<string, number>
  ): Promise<void> {
    this.sendMessage({
      type: 'recommend_building',
      position,
      resources
    });
  }
  
  public async analyzeGrid(gridData: number[][]): Promise<void> {
    this.sendMessage({
      type: 'analyze_grid',
      data: { grid_data: gridData }
    });
  }
  
  public async optimizeLayout(currentLayout: any[], goal: string = 'defense'): Promise<void> {
    this.sendMessage({
      type: 'optimize_layout',
      data: {
        current_layout: currentLayout,
        goal
      }
    });
  }
  
  public isReady(): boolean {
    return this.isConnected;
  }
  
  public getConnectionStatus(): string {
    if (this.isConnected) {
      return 'connected';
    } else if (this.reconnectAttempts > 0) {
      return 'reconnecting';
    } else {
      return 'disconnected';
    }
  }
  
  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Create singleton instance
export const wsService = new WebSocketService();

// Export for use in React components
export default wsService;

// Helper function for React hooks
export function useWebSocket() {
  return {
    sendMessage: (message: AIMessage) => wsService.sendMessage(message),
    onMessage: (type: string, handler: (data: AIResponse) => void) => wsService.onMessage(type, handler),
    offMessage: (type: string) => wsService.offMessage(type),
    analyzePosition: (x: number, y: number, terrain?: string) => wsService.analyzePosition(x, y, terrain),
    recommendBuilding: (position: { x: number; y: number }, resources: Record<string, number>) => 
      wsService.recommendBuilding(position, resources),
    analyzeGrid: (gridData: number[][]) => wsService.analyzeGrid(gridData),
    optimizeLayout: (currentLayout: any[], goal?: string) => wsService.optimizeLayout(currentLayout, goal),
    isReady: () => wsService.isReady(),
    getStatus: () => wsService.getConnectionStatus()
  };
}
