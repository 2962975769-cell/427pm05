from abc import ABC, abstractmethod
from typing import List, Tuple, Optional, Dict, Any

class Piece(ABC):
    def __init__(self, color: str, position: Tuple[int, int]):
        self.color = color
        self.position = position
        self.name = self.__class__.__name__.lower()
        self.is_captured = False
    
    @abstractmethod
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        pass
    
    @abstractmethod
    def get_chinese_name(self) -> str:
        pass
    
    def can_move_to(self, target: Tuple[int, int], board: 'Board') -> bool:
        valid_moves = self.get_valid_moves(board)
        return target in valid_moves
    
    def move_to(self, new_position: Tuple[int, int]):
        self.position = new_position
    
    def capture(self):
        self.is_captured = True
    
    def __str__(self) -> str:
        return f"{self.color}_{self.name}"

class General(Piece):
    def get_chinese_name(self) -> str:
        return '将' if self.color == 'black' else '帅'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        if self.color == 'red':
            palace = [(3, 0), (4, 0), (5, 0),
                     (3, 1), (4, 1), (5, 1),
                     (3, 2), (4, 2), (5, 2)]
        else:
            palace = [(3, 7), (4, 7), (5, 7),
                     (3, 8), (4, 8), (5, 8),
                     (3, 9), (4, 9), (5, 9)]
        
        directions = [(0, 1), (0, -1), (1, 0), (-1, 0)]
        
        for dx, dy in directions:
            new_x, new_y = x + dx, y + dy
            new_pos = (new_x, new_y)
            
            if new_pos in palace:
                target_piece = board.get_piece(new_pos)
                if target_piece is None or target_piece.color != self.color:
                    valid_moves.append(new_pos)
        
        self._check_facing_generals(board, valid_moves)
        
        return valid_moves
    
    def _check_facing_generals(self, board: 'Board', valid_moves: List[Tuple[int, int]]):
        x, y = self.position
        opponent_general = None
        
        for piece in board.pieces:
            if isinstance(piece, General) and piece.color != self.color:
                opponent_general = piece
                break
        
        if opponent_general:
            ox, oy = opponent_general.position
            if x == ox:
                min_y, max_y = min(y, oy), max(y, oy)
                has_piece_between = False
                for check_y in range(min_y + 1, max_y):
                    if board.get_piece((x, check_y)) is not None:
                        has_piece_between = True
                        break
                
                if not has_piece_between:
                    valid_moves.append((ox, oy))

class Advisor(Piece):
    def get_chinese_name(self) -> str:
        return '士' if self.color == 'black' else '仕'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        if self.color == 'red':
            palace = [(3, 0), (4, 0), (5, 0),
                     (3, 1), (4, 1), (5, 1),
                     (3, 2), (4, 2), (5, 2)]
        else:
            palace = [(3, 7), (4, 7), (5, 7),
                     (3, 8), (4, 8), (5, 8),
                     (3, 9), (4, 9), (5, 9)]
        
        directions = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
        
        for dx, dy in directions:
            new_x, new_y = x + dx, y + dy
            new_pos = (new_x, new_y)
            
            if new_pos in palace:
                target_piece = board.get_piece(new_pos)
                if target_piece is None or target_piece.color != self.color:
                    valid_moves.append(new_pos)
        
        return valid_moves

class Elephant(Piece):
    def get_chinese_name(self) -> str:
        return '象' if self.color == 'black' else '相'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        directions = [(2, 2), (2, -2), (-2, 2), (-2, -2)]
        
        for dx, dy in directions:
            new_x, new_y = x + dx, y + dy
            new_pos = (new_x, new_y)
            
            if 0 <= new_x <= 8:
                if self.color == 'red':
                    if 0 <= new_y <= 4:
                        block_x = x + dx // 2
                        block_y = y + dy // 2
                        block_pos = (block_x, block_y)
                        
                        if board.get_piece(block_pos) is None:
                            target_piece = board.get_piece(new_pos)
                            if target_piece is None or target_piece.color != self.color:
                                valid_moves.append(new_pos)
                else:
                    if 5 <= new_y <= 9:
                        block_x = x + dx // 2
                        block_y = y + dy // 2
                        block_pos = (block_x, block_y)
                        
                        if board.get_piece(block_pos) is None:
                            target_piece = board.get_piece(new_pos)
                            if target_piece is None or target_piece.color != self.color:
                                valid_moves.append(new_pos)
        
        return valid_moves

class Horse(Piece):
    def get_chinese_name(self) -> str:
        return '马'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        moves = [
            (1, 2), (1, -2), (-1, 2), (-1, -2),
            (2, 1), (2, -1), (-2, 1), (-2, -1)
        ]
        
        block_checks = {
            (1, 2): (0, 1), (1, -2): (0, -1),
            (-1, 2): (0, 1), (-1, -2): (0, -1),
            (2, 1): (1, 0), (2, -1): (1, 0),
            (-2, 1): (-1, 0), (-2, -1): (-1, 0)
        }
        
        for dx, dy in moves:
            new_x, new_y = x + dx, y + dy
            new_pos = (new_x, new_y)
            
            if 0 <= new_x <= 8 and 0 <= new_y <= 9:
                block_dx, block_dy = block_checks[(dx, dy)]
                block_pos = (x + block_dx, y + block_dy)
                
                if board.get_piece(block_pos) is None:
                    target_piece = board.get_piece(new_pos)
                    if target_piece is None or target_piece.color != self.color:
                        valid_moves.append(new_pos)
        
        return valid_moves

class Rook(Piece):
    def get_chinese_name(self) -> str:
        return '车'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        directions = [(0, 1), (0, -1), (1, 0), (-1, 0)]
        
        for dx, dy in directions:
            new_x, new_y = x + dx, y + dy
            
            while 0 <= new_x <= 8 and 0 <= new_y <= 9:
                new_pos = (new_x, new_y)
                target_piece = board.get_piece(new_pos)
                
                if target_piece is None:
                    valid_moves.append(new_pos)
                else:
                    if target_piece.color != self.color:
                        valid_moves.append(new_pos)
                    break
                
                new_x += dx
                new_y += dy
        
        return valid_moves

class Cannon(Piece):
    def get_chinese_name(self) -> str:
        return '炮'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        directions = [(0, 1), (0, -1), (1, 0), (-1, 0)]
        
        for dx, dy in directions:
            new_x, new_y = x + dx, y + dy
            has_jumped = False
            
            while 0 <= new_x <= 8 and 0 <= new_y <= 9:
                new_pos = (new_x, new_y)
                target_piece = board.get_piece(new_pos)
                
                if target_piece is None:
                    if not has_jumped:
                        valid_moves.append(new_pos)
                else:
                    if not has_jumped:
                        has_jumped = True
                    else:
                        if target_piece.color != self.color:
                            valid_moves.append(new_pos)
                        break
                
                new_x += dx
                new_y += dy
        
        return valid_moves

class Pawn(Piece):
    def get_chinese_name(self) -> str:
        return '卒' if self.color == 'black' else '兵'
    
    def get_valid_moves(self, board: 'Board') -> List[Tuple[int, int]]:
        valid_moves = []
        x, y = self.position
        
        if self.color == 'red':
            forward = (0, 1)
            crossed_river = y >= 5
        else:
            forward = (0, -1)
            crossed_river = y <= 4
        
        fx, fy = forward
        new_x, new_y = x + fx, y + fy
        new_pos = (new_x, new_y)
        
        if 0 <= new_x <= 8 and 0 <= new_y <= 9:
            target_piece = board.get_piece(new_pos)
            if target_piece is None or target_piece.color != self.color:
                valid_moves.append(new_pos)
        
        if crossed_river:
            left = (x - 1, y)
            right = (x + 1, y)
            
            for side in [left, right]:
                sx, sy = side
                if 0 <= sx <= 8:
                    target_piece = board.get_piece(side)
                    if target_piece is None or target_piece.color != self.color:
                        valid_moves.append(side)
        
        return valid_moves
