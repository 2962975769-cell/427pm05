const Game = {
    gameId: null,
    mode: 'local',
    difficulty: 'medium',
    currentPlayer: 'red',
    boardState: {},
    history: [],
    selectedPosition: null,
    validMoves: [],
    lastMove: null,
    gameStatus: 'playing',
    winner: null,
    isPaused: false,
    playerColor: 'red',
    isReplaying: false,
    replayStep: -1,
    replayInterval: null,
    timer: null,
    redTime: 0,
    blackTime: 0,
    moveTime: 0,
    
    init() {
        BoardRenderer.init();
        BoardRenderer.setOnClickCallback((x, y) => this.handleBoardClick(x, y));
        
        this.bindEvents();
        this.applySettings();
    },
    
    bindEvents() {
        const settings = Storage.settings;
        
        document.querySelectorAll('.skin-option').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.skin-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                settings.skin = btn.dataset.skin;
                BoardRenderer.skin = settings.skin;
                document.body.className = `skin-${settings.skin}`;
                BoardRenderer.render();
            };
        });
        
        document.querySelectorAll('.piece-skin').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.piece-skin').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                settings.pieceStyle = btn.dataset.piece;
            };
        });
        
        const scaleSlider = document.getElementById('board-scale');
        const scaleValue = document.getElementById('scale-value');
        if (scaleSlider && scaleValue) {
            scaleSlider.value = settings.boardScale;
            scaleValue.textContent = settings.boardScale + '%';
            scaleSlider.oninput = () => {
                settings.boardScale = parseInt(scaleSlider.value);
                scaleValue.textContent = settings.boardScale + '%';
                BoardRenderer.scale = settings.boardScale / 100;
                BoardRenderer.resize();
            };
        }
        
        const volumeSlider = document.getElementById('sound-volume');
        if (volumeSlider) {
            volumeSlider.value = settings.soundVolume;
            volumeSlider.oninput = () => {
                settings.soundVolume = parseInt(volumeSlider.value);
                Sound.setVolume(settings.soundVolume);
            };
        }
        
        this.bindToggle('show-coords', 'showCoords');
        this.bindToggle('show-valid-moves', 'showValidMoves');
        this.bindToggle('show-last-move', 'showLastMove');
        this.bindToggle('sound-enabled', 'soundEnabled');
        this.bindToggle('timer-enabled', 'timerEnabled');
        this.bindToggle('confirm-moves', 'confirmMoves');
        this.bindToggle('auto-flip', 'autoFlip');
    },
    
    bindToggle(id, settingKey) {
        const checkbox = document.getElementById(id);
        if (checkbox) {
            checkbox.checked = Storage.settings[settingKey];
            checkbox.onchange = () => {
                Storage.settings[settingKey] = checkbox.checked;
                
                if (settingKey === 'soundEnabled') {
                    Sound.setEnabled(checkbox.checked);
                } else if (settingKey === 'showCoords') {
                    BoardRenderer.updateCoordinates();
                }
            };
        }
    },
    
    applySettings() {
        const settings = Storage.settings;
        
        document.querySelectorAll('.skin-option').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.skin === settings.skin);
        });
        
        document.querySelectorAll('.piece-skin').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.piece === settings.pieceStyle);
        });
        
        BoardRenderer.applySettings();
        
        Sound.setEnabled(settings.soundEnabled);
        Sound.setVolume(settings.soundVolume);
    },
    
    async startGame(mode, options = {}) {
        this.mode = mode;
        this.difficulty = options.difficulty || 'medium';
        this.isReplaying = false;
        
        this.hideAllMenus();
        document.getElementById('game-container').classList.add('active');
        
        this.resetTimer();
        
        try {
            let response;
            
            if (mode === 'puzzle' && options.board) {
                this.boardState = options.board;
                this.currentPlayer = options.currentPlayer || 'red';
                this.history = [];
                this.selectedPosition = null;
                this.validMoves = [];
                this.lastMove = null;
                this.gameStatus = 'playing';
                this.winner = null;
                
                BoardRenderer.setBoardState(this.boardState);
                BoardRenderer.clearSelection();
                
                this.updateTurnDisplay();
                Utils.showMessage('残局开始！红方先走', 'info');
                return;
            } else {
                response = await fetch('/api/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: mode === 'ai' ? 'ai' : 'local',
                        difficulty: this.difficulty
                    })
                });
            }
            
            const data = await response.json();
            
            if (data.success) {
                this.gameId = data.game_id;
                this.boardState = data.board || {};
                this.currentPlayer = data.current_player || 'red';
                this.history = [];
                this.selectedPosition = null;
                this.validMoves = [];
                this.lastMove = null;
                this.gameStatus = 'playing';
                this.winner = null;
                
                BoardRenderer.setBoardState(this.boardState);
                BoardRenderer.clearSelection();
                
                this.updateModeDisplay();
                this.updateTurnDisplay();
                
                if (mode === 'ai') {
                    Utils.showMessage(`人机对战开始 - ${CONFIG.DIFFICULTY[this.difficulty].name}难度`, 'info');
                } else {
                    Utils.showMessage('游戏开始！红方先走', 'info');
                }
            }
        } catch (error) {
            console.error('Failed to start game:', error);
            Utils.showMessage('无法连接到服务器，使用本地模式', 'warning');
            this.startLocalGame();
        }
    },
    
    startLocalGame() {
        this.boardState = this.getDefaultBoard();
        this.currentPlayer = 'red';
        this.history = [];
        this.selectedPosition = null;
        this.validMoves = [];
        this.lastMove = null;
        this.gameStatus = 'playing';
        this.winner = null;
        
        BoardRenderer.setBoardState(this.boardState);
        BoardRenderer.clearSelection();
        
        this.updateModeDisplay();
        this.updateTurnDisplay();
    },
    
    getDefaultBoard() {
        return {
            '0_0': { type: 'rook', color: 'red', chinese_name: '车' },
            '1_0': { type: 'horse', color: 'red', chinese_name: '马' },
            '2_0': { type: 'elephant', color: 'red', chinese_name: '相' },
            '3_0': { type: 'advisor', color: 'red', chinese_name: '仕' },
            '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
            '5_0': { type: 'advisor', color: 'red', chinese_name: '仕' },
            '6_0': { type: 'elephant', color: 'red', chinese_name: '相' },
            '7_0': { type: 'horse', color: 'red', chinese_name: '马' },
            '8_0': { type: 'rook', color: 'red', chinese_name: '车' },
            '1_2': { type: 'cannon', color: 'red', chinese_name: '炮' },
            '7_2': { type: 'cannon', color: 'red', chinese_name: '炮' },
            '0_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
            '2_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
            '4_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
            '6_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
            '8_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
            
            '0_9': { type: 'rook', color: 'black', chinese_name: '车' },
            '1_9': { type: 'horse', color: 'black', chinese_name: '马' },
            '2_9': { type: 'elephant', color: 'black', chinese_name: '象' },
            '3_9': { type: 'advisor', color: 'black', chinese_name: '士' },
            '4_9': { type: 'general', color: 'black', chinese_name: '将' },
            '5_9': { type: 'advisor', color: 'black', chinese_name: '士' },
            '6_9': { type: 'elephant', color: 'black', chinese_name: '象' },
            '7_9': { type: 'horse', color: 'black', chinese_name: '马' },
            '8_9': { type: 'rook', color: 'black', chinese_name: '车' },
            '1_7': { type: 'cannon', color: 'black', chinese_name: '炮' },
            '7_7': { type: 'cannon', color: 'black', chinese_name: '炮' },
            '0_6': { type: 'pawn', color: 'black', chinese_name: '卒' },
            '2_6': { type: 'pawn', color: 'black', chinese_name: '卒' },
            '4_6': { type: 'pawn', color: 'black', chinese_name: '卒' },
            '6_6': { type: 'pawn', color: 'black', chinese_name: '卒' },
            '8_6': { type: 'pawn', color: 'black', chinese_name: '卒' }
        };
    },
    
    async handleBoardClick(x, y) {
        if (this.isPaused || this.gameStatus !== 'playing' || this.isReplaying) return;
        
        if (this.mode === 'online' && this.currentPlayer !== this.playerColor) {
            Utils.showMessage('等待对手走棋', 'warning');
            return;
        }
        
        const clickedKey = Utils.posToKey(x, y);
        const clickedPiece = this.boardState[clickedKey];
        
        if (this.selectedPosition) {
            const [sx, sy] = this.selectedPosition;
            const selectedKey = Utils.posToKey(sx, sy);
            
            if (this.validMoves.some(m => m[0] === x && m[1] === y)) {
                await this.makeMove([sx, sy], [x, y]);
            } else if (clickedPiece && clickedPiece.color === this.currentPlayer) {
                this.selectPiece(x, y);
            } else {
                this.clearSelection();
            }
        } else {
            if (clickedPiece && clickedPiece.color === this.currentPlayer) {
                this.selectPiece(x, y);
            }
        }
    },
    
    async selectPiece(x, y) {
        this.selectedPosition = [x, y];
        
        Sound.playClick();
        
        if (this.gameId) {
            try {
                const response = await fetch('/api/valid_moves', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        game_id: this.gameId,
                        position: [x, y]
                    })
                });
                
                const data = await response.json();
                if (data.success) {
                    this.validMoves = data.valid_moves;
                }
            } catch (error) {
                this.validMoves = this.getLocalValidMoves(x, y);
            }
        } else {
            this.validMoves = this.getLocalValidMoves(x, y);
        }
        
        BoardRenderer.setSelected(this.selectedPosition);
        BoardRenderer.setValidMoves(this.validMoves);
    },
    
    clearSelection() {
        this.selectedPosition = null;
        this.validMoves = [];
        BoardRenderer.clearSelection();
    },
    
    async makeMove(from, to) {
        const [fx, fy] = from;
        const [tx, ty] = to;
        
        const fromKey = Utils.posToKey(fx, fy);
        const toKey = Utils.posToKey(tx, ty);
        
        const movingPiece = this.boardState[fromKey];
        const capturedPiece = this.boardState[toKey];
        
        if (Storage.settings.confirmMoves) {
            const confirmed = await new Promise(resolve => {
                Utils.showDialog(
                    '确认走棋',
                    `${movingPiece.chinese_name}从${this.positionToNotation(from)}到${this.positionToNotation(to)}${capturedPiece ? '，吃' + capturedPiece.chinese_name : ''}`,
                    [
                        { text: '取消', onClick: () => resolve(false) },
                        { text: '确认', primary: true, onClick: () => resolve(true) }
                    ]
                );
            });
            
            if (!confirmed) return;
        }
        
        if (this.gameId) {
            try {
                const response = await fetch('/api/move', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        game_id: this.gameId,
                        from: from,
                        to: to
                    })
                });
                
                const data = await response.json();
                
                if (!data.success) {
                    Utils.showMessage(data.error || '走法无效', 'error');
                    return;
                }
                
                this.processMoveResult(data, from, to, capturedPiece);
                
                if (data.ai_move && this.mode === 'ai') {
                    await Utils.sleep(500);
                    await this.animateMove(
                        data.ai_move.from[0], data.ai_move.from[1],
                        data.ai_move.to[0], data.ai_move.to[1],
                        data.ai_move.captured !== null
                    );
                    this.currentPlayer = data.current_player;
                    this.boardState = data.board;
                    this.history = data.history || [];
                    BoardRenderer.setBoardState(this.boardState);
                    BoardRenderer.setLastMove(data.ai_move.from, data.ai_move.to);
                    this.lastMove = data.ai_move;
                }
            } catch (error) {
                console.error('Move error:', error);
                this.makeLocalMove(from, to);
            }
        } else {
            this.makeLocalMove(from, to);
        }
        
        if (this.mode === 'online') {
            Network.sendMove(from, to, capturedPiece);
        }
        
        this.clearSelection();
        this.updateTurnDisplay();
        this.resetMoveTimer();
    },
    
    makeLocalMove(from, to) {
        const [fx, fy] = from;
        const [tx, ty] = to;
        
        const fromKey = Utils.posToKey(fx, fy);
        const toKey = Utils.posToKey(tx, ty);
        
        const movingPiece = this.boardState[fromKey];
        const capturedPiece = this.boardState[toKey];
        
        this.boardState[toKey] = { ...movingPiece };
        delete this.boardState[fromKey];
        
        const moveRecord = {
            from: from,
            to: to,
            player: this.currentPlayer,
            piece: movingPiece,
            captured: capturedPiece,
            notation: Utils.moveToNotation(from, to, movingPiece, capturedPiece, this.boardState)
        };
        this.history.push(moveRecord);
        
        this.lastMove = { from, to };
        this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
        
        this.updateGameDisplay(moveRecord);
        
        Sound.playMove();
        if (capturedPiece) {
            Sound.playCapture();
        }
        
        BoardRenderer.setBoardState(this.boardState);
        BoardRenderer.setLastMove(from, to);
        
        this.updateCapturedDisplay();
    },
    
    processMoveResult(data, from, to, capturedPiece) {
        if (data.board) {
            this.boardState = data.board;
        }
        if (data.current_player !== undefined) {
            this.currentPlayer = data.current_player;
        }
        if (data.history) {
            this.history = data.history;
        }
        
        this.lastMove = { from, to };
        
        if (data.game_status && data.game_status !== 'playing') {
            this.gameStatus = data.game_status;
            this.winner = data.winner;
            
            setTimeout(() => {
                this.showGameResult(data.message || '游戏结束');
            }, 500);
        }
        
        this.updateGameDisplay(data.move);
        
        Sound.playMove();
        if (data.move && data.move.captured) {
            Sound.playCapture();
        }
        if (data.move && data.move.is_check) {
            Sound.playCheck();
            if (data.move.is_checkmate) {
                Sound.playCheckmate();
            }
        }
        
        BoardRenderer.setBoardState(this.boardState);
        BoardRenderer.setLastMove(from, to);
        
        if (data.move && data.move.is_check) {
            const generalPos = this.findGeneralPosition(this.currentPlayer);
            if (generalPos) {
                BoardRenderer.setCheck(generalPos);
            }
        }
        
        this.updateCapturedDisplay();
    },
    
    updateGameDisplay(move) {
        if (move && move.is_checkmate) {
            Utils.showMessage('将死！', 'warning');
        } else if (move && move.is_check) {
            Utils.showMessage('将军！', 'warning');
        }
    },
    
    findGeneralPosition(color) {
        for (const [key, piece] of Object.entries(this.boardState)) {
            if (piece.type === 'general' && piece.color === color) {
                const { x, y } = Utils.keyToPos(key);
                return [x, y];
            }
        }
        return null;
    },
    
    updateModeDisplay() {
        const display = document.getElementById('game-mode-display');
        if (display) {
            if (this.mode === 'ai') {
                display.textContent = `人机对战 - ${CONFIG.DIFFICULTY[this.difficulty].name}`;
            } else if (this.mode === 'online') {
                display.textContent = '联网对战';
            } else if (this.mode === 'puzzle') {
                display.textContent = '残局挑战';
            } else {
                display.textContent = '本地双人对战';
            }
        }
    },
    
    updateTurnDisplay() {
        const display = document.getElementById('current-turn-display');
        if (display) {
            if (this.gameStatus !== 'playing') {
                display.textContent = this.winner 
                    ? `${this.winner === 'red' ? '红方' : '黑方'}获胜`
                    : '和棋';
                display.style.color = this.winner === 'red' ? '#c41e3a' : '#1a1a2e';
            } else {
                display.textContent = this.currentPlayer === 'red' ? '红方回合' : '黑方回合';
                display.style.color = this.currentPlayer === 'red' ? '#c41e3a' : '#1a1a2e';
            }
        }
    },
    
    updateCapturedDisplay() {
        const redCaptured = document.getElementById('red-captured');
        const blackCaptured = document.getElementById('black-captured');
        
        if (redCaptured) {
            const capturedByRed = this.history
                .filter(h => h.player === 'red' && h.captured)
                .map(h => h.captured.chinese_name);
            redCaptured.innerHTML = capturedByRed.map(c => `<span>${c}</span>`).join('');
        }
        
        if (blackCaptured) {
            const capturedByBlack = this.history
                .filter(h => h.player === 'black' && h.captured)
                .map(h => h.captured.chinese_name);
            blackCaptured.innerHTML = capturedByBlack.map(c => `<span>${c}</span>`).join('');
        }
    },
    
    showGameResult(message) {
        Utils.showDialog(
            '游戏结束',
            message,
            [
                { text: '返回菜单', onClick: () => this.exitToMenu() },
                { text: '再来一局', primary: true, onClick: () => this.restartGame() }
            ]
        );
    },
    
    async undoMove() {
        if (this.history.length === 0) {
            Utils.showMessage('没有可悔的棋', 'warning');
            return;
        }
        
        let steps = 1;
        if (this.mode === 'ai') {
            steps = this.history.length >= 2 ? 2 : 1;
        }
        
        if (this.gameId) {
            try {
                const response = await fetch('/api/undo', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        game_id: this.gameId,
                        steps: steps
                    })
                });
                
                const data = await response.json();
                if (data.success) {
                    this.boardState = data.board;
                    this.currentPlayer = data.current_player;
                    this.history = data.history || [];
                    this.gameStatus = 'playing';
                    this.winner = null;
                    this.lastMove = null;
                    
                    BoardRenderer.setBoardState(this.boardState);
                    BoardRenderer.clearSelection();
                    
                    this.updateTurnDisplay();
                    this.updateCapturedDisplay();
                    
                    Utils.showMessage(`悔棋${steps}步`, 'success');
                }
            } catch (error) {
                console.error('Undo error:', error);
            }
        }
    },
    
    requestDraw() {
        if (this.gameStatus !== 'playing') return;
        
        if (this.mode === 'local') {
            Utils.showDialog(
                '求和',
                '双方同意和棋？',
                [
                    { text: '拒绝', onClick: () => {} },
                    { 
                        text: '同意', 
                        primary: true, 
                        onClick: () => {
                            this.gameStatus = 'draw';
                            this.showGameResult('和棋！');
                        }
                    }
                ]
            );
        } else {
            Utils.showMessage('求和请求已发送', 'info');
        }
    },
    
    surrender() {
        if (this.gameStatus !== 'playing') return;
        
        Utils.showDialog(
            '认输',
            '确定要认输吗？',
            [
                { text: '取消', onClick: () => {} },
                { 
                    text: '确定认输', 
                    primary: true, 
                    onClick: () => {
                        this.gameStatus = 'resigned';
                        this.winner = this.currentPlayer === 'red' ? 'black' : 'red';
                        this.showGameResult(`${this.winner === 'red' ? '红方' : '黑方'}获胜！`);
                    }
                }
            ]
        );
    },
    
    togglePause() {
        this.isPaused = !this.isPaused;
        const btn = document.getElementById('pause-btn');
        if (btn) {
            btn.textContent = this.isPaused ? '▶️ 继续' : '⏸️ 暂停';
        }
        
        if (this.isPaused) {
            Utils.showMessage('游戏已暂停', 'info');
        }
    },
    
    restartGame() {
        this.startGame(this.mode, { difficulty: this.difficulty });
    },
    
    exitToMenu() {
        this.stopTimer();
        this.hideAllMenus();
        document.getElementById('game-container').classList.remove('active');
        document.getElementById('main-menu').classList.add('active');
    },
    
    hideAllMenus() {
        document.querySelectorAll('.menu-container, .game-container, .settings-panel, .rules-panel, .history-panel, .game-menu, .custom-panel, .puzzles-panel, .library-panel').forEach(el => {
            el.classList.remove('active');
        });
    },
    
    resetTimer() {
        this.stopTimer();
        
        if (!Storage.settings.timerEnabled) return;
        
        this.redTime = Storage.settings.totalTime;
        this.blackTime = Storage.settings.totalTime;
        this.moveTime = Storage.settings.moveTime;
        
        this.updateTimerDisplay();
        
        this.timer = setInterval(() => {
            if (this.isPaused || this.gameStatus !== 'playing') return;
            
            if (this.currentPlayer === 'red') {
                this.redTime--;
            } else {
                this.blackTime--;
            }
            
            if (this.moveTime > 0) {
                this.moveTime--;
            }
            
            this.updateTimerDisplay();
            
            if (this.redTime <= 0 || this.blackTime <= 0) {
                this.stopTimer();
                this.gameStatus = 'checkmate';
                this.winner = this.redTime <= 0 ? 'black' : 'red';
                this.showGameResult(`${this.winner === 'red' ? '红方' : '黑方'}超时判负！`);
            }
        }, 1000);
    },
    
    resetMoveTimer() {
        this.moveTime = Storage.settings.moveTime;
    },
    
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    },
    
    updateTimerDisplay() {
        const redTimer = document.getElementById('red-timer');
        const blackTimer = document.getElementById('black-timer');
        
        if (redTimer) {
            redTimer.textContent = Utils.formatTime(this.redTime);
            if (this.currentPlayer === 'red' && this.redTime < 60) {
                redTimer.style.color = '#ef4444';
            } else {
                redTimer.style.color = '';
            }
        }
        
        if (blackTimer) {
            blackTimer.textContent = Utils.formatTime(this.blackTime);
            if (this.currentPlayer === 'black' && this.blackTime < 60) {
                blackTimer.style.color = '#ef4444';
            } else {
                blackTimer.style.color = '';
            }
        }
    },
    
    positionToNotation(pos) {
        const [x, y] = pos;
        return CONFIG.COL_NAMES[x] + (10 - y);
    },
    
    getLocalValidMoves(x, y) {
        return LocalRules.getLegalMoves(this.boardState, [x, y], this.currentPlayer);
    },
    
    validateLocalMove(from, to) {
        return LocalRules.validateMove(this.boardState, from, to, this.currentPlayer);
    },
    
    isLocalCheck(boardState, color) {
        return LocalRules.isInCheck(boardState, color);
    }
};

const LocalRules = {
    PIECE_MOVES: {
        general: function(x, y, color, board) {
            const moves = [];
            const palace = color === 'red' 
                ? [[3, 0], [4, 0], [5, 0], [3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [5, 2]]
                : [[3, 7], [4, 7], [5, 7], [3, 8], [4, 8], [5, 8], [3, 9], [4, 9], [5, 9]];
            
            const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            
            for (const [dx, dy] of directions) {
                const nx = x + dx;
                const ny = y + dy;
                if (this._inPalace(nx, ny, color)) {
                    const target = this._getPiece(board, nx, ny);
                    if (!target || target.color !== color) {
                        moves.push([nx, ny]);
                    }
                }
            }
            
            this._checkFacingGenerals(x, y, color, board, moves);
            
            return moves;
        },
        
        advisor: function(x, y, color, board) {
            const moves = [];
            const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            
            for (const [dx, dy] of directions) {
                const nx = x + dx;
                const ny = y + dy;
                if (this._inPalace(nx, ny, color)) {
                    const target = this._getPiece(board, nx, ny);
                    if (!target || target.color !== color) {
                        moves.push([nx, ny]);
                    }
                }
            }
            
            return moves;
        },
        
        elephant: function(x, y, color, board) {
            const moves = [];
            const directions = [[2, 2], [2, -2], [-2, 2], [-2, -2]];
            const blocks = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            
            for (let i = 0; i < directions.length; i++) {
                const [dx, dy] = directions[i];
                const [bx, by] = blocks[i];
                const nx = x + dx;
                const ny = y + dy;
                const blockX = x + bx;
                const blockY = y + by;
                
                if (nx >= 0 && nx <= 8) {
                    const inBounds = color === 'red' 
                        ? (ny >= 0 && ny <= 4)
                        : (ny >= 5 && ny <= 9);
                    
                    if (inBounds) {
                        if (!this._getPiece(board, blockX, blockY)) {
                            const target = this._getPiece(board, nx, ny);
                            if (!target || target.color !== color) {
                                moves.push([nx, ny]);
                            }
                        }
                    }
                }
            }
            
            return moves;
        },
        
        horse: function(x, y, color, board) {
            const moves = [];
            const directions = [
                [1, 2, 0, 1], [1, -2, 0, -1],
                [-1, 2, 0, 1], [-1, -2, 0, -1],
                [2, 1, 1, 0], [2, -1, 1, 0],
                [-2, 1, -1, 0], [-2, -1, -1, 0]
            ];
            
            for (const [dx, dy, bx, by] of directions) {
                const nx = x + dx;
                const ny = y + dy;
                const blockX = x + bx;
                const blockY = y + by;
                
                if (nx >= 0 && nx <= 8 && ny >= 0 && ny <= 9) {
                    if (!this._getPiece(board, blockX, blockY)) {
                        const target = this._getPiece(board, nx, ny);
                        if (!target || target.color !== color) {
                            moves.push([nx, ny]);
                        }
                    }
                }
            }
            
            return moves;
        },
        
        rook: function(x, y, color, board) {
            const moves = [];
            const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            
            for (const [dx, dy] of directions) {
                let nx = x + dx;
                let ny = y + dy;
                
                while (nx >= 0 && nx <= 8 && ny >= 0 && ny <= 9) {
                    const target = this._getPiece(board, nx, ny);
                    if (!target) {
                        moves.push([nx, ny]);
                    } else {
                        if (target.color !== color) {
                            moves.push([nx, ny]);
                        }
                        break;
                    }
                    nx += dx;
                    ny += dy;
                }
            }
            
            return moves;
        },
        
        cannon: function(x, y, color, board) {
            const moves = [];
            const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            
            for (const [dx, dy] of directions) {
                let nx = x + dx;
                let ny = y + dy;
                let hasJumped = false;
                
                while (nx >= 0 && nx <= 8 && ny >= 0 && ny <= 9) {
                    const target = this._getPiece(board, nx, ny);
                    
                    if (!target) {
                        if (!hasJumped) {
                            moves.push([nx, ny]);
                        }
                    } else {
                        if (!hasJumped) {
                            hasJumped = true;
                        } else {
                            if (target.color !== color) {
                                moves.push([nx, ny]);
                            }
                            break;
                        }
                    }
                    nx += dx;
                    ny += dy;
                }
            }
            
            return moves;
        },
        
        pawn: function(x, y, color, board) {
            const moves = [];
            const forward = color === 'red' ? [0, 1] : [0, -1];
            const crossedRiver = color === 'red' ? (y >= 5) : (y <= 4);
            
            const fx = x + forward[0];
            const fy = y + forward[1];
            
            if (fx >= 0 && fx <= 8 && fy >= 0 && fy <= 9) {
                const target = this._getPiece(board, fx, fy);
                if (!target || target.color !== color) {
                    moves.push([fx, fy]);
                }
            }
            
            if (crossedRiver) {
                for (const dx of [-1, 1]) {
                    const sx = x + dx;
                    if (sx >= 0 && sx <= 8) {
                        const target = this._getPiece(board, sx, y);
                        if (!target || target.color !== color) {
                            moves.push([sx, y]);
                        }
                    }
                }
            }
            
            return moves;
        }
    },
    
    _getPiece(board, x, y) {
        return board[`${x}_${y}`];
    },
    
    _inPalace(x, y, color) {
        if (x < 3 || x > 5) return false;
        if (color === 'red') {
            return y >= 0 && y <= 2;
        } else {
            return y >= 7 && y <= 9;
        }
    },
    
    _checkFacingGenerals(x, y, color, board, moves) {
        const opponentColor = color === 'red' ? 'black' : 'red';
        let opponentGeneral = null;
        
        for (const [key, piece] of Object.entries(board)) {
            if (piece.type === 'general' && piece.color === opponentColor) {
                const { x: ox, y: oy } = this._keyToPos(key);
                opponentGeneral = { x: ox, y: oy };
                break;
            }
        }
        
        if (opponentGeneral && x === opponentGeneral.x) {
            const minY = Math.min(y, opponentGeneral.y);
            const maxY = Math.max(y, opponentGeneral.y);
            let hasPieceBetween = false;
            
            for (let checkY = minY + 1; checkY < maxY; checkY++) {
                if (this._getPiece(board, x, checkY)) {
                    hasPieceBetween = true;
                    break;
                }
            }
            
            if (!hasPieceBetween) {
                moves.push([opponentGeneral.x, opponentGeneral.y]);
            }
        }
    },
    
    _keyToPos(key) {
        const [x, y] = key.split('_').map(Number);
        return { x, y };
    },
    
    getValidMoves(board, position) {
        const [x, y] = position;
        const piece = this._getPiece(board, x, y);
        
        if (!piece) return [];
        
        const moveFunc = this.PIECE_MOVES[piece.type];
        if (!moveFunc) return [];
        
        return moveFunc.call(this, x, y, piece.color, board);
    },
    
    isInCheck(board, color) {
        let generalPos = null;
        
        for (const [key, piece] of Object.entries(board)) {
            if (piece.type === 'general' && piece.color === color) {
                const { x, y } = this._keyToPos(key);
                generalPos = [x, y];
                break;
            }
        }
        
        if (!generalPos) return false;
        
        const opponentColor = color === 'red' ? 'black' : 'red';
        
        for (const [key, piece] of Object.entries(board)) {
            if (piece.color === opponentColor) {
                const { x, y } = this._keyToPos(key);
                const validMoves = this.getValidMoves(board, [x, y]);
                
                for (const [mx, my] of validMoves) {
                    if (mx === generalPos[0] && my === generalPos[1]) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    },
    
    _simulateMove(board, from, to) {
        const [fx, fy] = from;
        const [tx, ty] = to;
        const fromKey = `${fx}_${fy}`;
        const toKey = `${tx}_${ty}`;
        
        const newBoard = { ...board };
        
        if (newBoard[fromKey]) {
            newBoard[toKey] = { ...newBoard[fromKey] };
            delete newBoard[fromKey];
        }
        
        return newBoard;
    },
    
    getLegalMoves(board, position, currentPlayer) {
        const piece = this._getPiece(board, position[0], position[1]);
        
        if (!piece || piece.color !== currentPlayer) {
            return [];
        }
        
        const validMoves = this.getValidMoves(board, position);
        const legalMoves = [];
        
        for (const move of validMoves) {
            const simulatedBoard = this._simulateMove(board, position, move);
            if (!this.isInCheck(simulatedBoard, currentPlayer)) {
                legalMoves.push(move);
            }
        }
        
        return legalMoves;
    },
    
    validateMove(board, from, to, currentPlayer) {
        const piece = this._getPiece(board, from[0], from[1]);
        
        if (!piece) {
            return { success: false, error: '该位置没有棋子' };
        }
        
        if (piece.color !== currentPlayer) {
            return { success: false, error: '不能移动对方的棋子' };
        }
        
        const legalMoves = this.getLegalMoves(board, from, currentPlayer);
        const isValid = legalMoves.some(m => m[0] === to[0] && m[1] === to[1]);
        
        if (!isValid) {
            return { success: false, error: '非法走法' };
        }
        
        return { success: true };
    },
    
    hasLegalMoves(board, color) {
        for (const [key, piece] of Object.entries(board)) {
            if (piece.color === color) {
                const { x, y } = this._keyToPos(key);
                const legalMoves = this.getLegalMoves(board, [x, y], color);
                if (legalMoves.length > 0) {
                    return true;
                }
            }
        }
        return false;
    },
    
    isCheckmate(board, color) {
        if (!this.isInCheck(board, color)) {
            return false;
        }
        return !this.hasLegalMoves(board, color);
    },
    
    isStalemate(board, color) {
        if (this.isInCheck(board, color)) {
            return false;
        }
        return !this.hasLegalMoves(board, color);
    },
    
    getGameStatus(board, currentPlayer) {
        const status = {
            in_check: this.isInCheck(board, currentPlayer),
            checkmate: false,
            stalemate: false,
            game_over: false,
            winner: null,
            message: ''
        };
        
        if (this.isCheckmate(board, currentPlayer)) {
            status.checkmate = true;
            status.game_over = true;
            status.winner = currentPlayer === 'black' ? 'red' : 'black';
            status.message = `${status.winner === 'red' ? '红方' : '黑方'}将死获胜！`;
        } else if (this.isStalemate(board, currentPlayer)) {
            status.stalemate = true;
            status.game_over = true;
            status.message = '困毙作和！';
        }
        
        return status;
    }
};

Game.showMoveHistory = function() {
        const panel = document.getElementById('move-history-panel');
        const list = document.getElementById('history-list');
        
        list.innerHTML = '';
        
        this.history.forEach((move, index) => {
            const moveEl = document.createElement('div');
            moveEl.className = `move-item ${index === this.replayStep ? 'current' : ''}`;
            moveEl.innerHTML = `
                <span class="move-number">${Math.floor(index / 2) + 1}${index % 2 === 0 ? '.' : '..'}</span>
                <span class="move-notation">${move.notation || ''}</span>
                <span class="move-player ${move.player}">${move.player === 'red' ? '红' : '黑'}</span>
                ${move.is_check ? '<span class="move-check">将</span>' : ''}
            `;
            
            moveEl.onclick = () => this.jumpToMove(index);
            list.appendChild(moveEl);
        });
        
        panel.classList.add('active');
};

Game.jumpToMove = async function(step) {
        if (step < 0 || step >= this.history.length) return;
        
        this.isReplaying = true;
        this.replayStep = step;
        
        this.boardState = this.getDefaultBoard();
        this.currentPlayer = 'red';
        
        for (let i = 0; i <= step; i++) {
            const move = this.history[i];
            const fromKey = Utils.posToKey(move.from[0], move.from[1]);
            const toKey = Utils.posToKey(move.to[0], move.to[1]);
            
            const piece = this.boardState[fromKey];
            if (piece) {
                this.boardState[toKey] = { ...piece };
                delete this.boardState[fromKey];
            }
            
            this.currentPlayer = i % 2 === 0 ? 'black' : 'red';
        }
        
        BoardRenderer.setBoardState(this.boardState);
        this.updateTurnDisplay();
        
        document.querySelectorAll('.move-item').forEach((el, i) => {
            el.classList.toggle('current', i === step);
        });
};

Game.replayStart = function() {
        this.jumpToMove(-1);
};

Game.replayPrev = function() {
        this.jumpToMove(this.replayStep - 1);
};

Game.replayNext = function() {
        this.jumpToMove(this.replayStep + 1);
};

Game.replayEnd = function() {
        this.jumpToMove(this.history.length - 1);
};

Game.toggleReplayPlay = function() {
        const btn = document.getElementById('replay-play-btn');
        
        if (this.replayInterval) {
            clearInterval(this.replayInterval);
            this.replayInterval = null;
            if (btn) btn.textContent = '▶️ 播放';
        } else {
            this.replayInterval = setInterval(() => {
                if (this.replayStep < this.history.length - 1) {
                    this.replayNext();
                } else {
                    this.toggleReplayPlay();
                }
            }, 1000);
            if (btn) btn.textContent = '⏸️ 暂停';
        }
};

Game.exportPGN = async function() {
        const pgn = await this.generatePGN();
        const fileName = `chess_game_${new Date().toISOString().slice(0, 10)}.pgn`;
        Utils.downloadFile(pgn, fileName, 'text/plain');
        Utils.showMessage('棋谱已导出', 'success');
};

Game.generatePGN = async function() {
        let pgn = `[Event "中国象棋对局"]\n`;
        pgn += `[Site "中国象棋网页版"]\n`;
        pgn += `[Date "${new Date().toISOString().slice(0, 10)}"]\n`;
        pgn += `[Mode "${this.mode}"]\n`;
        if (this.mode === 'ai') {
            pgn += `[Difficulty "${this.difficulty}"]\n`;
        }
        pgn += `[Result "${this.getResultString()}"]\n\n`;
        
        for (let i = 0; i < this.history.length; i++) {
            if (i % 2 === 0) {
                pgn += `${Math.floor(i / 2) + 1}. `;
            }
            pgn += this.history[i].notation || '';
            if (this.history[i].is_check) {
                pgn += '+';
            }
            if (this.history[i].is_checkmate) {
                pgn += '#';
            }
            pgn += ' ';
        }
        
        if (this.gameStatus !== 'playing') {
            pgn += this.getResultString();
        }
        
        return pgn;
};

Game.getResultString = function() {
        if (this.gameStatus === 'playing') return '*';
        if (this.winner === 'red') return '1-0';
        if (this.winner === 'black') return '0-1';
        return '1/2-1/2';
};

Game.saveGame = function() {
        const gameData = {
            mode: this.mode,
            difficulty: this.difficulty,
            board: this.boardState,
            history: this.history,
            currentPlayer: this.currentPlayer,
            gameStatus: this.gameStatus,
            winner: this.winner
        };
        
        const id = Storage.saveGame(gameData);
        if (id) {
            Utils.showMessage('对局已保存', 'success');
        } else {
            Utils.showMessage('保存失败', 'error');
        }
};

Game.animateMove = BoardRenderer.animateMove.bind(BoardRenderer);
