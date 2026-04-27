const Utils = {
    posToKey(x, y) {
        return `${x}_${y}`;
    },
    
    keyToPos(key) {
        const [x, y] = key.split('_').map(Number);
        return { x, y };
    },
    
    colToIndex(col) {
        return CONFIG.COL_NAMES.indexOf(col);
    },
    
    indexToCol(index) {
        return CONFIG.COL_NAMES[index];
    },
    
    rowToIndex(row) {
        return parseInt(row) - 1;
    },
    
    indexToRow(index) {
        return CONFIG.ROW_NAMES[index];
    },
    
    notationToMove(notation, color) {
        // 解析中国象棋记谱法，如：车二平五
        const pieceChars = {
            '帅': 'general', '将': 'general',
            '仕': 'advisor', '士': 'advisor',
            '相': 'elephant', '象': 'elephant',
            '马': 'horse',
            '车': 'rook',
            '炮': 'cannon',
            '兵': 'pawn', '卒': 'pawn'
        };
        
        const directionChars = {
            '进': 'forward',
            '退': 'backward',
            '平': 'horizontal'
        };
        
        const pieceChar = notation[0];
        const pieceType = pieceChars[pieceChar];
        
        if (!pieceType) return null;
        
        const startColChar = notation[1];
        const directionChar = notation[2];
        const endChar = notation[3];
        
        const direction = directionChars[directionChar];
        
        return {
            pieceType,
            startCol: this.colToIndex(startColChar),
            direction,
            endInfo: endChar
        };
    },
    
    moveToNotation(from, to, piece, captured, board) {
        const [fx, fy] = from;
        const [tx, ty] = to;
        
        const col = CONFIG.COL_NAMES[fx];
        const pieceName = CONFIG.PIECE_NAMES[piece.color][piece.type];
        
        let direction, endPart;
        
        if (fx === tx) {
            const distance = Math.abs(ty - fy);
            const isForward = (piece.color === 'red' && ty > fy) || 
                             (piece.color === 'black' && ty < fy);
            
            direction = isForward ? '进' : '退';
            
            if (['rook', 'cannon', 'pawn', 'general'].includes(piece.type)) {
                endPart = distance.toString();
            } else {
                endPart = CONFIG.COL_NAMES[tx];
            }
        } else {
            direction = '平';
            endPart = CONFIG.COL_NAMES[tx];
        }
        
        let notation = `${pieceName}${col}${direction}${endPart}`;
        
        if (captured) {
            notation += ' 吃';
        }
        
        return notation;
    },
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },
    
    generateId() {
        return Math.random().toString(36).substring(2, 10);
    },
    
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    showMessage(message, type = 'info') {
        const container = document.getElementById('message-container');
        const msgEl = document.createElement('div');
        msgEl.className = `message ${type}`;
        msgEl.textContent = message;
        container.appendChild(msgEl);
        
        setTimeout(() => {
            msgEl.style.opacity = '0';
            msgEl.style.transform = 'translateY(-20px)';
            msgEl.style.transition = 'all 0.3s';
            setTimeout(() => msgEl.remove(), 300);
        }, 2500);
    },
    
    showDialog(title, message, buttons) {
        const dialog = document.getElementById('dialog');
        const titleEl = document.getElementById('dialog-title');
        const msgEl = document.getElementById('dialog-message');
        const buttonsEl = document.getElementById('dialog-buttons');
        
        titleEl.textContent = title;
        msgEl.textContent = message;
        buttonsEl.innerHTML = '';
        
        buttons.forEach(btn => {
            const btnEl = document.createElement('button');
            btnEl.className = `menu-btn ${btn.primary ? 'primary' : ''}`;
            btnEl.textContent = btn.text;
            btnEl.onclick = () => {
                dialog.classList.remove('active');
                if (btn.onClick) btn.onClick();
            };
            buttonsEl.appendChild(btnEl);
        });
        
        dialog.classList.add('active');
    },
    
    copyToClipboard(text) {
        if (navigator.clipboard) {
            return navigator.clipboard.writeText(text);
        }
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return Promise.resolve();
    },
    
    downloadFile(content, filename, mimeType = 'text/plain') {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },
    
    readFile() {
        return new Promise((resolve) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.txt,.pgn,.json';
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsText(file);
                }
            };
            input.click();
        });
    },
    
    getQueryParam(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    },
    
    shareGame(roomId) {
        const url = `${window.location.origin}?room=${roomId}`;
        const text = `来和我下中国象棋吧！房间号：${roomId}\n${url}`;
        
        if (navigator.share) {
            navigator.share({
                title: '中国象棋对战邀请',
                text: text,
                url: url
            }).catch(() => {
                this.copyToClipboard(text);
                this.showMessage('邀请链接已复制到剪贴板', 'success');
            });
        } else {
            this.copyToClipboard(text);
            this.showMessage('邀请链接已复制到剪贴板', 'success');
        }
    }
};
