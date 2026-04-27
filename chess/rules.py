from typing import List, Tuple, Optional, Dict, Any
from chess.board import Board
from chess.pieces import Piece, General

class GameRules:
    def __init__(self):
        self.repetition_count = {}
        self.max_repetition = 3
    
    def is_in_check(self, board: Board, color: str) -> bool:
        general_pos = board.get_general_position(color)
        if not general_pos:
            return False
        
        opponent_color = 'black' if color == 'red' else 'red'
        opponent_pieces = board.get_all_pieces(opponent_color)
        
        for piece in opponent_pieces:
            valid_moves = piece.get_valid_moves(board)
            if general_pos in valid_moves:
                return True
        
        return False
    
    def would_be_in_check(self, board: Board, color: str, 
                          from_pos: Tuple[int, int], to_pos: Tuple[int, int]) -> bool:
        temp_board = board.copy()
        moving_piece = temp_board.get_piece(from_pos)
        captured_piece = temp_board.get_piece(to_pos)
        
        if moving_piece:
            if captured_piece:
                captured_piece.capture()
            moving_piece.move_to(to_pos)
            
            return self.is_in_check(temp_board, color)
        
        return False
    
    def get_legal_moves(self, board: Board, position: Tuple[int, int]) -> List[Tuple[int, int]]:
        piece = board.get_piece(position)
        if not piece:
            return []
        
        valid_moves = piece.get_valid_moves(board)
        legal_moves = []
        
        for move in valid_moves:
            if not self.would_be_in_check(board, piece.color, position, move):
                legal_moves.append(move)
        
        return legal_moves
    
    def has_legal_moves(self, board: Board, color: str) -> bool:
        pieces = board.get_all_pieces(color)
        for piece in pieces:
            legal_moves = self.get_legal_moves(board, piece.position)
            if legal_moves:
                return True
        return False
    
    def is_checkmate(self, board: Board, color: str) -> bool:
        if not self.is_in_check(board, color):
            return False
        return not self.has_legal_moves(board, color)
    
    def is_stalemate(self, board: Board, color: str) -> bool:
        if self.is_in_check(board, color):
            return False
        return not self.has_legal_moves(board, color)
    
    def check_repetition(self, board: Board, color: str, history: List[Dict]) -> Tuple[bool, str]:
        if len(history) < 8:
            return False, ""
        
        board_states = []
        for move in history:
            if 'board_state' in move:
                board_states.append(str(move['board_state']))
        
        if len(board_states) < 4:
            return False, ""
        
        last_state = board_states[-1]
        check_states = board_states[-4::2]
        
        if check_states.count(last_state) >= 2:
            red_checking = self._is_perpetual_check(board, 'red', history)
            black_checking = self._is_perpetual_check(board, 'black', history)
            
            if red_checking and not black_checking:
                return True, "长将作负（红方）"
            elif black_checking and not red_checking:
                return True, "长将作负（黑方）"
            elif red_checking and black_checking:
                return True, "双方长将作和"
            else:
                return True, "循环不变作和"
        
        return False, ""
    
    def _is_perpetual_check(self, board: Board, color: str, history: List[Dict]) -> bool:
        if len(history) < 4:
            return False
        
        check_count = 0
        for move in history[-4:]:
            if move.get('player') == color and move.get('is_check', False):
                check_count += 1
        
        return check_count >= 2
    
    def validate_move(self, board: Board, from_pos: Tuple[int, int], 
                       to_pos: Tuple[int, int], player_color: str) -> Dict[str, Any]:
        piece = board.get_piece(from_pos)
        
        if not piece:
            return {'success': False, 'error': '该位置没有棋子'}
        
        if piece.color != player_color:
            return {'success': False, 'error': '不能移动对方的棋子'}
        
        legal_moves = self.get_legal_moves(board, from_pos)
        
        if to_pos not in legal_moves:
            return {'success': False, 'error': '非法走法'}
        
        return {'success': True}
    
    def get_game_status(self, board: Board, current_player: str, 
                        history: List[Dict] = None) -> Dict[str, Any]:
        status = {
            'in_check': self.is_in_check(board, current_player),
            'checkmate': False,
            'stalemate': False,
            'repetition': False,
            'game_over': False,
            'winner': None,
            'message': ''
        }
        
        if self.is_checkmate(board, current_player):
            status['checkmate'] = True
            status['game_over'] = True
            status['winner'] = 'red' if current_player == 'black' else 'black'
            status['message'] = f"{'红方' if status['winner'] == 'red' else '黑方'}将死获胜！"
        
        elif self.is_stalemate(board, current_player):
            status['stalemate'] = True
            status['game_over'] = True
            status['message'] = "困毙作和！"
        
        elif history:
            repetition, msg = self.check_repetition(board, current_player, history)
            if repetition:
                status['repetition'] = True
                status['message'] = msg
                if "长将作负" in msg:
                    status['game_over'] = True
                    if "红方" in msg:
                        status['winner'] = 'black'
                    else:
                        status['winner'] = 'red'
                else:
                    status['game_over'] = True
        
        return status
