
// Enhanced AI Panel Logging Utility
export const AILogger = {
  logWebSocketSend: (panelName: string, messageType: string, data: any) => {
    console.log(`🚀 [${panelName}] Sending WebSocket message:`, {
      type: messageType,
      data: data,
      timestamp: new Date().toISOString()
    });
  },
  
  logWebSocketReceive: (panelName: string, response: any) => {
    console.log(`📥 [${panelName}] Received WebSocket response:`, {
      response: response,
      timestamp: new Date().toISOString()
    });
  },
  
  logError: (panelName: string, error: any) => {
    console.error(`❌ [${panelName}] Error:`, {
      error: error,
      timestamp: new Date().toISOString()
    });
  },
  
  logUserAction: (panelName: string, action: string, details: any) => {
    console.log(`👤 [${panelName}] User Action:`, {
      action: action,
      details: details,
      timestamp: new Date().toISOString()
    });
  }
};
