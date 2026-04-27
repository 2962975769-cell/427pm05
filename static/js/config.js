const CONFIG = {
    API_BASE_URL: '',
    
    PIECE_TYPES: {
        'general': { name: '帅/将', value: 10000 },
        'advisor': { name: '仕/士', value: 200 },
        'elephant': { name: '相/象', value: 200 },
        'horse': { name: '马', value: 400 },
        'rook': { name: '车', value: 900 },
        'cannon': { name: '炮', value: 450 },
        'pawn': { name: '兵/卒', value: 100 }
    },
    
    PIECE_NAMES: {
        red: {
            'general': '帅',
            'advisor': '仕',
            'elephant': '相',
            'horse': '马',
            'rook': '车',
            'cannon': '炮',
            'pawn': '兵'
        },
        black: {
            'general': '将',
            'advisor': '士',
            'elephant': '象',
            'horse': '马',
            'rook': '车',
            'cannon': '炮',
            'pawn': '卒'
        }
    },
    
    COL_NAMES: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'],
    ROW_NAMES: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    
    DIFFICULTY: {
        easy: { depth: 2, randomness: 0.3, name: '初级' },
        medium: { depth: 3, randomness: 0.1, name: '中级' },
        hard: { depth: 4, randomness: 0.0, name: '高级' }
    },
    
    SKINS: {
        classic: { name: '经典', cssClass: 'skin-classic' },
        jade: { name: '青玉', cssClass: 'skin-jade' },
        wood: { name: '木质', cssClass: 'skin-wood' },
        paper: { name: '宣纸', cssClass: 'skin-paper' }
    },
    
    PIECE_STYLES: {
        standard: { name: '标准', cssClass: 'piece-style-standard' },
        artistic: { name: '艺术', cssClass: 'piece-style-artistic' },
        simple: { name: '简约', cssClass: 'piece-style-simple' }
    },
    
    DEFAULT_SETTINGS: {
        skin: 'classic',
        pieceStyle: 'standard',
        boardScale: 100,
        showCoords: true,
        showValidMoves: true,
        showLastMove: true,
        soundEnabled: true,
        soundVolume: 70,
        timerEnabled: false,
        totalTime: 900,
        moveTime: 0,
        confirmMoves: false,
        autoFlip: false
    },
    
    ANIMATION: {
        moveDuration: 300,
        captureDuration: 200,
        checkFlashCount: 3,
        checkFlashInterval: 300
    },
    
    STORAGE_KEYS: {
        SETTINGS: 'chinese_chess_settings',
        SAVED_GAMES: 'chinese_chess_games',
        CURRENT_GAME: 'chinese_chess_current',
        STATS: 'chinese_chess_stats'
    },
    
    GAME_STATUS: {
        PLAYING: 'playing',
        CHECKMATE: 'checkmate',
        STALEMATE: 'stalemate',
        DRAW: 'draw',
        RESIGNED: 'resigned',
        PAUSED: 'paused'
    }
};
