const Network = {
    socket: null,
    roomId: null,
    playerColor: null,
    isConnected: false,
    
    init() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}`;
        
        try {
            this.socket = io(url, {
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionDelayMax: 5000
            });
            
            this.bindEvents();
        } catch (error) {
            console.warn('Socket.IO not available:', error);
        }
    },
    
    bindEvents() {
        if (!this.socket) return;
        
        this.socket.on('connect', () => {
            this.isConnected = true;
            console.log('Connected to server');
        });
        
        this.socket.on('disconnect', () => {
            this.isConnected = false;
            console.log('Disconnected from server');
        });
        
        this.socket.on('room_created', (data) => {
            this.roomId = data.room_id;
            this.playerColor = data.player;
            Game.playerColor = data.player;
            
            document.getElementById('current-room-id').textContent = data.room_id;
            document.getElementById('room-id-display').style.display = 'block';
            
            Utils.showMessage(`房间已创建，房间号：${data.room_id}`, 'success');
        });
        
        this.socket.on('room_joined', (data) => {
            this.roomId = data.room_id;
            this.playerColor = data.player;
            Game.playerColor = data.player;
            
            Utils.showMessage(`已加入房间，您是${data.player === 'red' ? '红方' : '黑方'}`, 'success');
            
            document.getElementById('online-menu').classList.remove('active');
            Game.startGame('online');
        });
        
        this.socket.on('player_left', (data) => {
            Utils.showMessage('对手已离开', 'warning');
        });
        
        this.socket.on('opponent_move', (data) => {
            const move = data.move;
            if (move && Game.currentPlayer === Game.playerColor) {
                Game.makeLocalMove(move.from, move.to);
                Game.updateTurnDisplay();
            }
        });
        
        this.socket.on('game_result', (data) => {
            Utils.showMessage(data.result, 'info');
        });
        
        this.socket.on('chat_received', (data) => {
            Utils.showMessage(`${data.player === 'red' ? '红方' : '黑方'}: ${data.message}`, 'info');
        });
        
        this.socket.on('error', (data) => {
            Utils.showMessage(data.message, 'error');
        });
    },
    
    createRoom() {
        if (!this.socket) {
            Utils.showMessage('联网功能不可用', 'error');
            return;
        }
        
        this.socket.emit('create_room');
    },
    
    joinRoom(roomId) {
        if (!this.socket) {
            Utils.showMessage('联网功能不可用', 'error');
            return;
        }
        
        if (!roomId || roomId.length < 4) {
            Utils.showMessage('请输入有效的房间号', 'warning');
            return;
        }
        
        this.socket.emit('join_room', { room_id: roomId });
    },
    
    sendMove(from, to, captured) {
        if (!this.socket || !this.roomId) return;
        
        this.socket.emit('online_move', {
            room_id: this.roomId,
            move: {
                from: from,
                to: to,
                captured: captured ? captured.chinese_name : null
            }
        });
    },
    
    sendChat(message) {
        if (!this.socket || !this.roomId) return;
        
        this.socket.emit('chat_message', {
            room_id: this.roomId,
            message: message
        });
    },
    
    leaveRoom() {
        if (!this.socket || !this.roomId) return;
        
        this.socket.emit('leave_room', { room_id: this.roomId });
        this.roomId = null;
        this.playerColor = null;
    }
};
