import unittest
from chess.board import Board
from chess.pieces import General, Rook, Horse, Cannon, Pawn, Advisor, Elephant


class TestBoard(unittest.TestCase):
    
    def test_board_initialization(self):
        board = Board()
        self.assertEqual(len(board.pieces), 32)
        
        red_general = board.get_piece((4, 0))
        self.assertIsInstance(red_general, General)
        self.assertEqual(red_general.color, 'red')
        
        black_general = board.get_piece((4, 9))
        self.assertIsInstance(black_general, General)
        self.assertEqual(black_general.color, 'black')
    
    def test_board_initialization_with_initialize_false(self):
        board = Board(initialize=False)
        self.assertEqual(len(board.pieces), 0)
    
    def test_get_piece(self):
        board = Board()
        
        red_rook = board.get_piece((0, 0))
        self.assertIsInstance(red_rook, Rook)
        self.assertEqual(red_rook.color, 'red')
        
        black_rook = board.get_piece((0, 9))
        self.assertIsInstance(black_rook, Rook)
        self.assertEqual(black_rook.color, 'black')
        
        no_piece = board.get_piece((4, 4))
        self.assertIsNone(no_piece)
    
    def test_copy_board(self):
        board = Board()
        board_copy = board.copy()
        
        self.assertEqual(len(board_copy.pieces), 32)
        
        for i, (orig_piece, copy_piece) in enumerate(zip(board.pieces, board_copy.pieces)):
            self.assertEqual(orig_piece.name, copy_piece.name)
            self.assertEqual(orig_piece.color, copy_piece.color)
            self.assertEqual(orig_piece.position, copy_piece.position)
            self.assertIsNot(orig_piece, copy_piece)
        
        piece = board.get_piece((0, 0))
        piece.move_to((0, 1))
        
        copy_piece = board_copy.get_piece((0, 0))
        self.assertIsNotNone(copy_piece)
        self.assertEqual(copy_piece.position, (0, 0))
    
    def test_get_general_position(self):
        board = Board()
        
        red_general_pos = board.get_general_position('red')
        self.assertEqual(red_general_pos, (4, 0))
        
        black_general_pos = board.get_general_position('black')
        self.assertEqual(black_general_pos, (4, 9))
    
    def test_clear_board(self):
        board = Board()
        self.assertEqual(len(board.pieces), 32)
        
        board.clear()
        self.assertEqual(len(board.pieces), 0)
    
    def test_get_state(self):
        board = Board()
        state = board.get_state()
        
        self.assertIn('4_0', state)
        self.assertEqual(state['4_0']['type'], 'general')
        self.assertEqual(state['4_0']['color'], 'red')
        
        self.assertIn('4_9', state)
        self.assertEqual(state['4_9']['type'], 'general')
        self.assertEqual(state['4_9']['color'], 'black')
    
    def test_load_state(self):
        board = Board(initialize=False)
        
        state = {
            '4_0': {'type': 'general', 'color': 'red', 'chinese_name': '帅'},
            '4_9': {'type': 'general', 'color': 'black', 'chinese_name': '将'},
            '0_0': {'type': 'rook', 'color': 'red', 'chinese_name': '车'},
        }
        
        board.load_state(state)
        
        self.assertEqual(len(board.pieces), 3)
        
        red_general = board.get_piece((4, 0))
        self.assertIsInstance(red_general, General)
        self.assertEqual(red_general.color, 'red')
        
        black_general = board.get_piece((4, 9))
        self.assertIsInstance(black_general, General)
        self.assertEqual(black_general.color, 'black')
    
    def test_get_all_pieces(self):
        board = Board()
        
        all_pieces = board.get_all_pieces()
        self.assertEqual(len(all_pieces), 32)
        
        red_pieces = board.get_all_pieces('red')
        self.assertEqual(len(red_pieces), 16)
        
        black_pieces = board.get_all_pieces('black')
        self.assertEqual(len(black_pieces), 16)
    
    def test_get_piece_by_type(self):
        board = Board()
        
        red_generals = board.get_piece_by_type('red', 'general')
        self.assertEqual(len(red_generals), 1)
        
        black_rooks = board.get_piece_by_type('black', 'rook')
        self.assertEqual(len(black_rooks), 2)
        
        red_pawns = board.get_piece_by_type('red', 'pawn')
        self.assertEqual(len(red_pawns), 5)
    
    def test_add_and_remove_piece(self):
        board = Board(initialize=False)
        
        self.assertEqual(len(board.pieces), 0)
        
        general = General('red', (4, 4))
        board.add_piece(general)
        
        self.assertEqual(len(board.pieces), 1)
        self.assertIs(board.get_piece((4, 4)), general)
        
        board.remove_piece(general)
        self.assertEqual(len(board.pieces), 0)
        self.assertIsNone(board.get_piece((4, 4)))


if __name__ == '__main__':
    unittest.main()
