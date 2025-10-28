export class WebSocketService {
  private static instance: WebSocketService | null = null;
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private eventListeners: Map<string, Function[]> = new Map();

  private constructor() {}

  static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  connect(userId: string, familyId: string): Promise<void> {
    const url = `ws://localhost:3001/chat?userId=${userId}&familyId=${familyId}`;
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(url);
        
        this.ws.onopen = () => {
          this.reconnectAttempts = 0;
          this.emit('connection_status', { status: 'connected' });
          resolve();
        };
        
        this.ws.onerror = (error) => {
          this.emit('connection_status', { status: 'disconnected' });
          reject(error);
        };
        
        this.ws.onclose = () => {
          this.emit('connection_status', { status: 'disconnected' });
          this.handleReconnect(userId, familyId);
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleReconnect(userId: string, familyId: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      this.emit('connection_status', { status: 'connecting' });
      setTimeout(() => {
        this.connect(userId, familyId);
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  private handleMessage(data: any): void {
    switch (data.type) {
      case 'new_message':
        this.emit('new_message', data.payload);
        break;
      case 'typing_indicator':
        this.emit('typing_indicator', data.payload);
        break;
      case 'channel_update':
        this.emit('channel_update', data.payload);
        break;
      default:
        console.log('Unknown message type:', data.type);
    }
  }

  send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  sendMessage(channelId: string, content: string, type: string = 'text'): void {
    this.send({
      type: 'send_message',
      payload: {
        channelId,
        content,
        type,
      },
    });
  }

  sendTypingIndicator(channelId: string, isTyping: boolean): void {
    this.send({
      type: 'typing_indicator',
      payload: {
        channelId,
        isTyping,
      },
    });
  }

  joinChannel(channelId: string): void {
    this.send({
      type: 'join_channel',
      payload: {
        channelId,
      },
    });
  }

  leaveChannel(channelId: string): void {
    this.send({
      type: 'leave_channel',
      payload: {
        channelId,
      },
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.eventListeners.clear();
  }

  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }
}