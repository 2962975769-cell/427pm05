from typing import List, Tuple, Optional, Dict, Any
import random
from chess.board import Board
from chess.rules import GameRules
from chess.pieces import General, Rook, Horse, Cannon, Pawn, Advisor, Elephant

class ChessAI:
    PIECE_VALUES = {
        'general': 10000,
        'rook': 900,
        'horse': 400,
        'cannon': 450,
        'advisor': 200,
        'elephant': 200,
        'pawn': 100
    }
    
    POSITION_BONUS = {
        'pawn': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [10, 20, 30, 40, 50, 40, 30, 20, 10],
            [20, 30, 40, 50, 60, 50, 40, 30, 20],
            [30, 40, 50, 60, 70, 60, 50, 40, 30],
            [40, 50, 60, 70, 80, 70, 60, 50, 40],
            [50, 60, 70, 80, 90, 80, 70, 60, 50],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'horse': [
            [90, 90, 90, 90, 90, 90, 90, 90, 90],
            [90, 95, 95, 95, 95, 95, 95, 95, 90],
            [90, 95, 100, 100, 100, 100, 100, 95, 90],
            [90, 95, 100, 105, 105, 105, 100, 95, 90],
            [90, 95, 100, 105, 110, 105, 100, 95, 90],
            [90, 95, 100, 105, 110, 105, 100, 95, 90],
            [90, 95, 100, 105, 105, 105, 100, 95, 90],
            [90, 95, 100, 100, 100, 100, 100, 95, 90],
            [90, 95, 95, 95, 95, 95, 95, 95, 90],
            [90, 90, 90, 90, 90, 90, 90, 90, 90]
        ],
        'rook': [
            [206, 206, 206, 206, 206, 206, 206, 206, 206],
            [206, 212, 212, 212, 212, 212, 212, 212, 206],
            [206, 212, 218, 218, 218, 218, 218, 212, 206],
            [206, 212, 218, 224, 224, 224, 218, 212, 206],
            [206, 212, 218, 224, 230, 224, 218, 212, 206],
            [206, 212, 218, 224, 230, 224, 218, 212, 206],
            [206, 212, 218, 224, 224, 224, 218, 212, 206],
            [206, 212, 218, 218, 218, 218, 218, 212, 206],
            [206, 212, 212, 212, 212, 212, 212, 212, 206],
            [206, 206, 206, 206, 206, 206, 206, 206, 206]
        ],
        'cannon': [
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100],
            [100, 100, 100, 100, 100, 100, 100, 100, 100]
        ]
    }
    
    def __init__(self, difficulty: str = 'medium'):
        self.difficulty = difficulty
        self.rules = GameRules()
        self._set_depth()
    
    def _set_depth(self):
        if self.difficulty == 'easy':
            self.depth = 2
            self.randomness = 0.3
        elif self.difficulty == 'medium':
            self.depth = 3
            self.randomness = 0.1
        elif self.difficulty == 'hard':
            self.depth = 4
            self.randomness = 0.0
        else:
            self.depth = 3
            self.randomness = 0.1
    
    def evaluate(self, board: Board, color: str) -> int:
        score = 0
        
        for piece in board.get_all_pieces():
            piece_value = self.PIECE_VALUES.get(piece.name, 0)
            position_bonus = self._get_position_bonus(piece)
            
            if piece.color == color:
                score += piece_value + position_bonus
            else:
                score -= piece_value + position_bonus
        
        opponent_color = 'black' if color == 'red' else 'red'
        
        if self.rules.is_in_check(board, color):
            score -= 200
        
        if self.rules.is_in_check(board, opponent_color):
            score += 100
        
        return score
    
    def _get_position_bonus(self, piece) -> int:
        x, y = piece.position
        piece_type = piece.name
        
        if piece_type not in self.POSITION_BONUS:
            return 0
        
        position_table = self.POSITION_BONUS[piece_type]
        
        if piece.color == 'red':
            return position_table[y][x] - 100
        else:
            return position_table[9 - y][x] - 100
    
    def get_all_moves(self, board: Board, color: str) -> List[Tuple[Tuple[int, int], Tuple[int, int]]]:
        moves = []
        for piece in board.get_all_pieces(color):
            legal_moves = self.rules.get_legal_moves(board, piece.position)
            for to_pos in legal_moves:
                moves.append((piece.position, to_pos))
        return moves
    
    def order_moves(self, board: Board, moves: List[Tuple[Tuple[int, int], Tuple[int, int]]]) -> List:
        scored_moves = []
        for from_pos, to_pos in moves:
            score = 0
            
            target_piece = board.get_piece(to_pos)
            if target_piece:
                score += self.PIECE_VALUES.get(target_piece.name, 0) * 10
            
            moving_piece = board.get_piece(from_pos)
            if moving_piece:
                temp_board = board.copy()
                temp_piece = temp_board.get_piece(from_pos)
                if temp_piece:
                    temp_piece.move_to(to_pos)
                    opponent_color = 'black' if moving_piece.color == 'red' else 'red'
                    if self.rules.is_in_check(temp_board, opponent_color):
                        score += 100
            
            scored_moves.append((score, from_pos, to_pos))
        
        scored_moves.sort(reverse=True, key=lambda x: x[0])
        return [(f, t) for s, f, t in scored_moves]
    
    def minimax(self, board: Board, depth: int, alpha: int, beta: int, 
                maximizing: bool, color: str) -> int:
        if depth == 0:
            return self.evaluate(board, color)
        
        current_color = color if maximizing else ('black' if color == 'red' else 'red')
        moves = self.get_all_moves(board, current_color)
        
        if not moves:
            if self.rules.is_in_check(board, current_color):
                return -100000 if maximizing else 100000
            return 0
        
        ordered_moves = self.order_moves(board, moves)
        
        if maximizing:
            max_eval = float('-inf')
            for from_pos, to_pos in ordered_moves:
                temp_board = board.copy()
                moving_piece = temp_board.get_piece(from_pos)
                target_piece = temp_board.get_piece(to_pos)
                
                if moving_piece:
                    if target_piece:
                        target_piece.capture()
                    moving_piece.move_to(to_pos)
                    
                    eval_score = self.minimax(temp_board, depth - 1, alpha, beta, False, color)
                    max_eval = max(max_eval, eval_score)
                    alpha = max(alpha, eval_score)
                    
                    if beta <= alpha:
                        break
            
            return max_eval
        else:
            min_eval = float('inf')
            for from_pos, to_pos in ordered_moves:
                temp_board = board.copy()
                moving_piece = temp_board.get_piece(from_pos)
                target_piece = temp_board.get_piece(to_pos)
                
                if moving_piece:
                    if target_piece:
                        target_piece.capture()
                    moving_piece.move_to(to_pos)
                    
                    eval_score = self.minimax(temp_board, depth - 1, alpha, beta, True, color)
                    min_eval = min(min_eval, eval_score)
                    beta = min(beta, eval_score)
                    
                    if beta <= alpha:
                        break
            
            return min_eval
    
    def get_best_move(self, board: Board, color: str) -> Optional[Tuple[Tuple[int, int], Tuple[int, int]]]:
        moves = self.get_all_moves(board, color)
        
        if not moves:
            return None
        
        if random.random() < self.randomness:
            return random.choice(moves)
        
        ordered_moves = self.order_moves(board, moves)
        
        best_score = float('-inf')
        best_move = None
        
        for from_pos, to_pos in ordered_moves:
            temp_board = board.copy()
            moving_piece = temp_board.get_piece(from_pos)
            target_piece = temp_board.get_piece(to_pos)
            
            if moving_piece:
                if target_piece:
                    target_piece.capture()
                moving_piece.move_to(to_pos)
                
                score = self.minimax(temp_board, self.depth - 1, float('-inf'), float('inf'), False, color)
                
                if score > best_score:
                    best_score = score
                    best_move = (from_pos, to_pos)
        
        return best_move
