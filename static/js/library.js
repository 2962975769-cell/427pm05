const Library = {
    famousGames: [
        {
            id: 'game_1',
            name: '胡荣华 vs 吕钦',
            event: '全国象棋个人赛',
            date: '1982年',
            result: '1-0',
            pgn: ''
        },
        {
            id: 'game_2',
            name: '许银川 vs 吕钦',
            event: '五羊杯',
            date: '2005年',
            result: '1/2-1/2',
            pgn: ''
        },
        {
            id: 'game_3',
            name: '王天一 vs 郑惟桐',
            event: '碧桂园杯',
            date: '2020年',
            result: '1-0',
            pgn: ''
        }
    ],
    
    ancientBooks: [
        {
            id: 'book_1',
            name: '橘中秘',
            author: '朱晋桢',
            era: '明朝',
            description: '中国象棋经典古谱，包含全局谱、残局谱'
        },
        {
            id: 'book_2',
            name: '梅花谱',
            author: '王再越',
            era: '清朝',
            description: '中国象棋史上影响最大的全局谱'
        },
        {
            id: 'book_3',
            name: '适情雅趣',
            author: '徐芝',
            era: '明朝',
            description: '传世最广的象棋残局谱'
        }
    ],
    
    tournamentGames: [
        {
            id: 'tournament_1',
            name: '第30届五羊杯',
            year: '2010',
            games: [
                { name: '许银川 vs 洪智', result: '1-0' },
                { name: '吕钦 vs 赵鑫鑫', result: '1/2-1/2' }
            ]
        },
        {
            id: 'tournament_2',
            name: '全国象棋甲级联赛',
            year: '2023',
            games: [
                { name: '王天一 vs 郑惟桐', result: '1-0' },
                { name: '赵鑫鑫 vs 洪智', result: '1/2-1/2' }
            ]
        }
    ],
    
    currentTab: 'famous',
    
    init() {
        this.bindEvents();
    },
    
    bindEvents() {
        const tabs = document.querySelectorAll('.library-tabs .tab-btn');
        tabs.forEach(tab => {
            tab.onclick = () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentTab = tab.dataset.tab;
                this.renderContent();
            };
        });
    },
    
    renderContent() {
        const container = document.getElementById('library-content');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.currentTab === 'famous') {
            this.renderFamousGames(container);
        } else if (this.currentTab === 'ancient') {
            this.renderAncientBooks(container);
        } else if (this.currentTab === 'tournament') {
            this.renderTournamentGames(container);
        }
    },
    
    renderFamousGames(container) {
        this.famousGames.forEach(game => {
            const gameEl = document.createElement('div');
            gameEl.className = 'library-item';
            gameEl.innerHTML = `
                <div class="library-item-header">
                    <h4>${game.name}</h4>
                    <span class="result">${game.result}</span>
                </div>
                <div class="library-item-info">
                    <span class="event">${game.event}</span>
                    <span class="date">${game.date}</span>
                </div>
                <button class="view-game-btn menu-btn" data-id="${game.id}">查看棋谱</button>
            `;
            
            const viewBtn = gameEl.querySelector('.view-game-btn');
            viewBtn.onclick = () => this.loadGame(game.id);
            
            container.appendChild(gameEl);
        });
    },
    
    renderAncientBooks(container) {
        this.ancientBooks.forEach(book => {
            const bookEl = document.createElement('div');
            bookEl.className = 'library-item';
            bookEl.innerHTML = `
                <div class="library-item-header">
                    <h4>${book.name}</h4>
                </div>
                <div class="library-item-info">
                    <span class="author">作者：${book.author}</span>
                    <span class="era">年代：${book.era}</span>
                </div>
                <p class="library-item-desc">${book.description}</p>
                <button class="view-book-btn menu-btn" data-id="${book.id}">查看精选</button>
            `;
            
            const viewBtn = bookEl.querySelector('.view-book-btn');
            viewBtn.onclick = () => Utils.showMessage('棋谱内容加载中...', 'info');
            
            container.appendChild(bookEl);
        });
    },
    
    renderTournamentGames(container) {
        this.tournamentGames.forEach(tournament => {
            const tournamentEl = document.createElement('div');
            tournamentEl.className = 'library-item tournament-item';
            
            let gamesHtml = '';
            tournament.games.forEach(game => {
                gamesHtml += `
                    <div class="tournament-game">
                        <span class="game-name">${game.name}</span>
                        <span class="game-result">${game.result}</span>
                    </div>
                `;
            });
            
            tournamentEl.innerHTML = `
                <div class="library-item-header">
                    <h4>${tournament.name}</h4>
                    <span class="year">${tournament.year}</span>
                </div>
                <div class="tournament-games">
                    ${gamesHtml}
                </div>
            `;
            
            container.appendChild(tournamentEl);
        });
    },
    
    loadGame(id) {
        Utils.showMessage('棋谱加载功能开发中', 'info');
    }
};
