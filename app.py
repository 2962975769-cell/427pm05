from flask import Flask, render_template, request, jsonify
import json
import uuid
import os
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'chinese-chess-secret-key-2024'

games = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/init', methods=['POST'])
def init_game():
    data = request.json
    game_type = data.get('type', 'local')
    difficulty = data.get('difficulty', 'medium')
    
    game_id = str(uuid.uuid4())
    
    if game_type == 'ai':
        from chess.game import ChessGame
        game = ChessGame(mode='ai', difficulty=difficulty)
        games[game_id] = game
        return jsonify({
            'success': True,
            'game_id': game_id,
            'board': game.get_board_state(),
            'current_player': game.current_player
        })
    
    return jsonify({'success': True, 'game_id': game_id})

@app.route('/api/move', methods=['POST'])
def make_move():
    data = request.json
    game_id = data.get('game_id')
    from_pos = data.get('from')
    to_pos = data.get('to')
    
    if game_id not in games:
        return jsonify({'success': False, 'error': 'Game not found'})
    
    game = games[game_id]
    result = game.move_piece(from_pos, to_pos)
    
    if result['success']:
        if game.mode == 'ai' and game.current_player == 'black':
            ai_move = game.make_ai_move()
            if ai_move:
                result['ai_move'] = ai_move
        
        result['board'] = game.get_board_state()
        result['current_player'] = game.current_player
        result['game_status'] = game.game_status
        result['history'] = game.get_history()
        result['pgn'] = game.get_pgn()
    
    return jsonify(result)

@app.route('/api/undo', methods=['POST'])
def undo_move():
    data = request.json
    game_id = data.get('game_id')
    steps = data.get('steps', 1)
    
    if game_id not in games:
        return jsonify({'success': False, 'error': 'Game not found'})
    
    game = games[game_id]
    result = game.undo_move(steps)
    
    if result['success']:
        result['board'] = game.get_board_state()
        result['current_player'] = game.current_player
        result['history'] = game.get_history()
    
    return jsonify(result)

@app.route('/api/valid_moves', methods=['POST'])
def get_valid_moves():
    data = request.json
    game_id = data.get('game_id')
    position = data.get('position')
    
    if game_id not in games:
        return jsonify({'success': False, 'error': 'Game not found'})
    
    game = games[game_id]
    moves = game.get_valid_moves(position)
    
    return jsonify({'success': True, 'valid_moves': moves})

@app.route('/api/board', methods=['GET'])
def get_board():
    game_id = request.args.get('game_id')
    
    if game_id not in games:
        return jsonify({'success': False, 'error': 'Game not found'})
    
    game = games[game_id]
    
    return jsonify({
        'success': True,
        'board': game.get_board_state(),
        'current_player': game.current_player,
        'game_status': game.game_status,
        'history': game.get_history()
    })

@app.route('/api/reset', methods=['POST'])
def reset_game():
    data = request.json
    game_id = data.get('game_id')
    
    if game_id not in games:
        return jsonify({'success': False, 'error': 'Game not found'})
    
    game = games[game_id]
    game.reset()
    
    return jsonify({
        'success': True,
        'board': game.get_board_state(),
        'current_player': game.current_player
    })

@app.route('/api/load_pgn', methods=['POST'])
def load_pgn():
    data = request.json
    game_id = data.get('game_id')
    pgn = data.get('pgn')
    
    if game_id not in games:
        from chess.game import ChessGame
        game = ChessGame(mode='local')
        games[game_id] = game
    else:
        game = games[game_id]
    
    result = game.load_pgn(pgn)
    
    if result['success']:
        result['board'] = game.get_board_state()
        result['current_player'] = game.current_player
        result['history'] = game.get_history()
    
    return jsonify(result)

if __name__ == '__main__':
    print('=' * 50)
    print('中国象棋服务器启动中...')
    print('请在浏览器中访问: http://localhost:5000')
    print('=' * 50)
    app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)
