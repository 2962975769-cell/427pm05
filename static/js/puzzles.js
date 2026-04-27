const Puzzles = {
    puzzles: [
        {
            id: 'puzzle_1',
            name: '七星聚会',
            description: '红先胜，经典古谱残局',
            difficulty: 'hard',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '3_2': { type: 'rook', color: 'red', chinese_name: '车' },
                '5_2': { type: 'rook', color: 'red', chinese_name: '车' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '3_7': { type: 'rook', color: 'black', chinese_name: '车' },
                '5_7': { type: 'rook', color: 'black', chinese_name: '车' },
                '1_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
                '7_3': { type: 'pawn', color: 'red', chinese_name: '兵' },
                '1_6': { type: 'pawn', color: 'black', chinese_name: '卒' },
                '7_6': { type: 'pawn', color: 'black', chinese_name: '卒' }
            },
            currentPlayer: 'red',
            hints: ['车九进四', '将五平四', '车五平六']
        },
        {
            id: 'puzzle_2',
            name: '千里独行',
            description: '红先和，车兵例和士象全',
            difficulty: 'medium',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '3_0': { type: 'advisor', color: 'red', chinese_name: '仕' },
                '0_5': { type: 'rook', color: 'red', chinese_name: '车' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '3_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '5_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '2_7': { type: 'elephant', color: 'black', chinese_name: '象' },
                '6_7': { type: 'elephant', color: 'black', chinese_name: '象' }
            },
            currentPlayer: 'red',
            hints: ['车一进四', '车一平五']
        },
        {
            id: 'puzzle_3',
            name: '野马操田',
            description: '红先胜，双马胜士象全',
            difficulty: 'hard',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '0_3': { type: 'horse', color: 'red', chinese_name: '马' },
                '8_3': { type: 'horse', color: 'red', chinese_name: '马' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '3_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '5_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '2_7': { type: 'elephant', color: 'black', chinese_name: '象' },
                '6_7': { type: 'elephant', color: 'black', chinese_name: '象' }
            },
            currentPlayer: 'red',
            hints: ['马九进七', '马一进三']
        },
        {
            id: 'puzzle_4',
            name: '炮打二士',
            description: '红先胜，炮单士胜双士',
            difficulty: 'medium',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '4_3': { type: 'advisor', color: 'red', chinese_name: '仕' },
                '4_5': { type: 'cannon', color: 'red', chinese_name: '炮' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '3_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '5_9': { type: 'advisor', color: 'black', chinese_name: '士' }
            },
            currentPlayer: 'red',
            hints: ['炮五平六', '帅五平六']
        },
        {
            id: 'puzzle_5',
            name: '独卒擒王',
            description: '红先胜，单卒胜单士',
            difficulty: 'easy',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '4_7': { type: 'pawn', color: 'red', chinese_name: '兵' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '5_9': { type: 'advisor', color: 'black', chinese_name: '士' }
            },
            currentPlayer: 'red',
            hints: ['兵五平四', '帅五平四']
        },
        {
            id: 'puzzle_6',
            name: '双车错',
            description: '红先胜，双车攻杀',
            difficulty: 'easy',
            board: {
                '4_0': { type: 'general', color: 'red', chinese_name: '帅' },
                '0_3': { type: 'rook', color: 'red', chinese_name: '车' },
                '4_5': { type: 'rook', color: 'red', chinese_name: '车' },
                '4_9': { type: 'general', color: 'black', chinese_name: '将' },
                '3_9': { type: 'advisor', color: 'black', chinese_name: '士' },
                '5_9': { type: 'advisor', color: 'black', chinese_name: '士' }
            },
            currentPlayer: 'red',
            hints: ['车一进六', '车五平四']
        }
    ],
    
    getPuzzle(id) {
        return this.puzzles.find(p => p.id === id);
    },
    
    getAllPuzzles() {
        return this.puzzles;
    },
    
    renderPuzzleList() {
        const container = document.getElementById('puzzles-list');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.puzzles.forEach(puzzle => {
            const difficultyClass = {
                easy: 'difficulty-easy',
                medium: 'difficulty-medium',
                hard: 'difficulty-hard'
            }[puzzle.difficulty];
            
            const difficultyName = {
                easy: '简单',
                medium: '中等',
                hard: '困难'
            }[puzzle.difficulty];
            
            const puzzleEl = document.createElement('div');
            puzzleEl.className = 'puzzle-item';
            puzzleEl.innerHTML = `
                <div class="puzzle-header">
                    <h3>${puzzle.name}</h3>
                    <span class="puzzle-difficulty ${difficultyClass}">${difficultyName}</span>
                </div>
                <p class="puzzle-desc">${puzzle.description}</p>
                <button class="start-puzzle-btn menu-btn primary" data-id="${puzzle.id}">开始挑战</button>
            `;
            
            const startBtn = puzzleEl.querySelector('.start-puzzle-btn');
            startBtn.onclick = () => this.startPuzzle(puzzle.id);
            
            container.appendChild(puzzleEl);
        });
    },
    
    startPuzzle(id) {
        const puzzle = this.getPuzzle(id);
        if (!puzzle) return;
        
        document.getElementById('puzzles-panel').classList.remove('active');
        
        Game.startGame('puzzle', {
            board: puzzle.board,
            currentPlayer: puzzle.currentPlayer,
            puzzleId: id,
            hints: puzzle.hints
        });
    }
};
