class WebSocketService {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.reconnectInterval = 2000; // 重新连接间隔时间（毫秒）
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.connectListener = (isConnect) => {};
    this.messagelistener = (message) => {};
    this.listeners = new Set()
    this.isConnecting = false;
  }

  connect() {
    if (this.isConnecting) return;

    this.isConnecting = true;
    this.reconnectAttempts = 0;

    this._createSocket();
  }

  _createSocket() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      // console.log('WebSocket连接成功');
      this.isConnecting = false;
      this.reconnectAttempts = 0;
      this.connectListener(true);
      // this.notifyListeners(JSON.stringify({ isConnect: true }));
    };

    this.socket.onmessage = (event) => {
      if(event.data) {
        if(event.data === 'ping'){
          this.sendMessage('pong')
          return
        }
        // console.log('WebSocket收到消息')
        this.notifyListeners(event.data);
        this.messagelistener(event.data);
      }
    };

    this.socket.onclose = (event) => {
      // console.log('WebSocket连接关闭:', event.code, event.reason);
      // this.notifyListeners(JSON.stringify({ isConnect: false }));
      this.connectListener(false);
      this._handleClose(event);
    };

    this.socket.onerror = (error) => {
      // console.error('WebSocket连接失败:', error);
      // this.notifyListeners(JSON.stringify({ isConnect: false }));
      this.connectListener(false);
      this._handleClose();
    };
  }

  _handleClose(event) {
    this.isConnecting = false;
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connect();
      }, this.reconnectInterval);
    } else {
      console.warn('Max reconnect attempts reached.');
    }
  }

  sendMessage(message, callback) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(message);
      callback && callback();
    } else {
      console.error('WebSocket is not open, unable to send message');
    }
  }

  setConnectListener(listener) {
    this.connectListener = listener;
  }

  setMessageListener(listener) {
    this.messagelistener = listener;
  }

  addListener(listener) {
    this.listeners.add(listener);
  }

  removeListener(listener) {
    this.listeners.delete(listener);
  }

  notifyListeners(message) {
    this.listeners.forEach(listener => listener(message));
  }

  close() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export default WebSocketService;