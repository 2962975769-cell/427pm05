const Storage = {
    settings: null,
    savedGames: null,
    stats: null,
    
    init() {
        this.loadSettings();
        this.loadSavedGames();
        this.loadStats();
    },
    
    loadSettings() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.SETTINGS);
            if (saved) {
                this.settings = { ...CONFIG.DEFAULT_SETTINGS, ...JSON.parse(saved) };
            } else {
                this.settings = { ...CONFIG.DEFAULT_SETTINGS };
            }
        } catch (e) {
            console.error('Failed to load settings:', e);
            this.settings = { ...CONFIG.DEFAULT_SETTINGS };
        }
        return this.settings;
    },
    
    saveSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings));
            return true;
        } catch (e) {
            console.error('Failed to save settings:', e);
            return false;
        }
    },
    
    loadSavedGames() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.SAVED_GAMES);
            this.savedGames = saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Failed to load saved games:', e);
            this.savedGames = [];
        }
        return this.savedGames;
    },
    
    saveGame(gameData) {
        const game = {
            id: Utils.generateId(),
            date: new Date().toISOString(),
            mode: gameData.mode || 'local',
            difficulty: gameData.difficulty || null,
            pgn: gameData.pgn || '',
            board: gameData.board || null,
            history: gameData.history || [],
            result: gameData.result || 'playing',
            winner: gameData.winner || null
        };
        
        this.savedGames.unshift(game);
        
        if (this.savedGames.length > 50) {
            this.savedGames = this.savedGames.slice(0, 50);
        }
        
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.SAVED_GAMES, JSON.stringify(this.savedGames));
            return game.id;
        } catch (e) {
            console.error('Failed to save game:', e);
            return null;
        }
    },
    
    loadGame(id) {
        return this.savedGames.find(g => g.id === id);
    },
    
    deleteGame(id) {
        const index = this.savedGames.findIndex(g => g.id === id);
        if (index !== -1) {
            this.savedGames.splice(index, 1);
            try {
                localStorage.setItem(CONFIG.STORAGE_KEYS.SAVED_GAMES, JSON.stringify(this.savedGames));
                return true;
            } catch (e) {
                console.error('Failed to delete game:', e);
                return false;
            }
        }
        return false;
    },
    
    saveCurrentGame(gameData) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.CURRENT_GAME, JSON.stringify(gameData));
            return true;
        } catch (e) {
            console.error('Failed to save current game:', e);
            return false;
        }
    },
    
    loadCurrentGame() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.CURRENT_GAME);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.error('Failed to load current game:', e);
            return null;
        }
    },
    
    clearCurrentGame() {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.CURRENT_GAME);
    },
    
    loadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.STATS);
            this.stats = saved ? JSON.parse(saved) : {
                totalGames: 0,
                wins: { red: 0, black: 0 },
                draws: 0,
                aiGames: 0,
                aiWins: 0
            };
        } catch (e) {
            console.error('Failed to load stats:', e);
            this.stats = {
                totalGames: 0,
                wins: { red: 0, black: 0 },
                draws: 0,
                aiGames: 0,
                aiWins: 0
            };
        }
        return this.stats;
    },
    
    updateStats(result, winner, isAI = false) {
        this.stats.totalGames++;
        
        if (result === 'draw') {
            this.stats.draws++;
        } else if (winner) {
            this.stats.wins[winner]++;
        }
        
        if (isAI) {
            this.stats.aiGames++;
            if (winner === 'red') {
                this.stats.aiWins++;
            }
        }
        
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.STATS, JSON.stringify(this.stats));
            return true;
        } catch (e) {
            console.error('Failed to update stats:', e);
            return false;
        }
    },
    
    resetAll() {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.SETTINGS);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.SAVED_GAMES);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.CURRENT_GAME);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.STATS);
        this.init();
    }
};
