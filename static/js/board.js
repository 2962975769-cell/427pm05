const BoardRenderer = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    cellSize: 0,
    padding: 0,
    boardState: {},
    selectedPosition: null,
    validMoves: [],
    lastMove: null,
    checkPosition: null,
    scale: 1,
    skin: 'classic',
    
    init() {
        this.canvas = document.getElementById('chess-board');
        this.ctx = this.canvas.getContext('2d');
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('touchstart', (e) => this.handleTouch(e));
        
        this.applySettings();
    },
    
    resize() {
        const container = document.getElementById('board-container');
        const maxWidth = container.clientWidth - 40;
        const maxHeight = container.clientHeight - 40;
        
        const ratio = 9 / 10;
        let width, height;
        
        if (maxWidth / ratio <= maxHeight) {
            width = maxWidth;
            height = width / ratio;
        } else {
            height = maxHeight;
            width = height * ratio;
        }
        
        this.width = width * this.scale;
        this.height = height * this.scale;
        this.cellSize = (this.width - this.padding * 2) / 8;
        this.padding = this.cellSize * 0.5;
        
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.updateCoordinates();
        this.render();
    },
    
    updateCoordinates() {
        if (!Storage.settings.showCoords) return;
        
        const colCoords = document.getElementById('col-coords');
        const rowCoords = document.getElementById('row-coords');
        
        if (colCoords) {
            colCoords.innerHTML = '';
            for (let i = 0; i < 9; i++) {
                const span = document.createElement('span');
                span.textContent = CONFIG.COL_NAMES[i];
                colCoords.appendChild(span);
            }
        }
        
        if (rowCoords) {
            rowCoords.innerHTML = '';
            for (let i = 9; i >= 0; i--) {
                const span = document.createElement('span');
                span.textContent = CONFIG.ROW_NAMES[i];
                rowCoords.appendChild(span);
            }
        }
    },
    
    applySettings() {
        const settings = Storage.settings;
        this.scale = settings.boardScale / 100;
        this.skin = settings.skin;
        
        document.body.className = `skin-${this.skin}`;
        
        this.resize();
    },
    
    setBoardState(boardState) {
        this.boardState = boardState || {};
        this.render();
    },
    
    setSelected(position) {
        this.selectedPosition = position;
        this.render();
    },
    
    setValidMoves(moves) {
        this.validMoves = moves || [];
        this.render();
    },
    
    setLastMove(from, to) {
        this.lastMove = { from, to };
        this.render();
    },
    
    setCheck(position) {
        this.checkPosition = position;
        this.render();
        
        if (position) {
            this.flashCheck();
        }
    },
    
    async flashCheck() {
        const originalCheck = this.checkPosition;
        for (let i = 0; i < CONFIG.ANIMATION.checkFlashCount * 2; i++) {
            if (this.checkPosition !== originalCheck) break;
            if (i % 2 === 0) {
                this.checkPosition = null;
            } else {
                this.checkPosition = originalCheck;
            }
            this.render();
            await Utils.sleep(CONFIG.ANIMATION.checkFlashInterval);
        }
        this.checkPosition = originalCheck;
        this.render();
    },
    
    clearSelection() {
        this.selectedPosition = null;
        this.validMoves = [];
        this.render();
    },
    
    reset() {
        this.boardState = {};
        this.selectedPosition = null;
        this.validMoves = [];
        this.lastMove = null;
        this.checkPosition = null;
        this.render();
    },
    
    getCellPosition(x, y) {
        return {
            screenX: this.padding + x * this.cellSize,
            screenY: this.padding + y * this.cellSize
        };
    },
    
    getBoardPosition(screenX, screenY) {
        const x = Math.round((screenX - this.padding) / this.cellSize);
        const y = Math.round((screenY - this.padding) / this.cellSize);
        
        if (x >= 0 && x < 9 && y >= 0 && y < 10) {
            return { x, y };
        }
        return null;
    },
    
    render() {
        const ctx = this.ctx;
        const styles = this.getSkinStyles();
        
        ctx.clearRect(0, 0, this.width, this.height);
        
        this.renderBoardBackground(styles);
        this.renderGrid(styles);
        this.renderPalace(styles);
        this.renderRiver(styles);
        
        if (Storage.settings.showLastMove && this.lastMove) {
            this.renderLastMove(styles);
        }
        
        if (Storage.settings.showValidMoves) {
            this.renderValidMoves(styles);
        }
        
        if (this.checkPosition) {
            this.renderCheck(styles);
        }
        
        if (this.selectedPosition) {
            this.renderSelection(styles);
        }
        
        this.renderPieces(styles);
    },
    
    getSkinStyles() {
        const style = getComputedStyle(document.body);
        return {
            boardColor: style.getPropertyValue('--board-color').trim() || '#f0d9b5',
            lineColor: style.getPropertyValue('--board-line-color').trim() || '#8b4513',
            borderColor: style.getPropertyValue('--board-border-color').trim() || '#5c3317',
            redPieceColor: style.getPropertyValue('--red-piece-color').trim() || '#c41e3a',
            redPieceBorder: style.getPropertyValue('--red-piece-border').trim() || '#8b0000',
            blackPieceColor: style.getPropertyValue('--black-piece-color').trim() || '#1a1a2e',
            blackPieceBorder: style.getPropertyValue('--black-piece-border').trim() || '#000000',
            highlightColor: style.getPropertyValue('--highlight-color').trim() || 'rgba(0, 200, 0, 0.5)',
            lastMoveColor: style.getPropertyValue('--last-move-color').trim() || 'rgba(255, 255, 0, 0.6)',
            checkColor: style.getPropertyValue('--check-color').trim() || 'rgba(255, 0, 0, 0.4)',
            palaceColor: style.getPropertyValue('--palace-color').trim() || 'rgba(139, 69, 19, 0.1)'
        };
    },
    
    renderBoardBackground(styles) {
        const ctx = this.ctx;
        
        ctx.fillStyle = styles.boardColor;
        ctx.fillRect(0, 0, this.width, this.height);
        
        ctx.strokeStyle = styles.borderColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(this.padding / 2, this.padding / 2, 
                       this.width - this.padding, this.height - this.padding);
    },
    
    renderGrid(styles) {
        const ctx = this.ctx;
        ctx.strokeStyle = styles.lineColor;
        ctx.lineWidth = 1.5;
        
        for (let x = 0; x < 9; x++) {
            const pos = this.getCellPosition(x, 0);
            ctx.beginPath();
            ctx.moveTo(pos.screenX, this.padding);
            ctx.lineTo(pos.screenX, this.height - this.padding);
            ctx.stroke();
        }
        
        for (let y = 0; y < 10; y++) {
            const pos = this.getCellPosition(0, y);
            ctx.beginPath();
            ctx.moveTo(this.padding, pos.screenY);
            ctx.lineTo(this.width - this.padding, pos.screenY);
            ctx.stroke();
        }
    },
    
    renderPalace(styles) {
        const ctx = this.ctx;
        ctx.strokeStyle = styles.lineColor;
        ctx.lineWidth = 1.5;
        
        const bottomPalaceTop = this.getCellPosition(3, 0);
        const bottomPalaceBottom = this.getCellPosition(5, 2);
        ctx.beginPath();
        ctx.moveTo(bottomPalaceTop.screenX, bottomPalaceTop.screenY);
        ctx.lineTo(bottomPalaceBottom.screenX, bottomPalaceBottom.screenY);
        ctx.moveTo(bottomPalaceBottom.screenX, bottomPalaceTop.screenY);
        ctx.lineTo(bottomPalaceTop.screenX, bottomPalaceBottom.screenY);
        ctx.stroke();
        
        const topPalaceTop = this.getCellPosition(3, 7);
        const topPalaceBottom = this.getCellPosition(5, 9);
        ctx.beginPath();
        ctx.moveTo(topPalaceTop.screenX, topPalaceTop.screenY);
        ctx.lineTo(topPalaceBottom.screenX, topPalaceBottom.screenY);
        ctx.moveTo(topPalaceBottom.screenX, topPalaceTop.screenY);
        ctx.lineTo(topPalaceTop.screenX, topPalaceBottom.screenY);
        ctx.stroke();
    },
    
    renderRiver(styles) {
        const ctx = this.ctx;
        const riverY = this.padding + 4.5 * this.cellSize;
        
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.font = `${this.cellSize * 0.6}px "KaiTi", "STKaiti", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = styles.lineColor;
        
        const chuxiong = this.getCellPosition(1, 4.5);
        const hanjie = this.getCellPosition(7, 4.5);
        
        ctx.fillText('楚', chuxiong.screenX, chuxiong.screenY);
        ctx.fillText('河', chuxiong.screenX + this.cellSize, chuxiong.screenY);
        ctx.fillText('汉', hanjie.screenX - this.cellSize, hanjie.screenY);
        ctx.fillText('界', hanjie.screenX, hanjie.screenY);
        
        ctx.restore();
    },
    
    renderLastMove(styles) {
        const ctx = this.ctx;
        
        [this.lastMove.from, this.lastMove.to].forEach(pos => {
            const [x, y] = pos;
            const cellPos = this.getCellPosition(x, y);
            const size = this.cellSize * 0.9;
            
            ctx.fillStyle = styles.lastMoveColor;
            ctx.fillRect(
                cellPos.screenX - size / 2,
                cellPos.screenY - size / 2,
                size, size
            );
        });
    },
    
    renderValidMoves(styles) {
        const ctx = this.ctx;
        
        this.validMoves.forEach(move => {
            const [x, y] = move;
            const cellPos = this.getCellPosition(x, y);
            
            const targetPiece = this.boardState[Utils.posToKey(x, y)];
            
            if (targetPiece) {
                const radius = this.cellSize * 0.45;
                ctx.strokeStyle = styles.highlightColor;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(cellPos.screenX, cellPos.screenY, radius, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                const radius = this.cellSize * 0.15;
                ctx.fillStyle = styles.highlightColor;
                ctx.beginPath();
                ctx.arc(cellPos.screenX, cellPos.screenY, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },
    
    renderCheck(styles) {
        const ctx = this.ctx;
        const [x, y] = this.checkPosition;
        const cellPos = this.getCellPosition(x, y);
        const size = this.cellSize * 0.9;
        
        ctx.fillStyle = styles.checkColor;
        ctx.fillRect(
            cellPos.screenX - size / 2,
            cellPos.screenY - size / 2,
            size, size
        );
    },
    
    renderSelection(styles) {
        const ctx = this.ctx;
        const [x, y] = this.selectedPosition;
        const cellPos = this.getCellPosition(x, y);
        const size = this.cellSize * 0.9;
        
        ctx.strokeStyle = styles.highlightColor;
        ctx.lineWidth = 3;
        ctx.strokeRect(
            cellPos.screenX - size / 2,
            cellPos.screenY - size / 2,
            size, size
        );
    },
    
    renderPieces(styles) {
        const ctx = this.ctx;
        const pieceRadius = this.cellSize * 0.42;
        
        for (const [key, piece] of Object.entries(this.boardState)) {
            const { x, y } = Utils.keyToPos(key);
            const cellPos = this.getCellPosition(x, y);
            
            this.renderPiece(
                ctx,
                cellPos.screenX,
                cellPos.screenY,
                pieceRadius,
                piece.chinese_name,
                piece.color,
                styles
            );
        }
    },
    
    renderPiece(ctx, x, y, radius, text, color, styles) {
        const isRed = color === 'red';
        const pieceColor = isRed ? styles.redPieceColor : styles.blackPieceColor;
        const borderColor = isRed ? styles.redPieceBorder : styles.blackPieceBorder;
        
        ctx.save();
        
        ctx.fillStyle = '#fff8e1';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = pieceColor;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.strokeStyle = pieceColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, radius - 5, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = pieceColor;
        ctx.font = `bold ${radius * 0.8}px "KaiTi", "STKaiti", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
        
        ctx.restore();
    },
    
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const screenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const screenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        
        const boardPos = this.getBoardPosition(screenX, screenY);
        if (boardPos) {
            this.onCellClick(boardPos.x, boardPos.y);
        }
    },
    
    handleTouch(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const screenX = (touch.clientX - rect.left) * (this.canvas.width / rect.width);
        const screenY = (touch.clientY - rect.top) * (this.canvas.height / rect.height);
        
        const boardPos = this.getBoardPosition(screenX, screenY);
        if (boardPos) {
            this.onCellClick(boardPos.x, boardPos.y);
        }
    },
    
    onCellClick(x, y) {
        if (this.onClickCallback) {
            this.onClickCallback(x, y);
        }
    },
    
    setOnClickCallback(callback) {
        this.onClickCallback = callback;
    },
    
    async animateMove(fromX, fromY, toX, toY, isCapture) {
        const fromPos = this.getCellPosition(fromX, fromY);
        const toPos = this.getCellPosition(toX, toY);
        
        const piece = this.boardState[Utils.posToKey(fromX, fromY)];
        if (!piece) return;
        
        const duration = CONFIG.ANIMATION.moveDuration;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentX = fromPos.screenX + (toPos.screenX - fromPos.screenX) * progress;
            const currentY = fromPos.screenY + (toPos.screenY - fromPos.screenY) * progress;
            
            this.render();
            
            const styles = this.getSkinStyles();
            const pieceRadius = this.cellSize * 0.42;
            this.renderPiece(
                this.ctx,
                currentX, currentY,
                pieceRadius,
                piece.chinese_name,
                piece.color,
                styles
            );
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
        
        await Utils.sleep(duration);
    }
};
