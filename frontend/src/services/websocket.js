import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) return;

    this.socket = io(process.env.REACT_APP_WS_URL || 'ws://localhost:8000', {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.emit('connected', { status: 'connected' });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.emit('disconnected', { reason });
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    });

    // Task events
    this.socket.on('task_created', (data) => {
      toast.success(`New task created: ${data.lesson_name}`);
      this.emit('task_created', data);
    });

    this.socket.on('task_updated', (data) => {
      this.emit('task_updated', data);
    });

    this.socket.on('stage_updated', (data) => {
      this.emit('stage_updated', data);
    });

    this.socket.on('task_completed', (data) => {
      toast.success(`Task completed: ${data.lesson_name}`);
      this.emit('task_completed', data);
    });

    // Reminder events
    this.socket.on('reminder_sent', (data) => {
      this.emit('reminder_sent', data);
    });

    this.socket.on('task_overdue', (data) => {
      toast.error(`Task overdue: ${data.lesson_name}`);
      this.emit('task_overdue', data);
    });

    // Notification events
    this.socket.on('notification', (data) => {
      const { type, message, title } = data;
      
      switch(type) {
        case 'success':
          toast.success(message, { title });
          break;
        case 'error':
          toast.error(message, { title });
          break;
        case 'warning':
          toast(message, { 
            icon: '⚠️',
            title 
          });
          break;
        default:
          toast(message, { title });
      }
      
      this.emit('notification', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
    
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  removeAllListeners(event) {
    if (event && this.listeners.has(event)) {
      this.listeners.delete(event);
    }
    
    if (this.socket) {
      this.socket.removeAllListeners(event);
    }
  }
}

export default new WebSocketService();