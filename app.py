from flask import Flask, render_template, request, jsonify
from threading import Lock, Thread
from datetime import datetime, timedelta
import uuid
from typing import Dict, Optional, Tuple, Any

from config import Config, logger


app = Flask(__name__)
app.config['SECRET_KEY'] = Config.SECRET_KEY


class GameStore:
    def __init__(self, expiry_minutes: int = 60, max_games: int = 1000):
        self._games: Dict[str, Tuple[Any, datetime]] = {}
        self._lock = Lock()
        self._expiry_minutes = expiry_minutes
        self._max_games = max_games
        
        logger.info(f"游戏存储初始化: 过期时间={expiry_minutes}分钟, 最大游戏数={max_games}")
    
    def get(self, game_id: str) -> Optional[Any]:
        with self._lock:
            if game_id not in self._games:
                logger.warning(f"尝试获取不存在的游戏: {game_id}")
                return None
            
            game, _ = self._games[game_id]
            return game
    
    def set(self, game_id: str, game: Any) -> bool:
        with self._lock:
            if len(self._games) >= self._max_games:
                logger.warning(f"游戏数量已达上限: {len(self._games)}/{self._max_games}")
                self._cleanup_expired_unlocked()
                
                if len(self._games) >= self._max_games:
                    logger.error("无法创建新游戏: 存储已满且无法清理")
                    return False
            
            self._games[game_id] = (game, datetime.now())
            logger.debug(f"游戏已创建/更新: {game_id}, 当前总数: {len(self._games)}")
            return True
    
    def remove(self, game_id: str) -> bool:
        with self._lock:
            if game_id in self._games:
                del self._games[game_id]
                logger.info(f"游戏已移除: {game_id}")
                return True
            return False
    
    def cleanup_expired(self) -> int:
        with self._lock:
            return self._cleanup_expired_unlocked()
    
    def _cleanup_expired_unlocked(self) -> int:
        now = datetime.now()
        expiry_time = timedelta(minutes=self._expiry_minutes)
        expired_ids = []
        
        for game_id, (_, created_at) in self._games.items():
            if now - created_at > expiry_time:
                expired_ids.append(game_id)
        
        for game_id in expired_ids:
            del self._games[game_id]
        
        if expired_ids:
            logger.info(f"清理过期游戏: {len(expired_ids)}个已移除, 剩余: {len(self._games)}")
        
        return len(expired_ids)
    
    def get_count(self) -> int:
        with self._lock:
            return len(self._games)


game_store = GameStore(
    expiry_minutes=Config.GAME_EXPIRY_MINUTES,
    max_games=Config.MAX_GAMES
)


_cleanup_thread_running = False

def start_cleanup_thread():
    global _cleanup_thread_running
    if _cleanup_thread_running:
        return
    
    _cleanup_thread_running = True
    
    def cleanup_loop():
        global _cleanup_thread_running
        while _cleanup_thread_running:
            import time
            time.sleep(Config.GAME_CLEANUP_INTERVAL_MINUTES * 60)
            try:
                game_store.cleanup_expired()
            except Exception as e:
                logger.error(f"清理线程异常: {e}")
    
    cleanup_thread = Thread(target=cleanup_loop, daemon=True)
    cleanup_thread.start()
    logger.info(f"游戏清理线程已启动, 间隔: {Config.GAME_CLEANUP_INTERVAL_MINUTES}分钟")


def validate_position(pos) -> bool:
    if not isinstance(pos, (list, tuple)) or len(pos) != 2:
        return False
    try:
        x, y = int(pos[0]), int(pos[1])
        return 0 <= x <= 8 and 0 <= y <= 9
    except (TypeError, ValueError):
        return False


def create_error_response(message: str, status_code: int = 400) -> Tuple[Dict, int]:
    logger.warning(f"API错误: {message}")
    return jsonify({'success': False, 'error': message}), status_code


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/init', methods=['POST'])
def init_game():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_type = data.get('type', 'local')
        difficulty = data.get('difficulty', 'medium')
        
        if difficulty not in ['easy', 'medium', 'hard']:
            return create_error_response(f"无效的难度级别: {difficulty}")
        
        game_id = str(uuid.uuid4())
        
        if game_type == 'ai':
            from chess.game import ChessGame
            
            try:
                game = ChessGame(mode='ai', difficulty=difficulty)
            except Exception as e:
                logger.error(f"创建AI游戏失败: {e}")
                return create_error_response("游戏创建失败")
            
            if not game_store.set(game_id, game):
                return create_error_response("服务器繁忙，请稍后重试")
            
            logger.info(f"AI游戏创建成功: {game_id}, 难度: {difficulty}")
            
            return jsonify({
                'success': True,
                'game_id': game_id,
                'board': game.get_board_state(),
                'current_player': game.current_player
            })
        
        logger.info(f"本地游戏初始化: {game_id}")
        return jsonify({'success': True, 'game_id': game_id})
        
    except Exception as e:
        logger.exception(f"初始化游戏异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/move', methods=['POST'])
def make_move():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_id = data.get('game_id')
        from_pos = data.get('from')
        to_pos = data.get('to')
        
        if not game_id or not isinstance(game_id, str):
            return create_error_response("缺少或无效的game_id")
        
        if not validate_position(from_pos):
            return create_error_response("无效的起始位置")
        
        if not validate_position(to_pos):
            return create_error_response("无效的目标位置")
        
        game = game_store.get(game_id)
        if game is None:
            return create_error_response("游戏不存在或已过期", 404)
        
        from_pos_tuple = (int(from_pos[0]), int(from_pos[1]))
        to_pos_tuple = (int(to_pos[0]), int(to_pos[1]))
        
        try:
            result = game.move_piece(from_pos_tuple, to_pos_tuple)
        except Exception as e:
            logger.exception(f"走棋异常: {e}")
            return create_error_response("走棋失败")
        
        if result['success']:
            if game.mode == 'ai' and game.current_player == 'black':
                try:
                    ai_move = game.make_ai_move()
                    if ai_move:
                        result['ai_move'] = ai_move
                except Exception as e:
                    logger.exception(f"AI走棋异常: {e}")
            
            result['board'] = game.get_board_state()
            result['current_player'] = game.current_player
            result['game_status'] = game.game_status
            result['history'] = game.get_history()
            result['pgn'] = game.get_pgn()
        
        logger.debug(f"游戏 {game_id} 走棋: {from_pos} -> {to_pos}, 成功: {result.get('success')}")
        return jsonify(result)
        
    except Exception as e:
        logger.exception(f"走棋API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/undo', methods=['POST'])
def undo_move():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_id = data.get('game_id')
        steps = data.get('steps', 1)
        
        if not game_id or not isinstance(game_id, str):
            return create_error_response("缺少或无效的game_id")
        
        if not isinstance(steps, int) or steps < 1:
            return create_error_response("无效的步数")
        
        game = game_store.get(game_id)
        if game is None:
            return create_error_response("游戏不存在或已过期", 404)
        
        try:
            result = game.undo_move(steps)
        except Exception as e:
            logger.exception(f"悔棋异常: {e}")
            return create_error_response("悔棋失败")
        
        if result['success']:
            result['board'] = game.get_board_state()
            result['current_player'] = game.current_player
            result['history'] = game.get_history()
        
        logger.info(f"游戏 {game_id} 悔棋 {steps} 步, 成功: {result.get('success')}")
        return jsonify(result)
        
    except Exception as e:
        logger.exception(f"悔棋API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/valid_moves', methods=['POST'])
def get_valid_moves():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_id = data.get('game_id')
        position = data.get('position')
        
        if not game_id or not isinstance(game_id, str):
            return create_error_response("缺少或无效的game_id")
        
        if not validate_position(position):
            return create_error_response("无效的位置")
        
        game = game_store.get(game_id)
        if game is None:
            return create_error_response("游戏不存在或已过期", 404)
        
        try:
            pos_tuple = (int(position[0]), int(position[1]))
            moves = game.get_valid_moves(pos_tuple)
        except Exception as e:
            logger.exception(f"获取合法走法异常: {e}")
            return create_error_response("获取合法走法失败")
        
        return jsonify({
            'success': True,
            'valid_moves': moves
        })
        
    except Exception as e:
        logger.exception(f"获取合法走法API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/board', methods=['GET'])
def get_board():
    try:
        game_id = request.args.get('game_id')
        
        if not game_id:
            return create_error_response("缺少game_id参数")
        
        game = game_store.get(game_id)
        if game is None:
            return create_error_response("游戏不存在或已过期", 404)
        
        try:
            return jsonify({
                'success': True,
                'board': game.get_board_state(),
                'current_player': game.current_player,
                'game_status': game.game_status,
                'history': game.get_history()
            })
        except Exception as e:
            logger.exception(f"获取棋盘状态异常: {e}")
            return create_error_response("获取棋盘状态失败")
        
    except Exception as e:
        logger.exception(f"获取棋盘API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/reset', methods=['POST'])
def reset_game():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_id = data.get('game_id')
        
        if not game_id or not isinstance(game_id, str):
            return create_error_response("缺少或无效的game_id")
        
        game = game_store.get(game_id)
        if game is None:
            return create_error_response("游戏不存在或已过期", 404)
        
        try:
            game.reset()
        except Exception as e:
            logger.exception(f"重置游戏异常: {e}")
            return create_error_response("重置游戏失败")
        
        logger.info(f"游戏已重置: {game_id}")
        
        return jsonify({
            'success': True,
            'board': game.get_board_state(),
            'current_player': game.current_player
        })
        
    except Exception as e:
        logger.exception(f"重置游戏API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/load_pgn', methods=['POST'])
def load_pgn():
    try:
        if not request.is_json:
            return create_error_response("请求必须是JSON格式")
        
        data = request.get_json()
        if data is None:
            return create_error_response("无效的JSON数据")
        
        game_id = data.get('game_id')
        pgn = data.get('pgn')
        
        if not game_id or not isinstance(game_id, str):
            return create_error_response("缺少或无效的game_id")
        
        if not pgn or not isinstance(pgn, str):
            return create_error_response("缺少或无效的PGN数据")
        
        game = game_store.get(game_id)
        
        if game is None:
            from chess.game import ChessGame
            game = ChessGame(mode='local')
            if not game_store.set(game_id, game):
                return create_error_response("服务器繁忙，请稍后重试")
        
        try:
            result = game.load_pgn(pgn)
        except Exception as e:
            logger.exception(f"加载PGN异常: {e}")
            return create_error_response("加载PGN失败")
        
        if result['success']:
            result['board'] = game.get_board_state()
            result['current_player'] = game.current_player
            result['history'] = game.get_history()
        
        return jsonify(result)
        
    except Exception as e:
        logger.exception(f"加载PGN API异常: {e}")
        return create_error_response("服务器内部错误", 500)


@app.route('/api/status', methods=['GET'])
def api_status():
    return jsonify({
        'success': True,
        'active_games': game_store.get_count(),
        'debug_mode': Config.DEBUG,
        'timestamp': datetime.now().isoformat()
    })


@app.after_request
def after_request(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    return response


@app.errorhandler(404)
def not_found_error(error):
    logger.warning(f"404错误: {request.path}")
    if request.path.startswith('/api/'):
        return create_error_response("API端点不存在", 404)
    return render_template('index.html'), 404


@app.errorhandler(400)
def bad_request_error(error):
    return create_error_response("请求参数错误", 400)


@app.errorhandler(500)
def internal_error(error):
    logger.exception(f"500内部错误: {error}")
    return create_error_response("服务器内部错误", 500)


start_cleanup_thread()

logger.info("=" * 50)
logger.info("中国象棋服务器启动中...")
logger.info(f"调试模式: {Config.DEBUG}")
logger.info(f"监听地址: http://{Config.HOST}:{Config.PORT}")
logger.info(f"游戏过期时间: {Config.GAME_EXPIRY_MINUTES}分钟")
logger.info("=" * 50)

if __name__ == '__main__':
    app.run(
        host=Config.HOST,
        port=Config.PORT,
        debug=Config.DEBUG,
        use_reloader=False,
        threaded=True
    )
