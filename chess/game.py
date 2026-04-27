from typing import List, Tuple, Optional, Dict, Any
from datetime import datetime
from chess.board import Board
from chess.rules import GameRules
from chess.ai import ChessAI
from chess.pieces import Piece, General

class ChessGame:
    PIECE_SYMBOLS = {
        ('red', 'general'): '帅',
        ('red', 'advisor'): '仕',
        ('red', 'elephant'): '相',
        ('red', 'horse'): '马',
        ('red', 'rook'): '车',
        ('red', 'cannon'): '炮',
        ('red', 'pawn'): '兵',
        ('black', 'general'): '将',
        ('black', 'advisor'): '士',
        ('black', 'elephant'): '象',
        ('black', 'horse'): '马',
        ('black', 'rook'): '车',
        ('black', 'cannon'): '炮',
        ('black', 'pawn'): '卒'
    }
    
    COL_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
    
    def __init__(self, mode: str = 'local', difficulty: str = 'medium'):
        self.board = Board()
        self.rules = GameRules()
        self.mode = mode
        self.difficulty = difficulty
        self.current_player = 'red'
        self.history: List[Dict] = []
        self.captured_pieces: Dict[str, List[Piece]] = {'red': [], 'black': []}
        self.game_status = 'playing'
        self.winner = None
        self.message = ''
        self.is_paused = False
        self.player_color = 'red'
        
        if mode == 'ai':
            self.ai = ChessAI(difficulty)
        
        self._create_time = datetime.now()
    
    def reset(self):
        self.board = Board()
        self.current_player = 'red'
        self.history = []
        self.captured_pieces = {'red': [], 'black': []}
        self.game_status = 'playing'
        self.winner = None
        self.message = ''
        self.is_paused = False
        
        if self.mode == 'ai':
            self.ai = ChessAI(self.difficulty)
    
    def get_valid_moves(self, position: Tuple[int, int]) -> List[Tuple[int, int]]:
        piece = self.board.get_piece(position)
        if not piece or piece.color != self.current_player:
            return []
        
        return self.rules.get_legal_moves(self.board, position)
    
    def move_piece(self, from_pos: Tuple[int, int], to_pos: Tuple[int, int]) -> Dict[str, Any]:
        if self.is_paused or self.game_status != 'playing':
            return {'success': False, 'error': '游戏已暂停或结束'}
        
        validation = self.rules.validate_move(self.board, from_pos, to_pos, self.current_player)
        
        if not validation['success']:
            return validation
        
        moving_piece = self.board.get_piece(from_pos)
        captured_piece = self.board.get_piece(to_pos)
        
        move_record = {
            'from': from_pos,
            'to': to_pos,
            'player': self.current_player,
            'piece_type': moving_piece.name,
            'piece_chinese': moving_piece.get_chinese_name(),
            'captured': None,
            'is_check': False,
            'is_checkmate': False,
            'board_state': self.board.get_state(),
            'notation': ''
        }
        
        if captured_piece:
            move_record['captured'] = {
                'type': captured_piece.name,
                'color': captured_piece.color,
                'chinese_name': captured_piece.get_chinese_name()
            }
            self.captured_pieces[self.current_player].append(captured_piece)
            captured_piece.capture()
        
        moving_piece.move_to(to_pos)
        
        next_player = 'black' if self.current_player == 'red' else 'red'
        in_check = self.rules.is_in_check(self.board, next_player)
        if in_check:
            move_record['is_check'] = True
        
        move_record['notation'] = self._generate_notation(from_pos, to_pos, moving_piece, captured_piece)
        
        self.history.append(move_record)
        
        status = self.rules.get_game_status(self.board, next_player, self.history)
        
        if status['checkmate']:
            move_record['is_checkmate'] = True
            self.game_status = 'checkmate'
            self.winner = status['winner']
            self.message = status['message']
        elif status['stalemate']:
            self.game_status = 'stalemate'
            self.message = status['message']
        elif status['repetition']:
            self.game_status = 'draw'
            self.message = status['message']
            if status['winner']:
                self.winner = status['winner']
        
        self.current_player = next_player
        
        return {
            'success': True,
            'move': {
                'from': from_pos,
                'to': to_pos,
                'piece': moving_piece.get_chinese_name(),
                'captured': captured_piece.get_chinese_name() if captured_piece else None,
                'is_check': move_record['is_check'],
                'is_checkmate': move_record['is_checkmate']
            },
            'game_status': self.game_status,
            'winner': self.winner,
            'message': self.message
        }
    
    def _generate_notation(self, from_pos: Tuple[int, int], to_pos: Tuple[int, int],
                           piece: Piece, captured: Optional[Piece]) -> str:
        fx, fy = from_pos
        tx, ty = to_pos
        
        col = self.COL_NAMES[fx]
        if piece.color == 'red':
            row = str(9 - fy + 1)
            to_row = str(9 - ty + 1)
        else:
            row = str(fy + 1)
            to_row = str(ty + 1)
        
        chinese_name = self.PIECE_SYMBOLS[(piece.color, piece.name)]
        
        if fx == tx:
            if piece.color == 'red':
                direction = '进' if ty > fy else '退'
            else:
                direction = '进' if ty < fy else '退'
            
            if piece.name in ['rook', 'cannon', 'pawn', 'general']:
                if piece.color == 'red':
                    dist = abs(ty - fy)
                else:
                    dist = abs(ty - fy)
                return f"{chinese_name}{col}{direction}{dist}"
            else:
                to_col = self.COL_NAMES[tx]
                return f"{chinese_name}{col}{direction}{to_col}"
        else:
            direction = '平'
            to_col = self.COL_NAMES[tx]
            return f"{chinese_name}{col}{direction}{to_col}"
    
    def make_ai_move(self) -> Optional[Dict]:
        if self.mode != 'ai':
            return None
        
        if self.current_player == 'black':
            best_move = self.ai.get_best_move(self.board, 'black')
            
            if best_move:
                from_pos, to_pos = best_move
                result = self.move_piece(from_pos, to_pos)
                
                if result['success']:
                    return {
                        'from': from_pos,
                        'to': to_pos,
                        'piece': result['move']['piece'],
                        'captured': result['move']['captured']
                    }
        
        return None
    
    def undo_move(self, steps: int = 1) -> Dict[str, Any]:
        if steps <= 0 or len(self.history) < steps:
            return {'success': False, 'error': '无法悔棋'}
        
        for _ in range(steps):
            if not self.history:
                break
            
            last_move = self.history.pop()
            
            from_pos = last_move['from']
            to_pos = last_move['to']
            
            piece = self.board.get_piece(to_pos)
            if piece:
                piece.move_to(from_pos)
            
            if last_move['captured']:
                from chess.pieces import General, Advisor, Elephant, Horse, Rook, Cannon, Pawn
                piece_classes = {
                    'general': General,
                    'advisor': Advisor,
                    'elephant': Elephant,
                    'horse': Horse,
                    'rook': Rook,
                    'cannon': Cannon,
                    'pawn': Pawn
                }
                
                captured_data = last_move['captured']
                piece_class = piece_classes.get(captured_data['type'])
                if piece_class:
                    restored_piece = piece_class(captured_data['color'], to_pos)
                    self.board.add_piece(restored_piece)
                
                if self.captured_pieces[self.current_player]:
                    self.captured_pieces[self.current_player].pop()
            
            self.current_player = last_move['player']
        
        self.game_status = 'playing'
        self.winner = None
        self.message = ''
        
        return {
            'success': True,
            'steps_undone': steps
        }
    
    def get_board_state(self) -> Dict[str, Any]:
        return self.board.get_state()
    
    def get_history(self) -> List[Dict]:
        return [
            {
                'move': i + 1,
                'notation': h['notation'],
                'from': h['from'],
                'to': h['to'],
                'player': h['player'],
                'piece': h['piece_chinese'],
                'captured': h['captured']['chinese_name'] if h['captured'] else None,
                'is_check': h['is_check'],
                'is_checkmate': h['is_checkmate']
            }
            for i, h in enumerate(self.history)
        ]
    
    def get_pgn(self) -> str:
        pgn = f"[Event \"中国象棋对局\"]\n"
        pgn += f"[Site \"中国象棋网页版\"]\n"
        pgn += f"[Date \"{self._create_time.strftime('%Y.%m.%d')}\"]\n"
        pgn += f"[Mode \"{self.mode}\"]\n"
        
        if self.mode == 'ai':
            pgn += f"[Difficulty \"{self.difficulty}\"]\n"
        
        pgn += f"[Result \"{self._get_result()}\"]\n\n"
        
        moves = []
        for i, h in enumerate(self.history):
            if i % 2 == 0:
                move_num = i // 2 + 1
                moves.append(f"{move_num}. {h['notation']}")
            else:
                moves.append(f" {h['notation']}")
        
        pgn += ''.join(moves)
        
        if self.game_status != 'playing':
            pgn += f" {self._get_result()}"
        
        return pgn
    
    def _get_result(self) -> str:
        if self.game_status == 'playing':
            return "*"
        elif self.winner == 'red':
            return "1-0"
        elif self.winner == 'black':
            return "0-1"
        else:
            return "1/2-1/2"
    
    def load_pgn(self, pgn: str) -> Dict[str, Any]:
        return {'success': False, 'error': 'PGN解析功能开发中'}
    
    def set_custom_board(self, pieces: List[Dict]) -> Dict[str, Any]:
        self.board.clear()
        self.history = []
        self.captured_pieces = {'red': [], 'black': []}
        self.current_player = 'red'
        self.game_status = 'playing'
        self.winner = None
        
        from chess.pieces import General, Advisor, Elephant, Horse, Rook, Cannon, Pawn
        piece_classes = {
            'general': General,
            'advisor': Advisor,
            'elephant': Elephant,
            'horse': Horse,
            'rook': Rook,
            'cannon': Cannon,
            'pawn': Pawn
        }
        
        for piece_data in pieces:
            piece_type = piece_data.get('type')
            color = piece_data.get('color')
            position = piece_data.get('position')
            
            if piece_type in piece_classes and color in ['red', 'black']:
                piece = piece_classes[piece_type](color, tuple(position))
                self.board.add_piece(piece)
        
        red_general = self.board.get_piece_by_type('red', 'general')
        black_general = self.board.get_piece_by_type('black', 'general')
        
        if not red_general or not black_general:
            return {'success': False, 'error': '双方必须各有一个将帅'}
        
        return {'success': True}
    
    def get_stats(self) -> Dict[str, Any]:
        return {
            'total_moves': len(self.history),
            'red_captured': len([h for h in self.history if h['player'] == 'red' and h['captured']]),
            'black_captured': len([h for h in self.history if h['player'] == 'black' and h['captured']]),
            'checks': len([h for h in self.history if h['is_check']]),
            'game_status': self.game_status,
            'winner': self.winner,
            'current_player': self.current_player
        }
