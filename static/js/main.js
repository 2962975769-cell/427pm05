const Main = {
    init() {
        Storage.init();
        Sound.init();
        Game.init();
        Network.init();
        Library.init();
        
        this.bindGlobalEvents();
        this.checkUrlParams();
    },
    
    bindGlobalEvents() {
        window.startGame = (mode, difficulty) => {
            Game.startGame(mode, { difficulty });
        };
        
        window.showAIDifficulty = () => {
            document.getElementById('main-menu').classList.remove('active');
            document.getElementById('ai-difficulty').classList.add('active');
        };
        
        window.showOnlineMenu = () => {
            document.getElementById('main-menu').classList.remove('active');
            document.getElementById('online-menu').classList.add('active');
        };
        
        window.backToMenu = () => {
            document.querySelectorAll('.menu-container').forEach(el => {
                el.classList.remove('active');
            });
            document.getElementById('main-menu').classList.add('active');
            document.getElementById('room-id-display').style.display = 'none';
        };
        
        window.createRoom = () => {
            Network.createRoom();
        };
        
        window.joinRoom = () => {
            const input = document.getElementById('room-id-input');
            const roomId = input.value.trim();
            Network.joinRoom(roomId);
        };
        
        window.copyRoomId = () => {
            const roomId = document.getElementById('current-room-id').textContent;
            Utils.copyToClipboard(roomId);
            Utils.showMessage('房间号已复制', 'success');
        };
        
        window.showPuzzles = () => {
            Puzzles.renderPuzzleList();
            document.getElementById('main-menu').classList.remove('active');
            document.getElementById('puzzles-panel').classList.add('active');
        };
        
        window.closePuzzles = () => {
            document.getElementById('puzzles-panel').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        };
        
        window.showCustomBoard = () => {
            document.getElementById('main-menu').classList.remove('active');
            document.getElementById('custom-board-panel').classList.add('active');
            this.initCustomBoard();
        };
        
        window.closeCustomBoard = () => {
            document.getElementById('custom-board-panel').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        };
        
        window.showLibrary = () => {
            document.getElementById('main-menu').classList.remove('active');
            document.getElementById('library-panel').classList.add('active');
            Library.renderContent();
        };
        
        window.closeLibrary = () => {
            document.getElementById('library-panel').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        };
        
        window.showSettings = () => {
            document.getElementById('settings-panel').classList.add('active');
            document.getElementById('overlay').classList.add('active');
        };
        
        window.closeSettings = () => {
            document.getElementById('settings-panel').classList.remove('active');
            document.getElementById('overlay').classList.remove('active');
        };
        
        window.showSettingsInGame = () => {
            document.getElementById('game-menu').classList.remove('active');
            document.getElementById('settings-panel').classList.add('active');
            document.getElementById('overlay').classList.add('active');
        };
        
        window.saveSettings = () => {
            Storage.saveSettings(Storage.settings);
            Game.applySettings();
            window.closeSettings();
            Utils.showMessage('设置已保存', 'success');
        };
        
        window.resetSettings = () => {
            Storage.settings = { ...CONFIG.DEFAULT_SETTINGS };
            Storage.saveSettings(Storage.settings);
            Game.applySettings();
            Game.bindEvents();
            Utils.showMessage('已恢复默认设置', 'success');
        };
        
        window.showRules = () => {
            document.getElementById('rules-panel').classList.add('active');
            document.getElementById('overlay').classList.add('active');
        };
        
        window.closeRules = () => {
            document.getElementById('rules-panel').classList.remove('active');
            document.getElementById('overlay').classList.remove('active');
        };
        
        window.showHistory = () => {
            this.renderHistoryPanel();
            document.getElementById('history-panel').classList.add('active');
            document.getElementById('overlay').classList.add('active');
        };
        
        window.closeHistoryPanel = () => {
            document.getElementById('history-panel').classList.remove('active');
            document.getElementById('overlay').classList.remove('active');
        };
        
        window.showGameMenu = () => {
            document.getElementById('game-menu').classList.add('active');
        };
        
        window.newGame = () => {
            document.getElementById('game-menu').classList.remove('active');
            Game.exitToMenu();
        };
        
        window.restartGame = () => {
            document.getElementById('game-menu').classList.remove('active');
            Game.restartGame();
        };
        
        window.shareGame = () => {
            document.getElementById('game-menu').classList.remove('active');
            if (Network.roomId) {
                Utils.shareGame(Network.roomId);
            } else {
                Utils.showMessage('当前对局无法分享', 'warning');
            }
        };
        
        window.exitToMenu = () => {
            document.getElementById('game-menu').classList.remove('active');
            Game.exitToMenu();
        };
        
        window.toggleSound = () => {
            const enabled = !Sound.enabled;
            Sound.setEnabled(enabled);
            Storage.settings.soundEnabled = enabled;
            
            const btn = document.getElementById('sound-btn');
            if (btn) {
                btn.textContent = enabled ? '🔊' : '🔇';
            }
        };
        
        window.undoMove = () => {
            Game.undoMove();
        };
        
        window.requestDraw = () => {
            Game.requestDraw();
        };
        
        window.surrender = () => {
            Game.surrender();
        };
        
        window.togglePause = () => {
            Game.togglePause();
        };
        
        window.showMoveHistory = () => {
            Game.showMoveHistory();
        };
        
        window.replayStart = () => {
            Game.replayStart();
        };
        
        window.replayPrev = () => {
            Game.replayPrev();
        };
        
        window.replayPlay = () => {
            Game.toggleReplayPlay();
        };
        
        window.replayNext = () => {
            Game.replayNext();
        };
        
        window.replayEnd = () => {
            Game.replayEnd();
        };
        
        window.closeHistory = () => {
            if (Game.replayInterval) {
                Game.toggleReplayPlay();
            }
            Game.isReplaying = false;
            document.getElementById('move-history-panel').classList.remove('active');
        };
        
        window.exportPGN = () => {
            Game.exportPGN();
        };
        
        window.importPGN = async () => {
            const content = await Utils.readFile();
            if (content) {
                Utils.showMessage('棋谱导入功能开发中', 'info');
            }
        };
        
        window.saveGame = () => {
            Game.saveGame();
        };
        
        window.closeAllPanels = () => {
            document.querySelectorAll('.settings-panel, .rules-panel, .history-panel, .game-menu, .custom-panel, .puzzles-panel, .library-panel').forEach(el => {
                el.classList.remove('active');
            });
            document.getElementById('overlay').classList.remove('active');
        };
        
        window.clearCustomBoard = () => {
            this.customBoardState = {};
            this.renderCustomBoard();
        };
        
        window.loadDefaultPosition = () => {
            this.customBoardState = Game.getDefaultBoard();
            this.renderCustomBoard();
        };
        
        window.startCustomGame = () => {
            Game.boardState = { ...this.customBoardState };
            Game.currentPlayer = 'red';
            Game.history = [];
            Game.gameStatus = 'playing';
            Game.winner = null;
            
            BoardRenderer.setBoardState(Game.boardState);
            BoardRenderer.clearSelection();
            
            document.getElementById('custom-board-panel').classList.remove('active');
            document.getElementById('game-container').classList.add('active');
            
            Game.updateModeDisplay();
            Game.updateTurnDisplay();
            
            Utils.showMessage('自定义棋局开始！', 'success');
        };
    },
    
    checkUrlParams() {
        const roomId = Utils.getQueryParam('room');
        if (roomId) {
            document.getElementById('room-id-input').value = roomId;
            Network.joinRoom(roomId);
        }
    },
    
    renderHistoryPanel() {
        const list = document.getElementById('history-saved-list');
        if (!list) return;
        
        const games = Storage.savedGames;
        
        if (games.length === 0) {
            list.innerHTML = '<p style="text-align: center; opacity: 0.7;">暂无保存的对局</p>';
            return;
        }
        
        list.innerHTML = '';
        
        games.forEach(game => {
            const date = new Date(game.date);
            const dateStr = date.toLocaleDateString('zh-CN');
            const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
            
            let resultText = '';
            if (game.result === 'checkmate' && game.winner) {
                resultText = `${game.winner === 'red' ? '红方' : '黑方'}胜`;
            } else if (game.result === 'draw') {
                resultText = '和棋';
            } else {
                resultText = '进行中';
            }
            
            const modeText = {
                'local': '本地双人',
                'ai': `人机对战(${CONFIG.DIFFICULTY[game.difficulty]?.name || '中级'})`,
                'puzzle': '残局挑战',
                'online': '联网对战'
            }[game.mode] || game.mode;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'saved-game-item';
            itemEl.innerHTML = `
                <div class="saved-game-info">
                    <div class="saved-game-mode">${modeText}</div>
                    <div class="saved-game-time">${dateStr} ${timeStr}</div>
                    <div class="saved-game-result">${resultText}</div>
                </div>
                <div class="saved-game-actions">
                    <button class="load-game-btn" data-id="${game.id}">加载</button>
                    <button class="delete-game-btn" data-id="${game.id}">删除</button>
                </div>
            `;
            
            const loadBtn = itemEl.querySelector('.load-game-btn');
            loadBtn.onclick = () => this.loadSavedGame(game.id);
            
            const deleteBtn = itemEl.querySelector('.delete-game-btn');
            deleteBtn.onclick = () => {
                if (confirm('确定要删除这个对局吗？')) {
                    Storage.deleteGame(game.id);
                    this.renderHistoryPanel();
                }
            };
            
            list.appendChild(itemEl);
        });
    },
    
    loadSavedGame(id) {
        const game = Storage.loadGame(id);
        if (!game) {
            Utils.showMessage('对局不存在', 'error');
            return;
        }
        
        Game.boardState = game.board || {};
        Game.history = game.history || [];
        Game.currentPlayer = game.currentPlayer || 'red';
        Game.gameStatus = game.gameStatus || 'playing';
        Game.winner = game.winner;
        Game.mode = game.mode;
        Game.difficulty = game.difficulty;
        
        document.getElementById('history-panel').classList.remove('active');
        document.getElementById('main-menu').classList.remove('active');
        document.getElementById('game-container').classList.add('active');
        
        BoardRenderer.setBoardState(Game.boardState);
        BoardRenderer.clearSelection();
        
        Game.updateModeDisplay();
        Game.updateTurnDisplay();
        Game.updateCapturedDisplay();
        
        Utils.showMessage('对局已加载', 'success');
    },
    
    initCustomBoard() {
        this.customBoardState = {};
        this.customSelectedPiece = null;
        this.customMode = 'place';
        
        const canvas = document.getElementById('custom-board-canvas');
        if (!canvas) return;
        
        this.customCanvas = canvas;
        this.customCtx = canvas.getContext('2d');
        
        const container = canvas.parentElement;
        const size = Math.min(container.clientWidth - 20, 400);
        canvas.width = size;
        canvas.height = size * 10 / 9;
        
        this.customCellSize = (canvas.width - 40) / 8;
        this.customPadding = 20;
        
        canvas.addEventListener('click', (e) => this.handleCustomBoardClick(e));
        
        document.querySelectorAll('.piece-btn').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.piece-btn, #eraser-btn').forEach(b => {
                    b.classList.remove('selected');
                });
                btn.classList.add('selected');
                
                if (btn.id === 'eraser-btn') {
                    this.customMode = 'erase';
                    this.customSelectedPiece = null;
                } else {
                    this.customMode = 'place';
                    this.customSelectedPiece = {
                        type: btn.dataset.piece,
                        color: btn.dataset.color,
                        chinese_name: CONFIG.PIECE_NAMES[btn.dataset.color][btn.dataset.piece]
                    };
                }
            };
        });
        
        this.renderCustomBoard();
    },
    
    handleCustomBoardClick(e) {
        const rect = this.customCanvas.getBoundingClientRect();
        const scaleX = this.customCanvas.width / rect.width;
        const scaleY = this.customCanvas.height / rect.height;
        
        const screenX = (e.clientX - rect.left) * scaleX;
        const screenY = (e.clientY - rect.top) * scaleY;
        
        const x = Math.round((screenX - this.customPadding) / this.customCellSize);
        const y = Math.round((screenY - this.customPadding) / this.customCellSize);
        
        if (x < 0 || x > 8 || y < 0 || y > 9) return;
        
        const key = Utils.posToKey(x, y);
        
        if (this.customMode === 'erase') {
            delete this.customBoardState[key];
        } else if (this.customSelectedPiece) {
            if (this.customSelectedPiece.type === 'general') {
                for (const [k, p] of Object.entries(this.customBoardState)) {
                    if (p.type === 'general' && p.color === this.customSelectedPiece.color) {
                        delete this.customBoardState[k];
                        break;
                    }
                }
            }
            
            this.customBoardState[key] = { ...this.customSelectedPiece };
        }
        
        this.renderCustomBoard();
    },
    
    renderCustomBoard() {
        const ctx = this.customCtx;
        const canvas = this.customCanvas;
        const cellSize = this.customCellSize;
        const padding = this.customPadding;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#f0d9b5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 1.5;
        
        for (let x = 0; x < 9; x++) {
            ctx.beginPath();
            ctx.moveTo(padding + x * cellSize, padding);
            ctx.lineTo(padding + x * cellSize, canvas.height - padding);
            ctx.stroke();
        }
        
        for (let y = 0; y < 10; y++) {
            ctx.beginPath();
            ctx.moveTo(padding, padding + y * cellSize);
            ctx.lineTo(canvas.width - padding, padding + y * cellSize);
            ctx.stroke();
        }
        
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(padding + 3 * cellSize, padding);
        ctx.lineTo(padding + 5 * cellSize, padding + 2 * cellSize);
        ctx.moveTo(padding + 5 * cellSize, padding);
        ctx.lineTo(padding + 3 * cellSize, padding + 2 * cellSize);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(padding + 3 * cellSize, canvas.height - padding - 2 * cellSize);
        ctx.lineTo(padding + 5 * cellSize, canvas.height - padding);
        ctx.moveTo(padding + 5 * cellSize, canvas.height - padding - 2 * cellSize);
        ctx.lineTo(padding + 3 * cellSize, canvas.height - padding);
        ctx.stroke();
        
        for (const [key, piece] of Object.entries(this.customBoardState)) {
            const { x, y } = Utils.keyToPos(key);
            const screenX = padding + x * cellSize;
            const screenY = padding + y * cellSize;
            const radius = cellSize * 0.4;
            
            const isRed = piece.color === 'red';
            const pieceColor = isRed ? '#c41e3a' : '#1a1a2e';
            
            ctx.fillStyle = '#fff8e1';
            ctx.beginPath();
            ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = pieceColor;
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.fillStyle = pieceColor;
            ctx.font = `bold ${radius * 0.8}px "KaiTi", "STKaiti", serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(piece.chinese_name, screenX, screenY);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Main.init();
});
