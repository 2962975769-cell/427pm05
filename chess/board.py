from typing import List, Tuple, Optional, Dict, Any, ClassVar
from chess.pieces import (
    Piece, General, Advisor, Elephant, Horse, Rook, Cannon, Pawn
)

class Board:
    width: ClassVar[int] = 9
    height: ClassVar[int] = 10
    
    _INITIAL_PIECES: ClassVar[List] = None
    
    @classmethod
    def _get_initial_pieces(cls) -> List:
        if cls._INITIAL_PIECES is None:
            cls._INITIAL_PIECES = [
                (General, 'red', (4, 0)),
                (Advisor, 'red', (3, 0)),
                (Advisor, 'red', (5, 0)),
                (Elephant, 'red', (2, 0)),
                (Elephant, 'red', (6, 0)),
                (Horse, 'red', (1, 0)),
                (Horse, 'red', (7, 0)),
                (Rook, 'red', (0, 0)),
                (Rook, 'red', (8, 0)),
                (Cannon, 'red', (1, 2)),
                (Cannon, 'red', (7, 2)),
                (Pawn, 'red', (0, 3)),
                (Pawn, 'red', (2, 3)),
                (Pawn, 'red', (4, 3)),
                (Pawn, 'red', (6, 3)),
                (Pawn, 'red', (8, 3)),
                (General, 'black', (4, 9)),
                (Advisor, 'black', (3, 9)),
                (Advisor, 'black', (5, 9)),
                (Elephant, 'black', (2, 9)),
                (Elephant, 'black', (6, 9)),
                (Horse, 'black', (1, 9)),
                (Horse, 'black', (7, 9)),
                (Rook, 'black', (0, 9)),
                (Rook, 'black', (8, 9)),
                (Cannon, 'black', (1, 7)),
                (Cannon, 'black', (7, 7)),
                (Pawn, 'black', (0, 6)),
                (Pawn, 'black', (2, 6)),
                (Pawn, 'black', (4, 6)),
                (Pawn, 'black', (6, 6)),
                (Pawn, 'black', (8, 6)),
            ]
        return cls._INITIAL_PIECES
    
    def __init__(self, initialize: bool = True):
        self.pieces: List[Piece] = []
        if initialize:
            self._init_board()
    
    def _init_board(self):
        for piece_class, color, position in self._get_initial_pieces():
            self.pieces.append(piece_class(color, position))
    
    def get_piece(self, position: Tuple[int, int]) -> Optional[Piece]:
        for piece in self.pieces:
            if piece.position == position and not piece.is_captured:
                return piece
        return None
    
    def get_piece_by_type(self, color: str, piece_type: str) -> List[Piece]:
        return [p for p in self.pieces 
                if p.color == color and p.name == piece_type and not p.is_captured]
    
    def remove_piece(self, piece: Piece):
        if piece in self.pieces:
            self.pieces.remove(piece)
    
    def add_piece(self, piece: Piece):
        self.pieces.append(piece)
    
    def get_all_pieces(self, color: str = None) -> List[Piece]:
        if color:
            return [p for p in self.pieces if p.color == color and not p.is_captured]
        return [p for p in self.pieces if not p.is_captured]
    
    def get_state(self) -> Dict[str, Any]:
        state = {}
        for piece in self.pieces:
            if not piece.is_captured:
                x, y = piece.position
                key = f"{x}_{y}"
                state[key] = {
                    'type': piece.name,
                    'color': piece.color,
                    'chinese_name': piece.get_chinese_name()
                }
        return state
    
    def load_state(self, state: Dict[str, Any]):
        self.pieces = []
        for key, data in state.items():
            x, y = map(int, key.split('_'))
            position = (x, y)
            color = data['color']
            piece_name = data['type']
            
            piece_class = self._get_piece_class(piece_name)
            if piece_class:
                self.pieces.append(piece_class(color, position))
    
    def _get_piece_class(self, name: str):
        classes = {
            'general': General,
            'advisor': Advisor,
            'elephant': Elephant,
            'horse': Horse,
            'rook': Rook,
            'cannon': Cannon,
            'pawn': Pawn
        }
        return classes.get(name)
    
    def copy(self) -> 'Board':
        new_board = Board(initialize=False)
        
        for piece in self.pieces:
            piece_class = self._get_piece_class(piece.name)
            if piece_class:
                new_piece = piece_class(piece.color, piece.position)
                new_piece.is_captured = piece.is_captured
                new_board.pieces.append(new_piece)
        
        return new_board
    
    def get_general_position(self, color: str) -> Optional[Tuple[int, int]]:
        for piece in self.pieces:
            if isinstance(piece, General) and piece.color == color and not piece.is_captured:
                return piece.position
        return None
    
    def clear(self):
        self.pieces = []
