import unittest
from chess.board import Board
from chess.rules import GameRules
from chess.pieces import General, Rook, Horse, Cannon, Pawn


class TestGameRules(unittest.TestCase):
    
    def setUp(self):
        self.board = Board()
        self.rules = GameRules()
    
    def test_initial_board_not_in_check(self):
        self.assertFalse(self.rules.is_in_check(self.board, 'red'))
        self.assertFalse(self.rules.is_in_check(self.board, 'black'))
    
    def test_get_legal_moves_initial(self):
        red_pawn_moves = self.rules.get_legal_moves(self.board, (0, 3))
        self.assertEqual(len(red_pawn_moves), 1)
        self.assertEqual(red_pawn_moves[0], (0, 4))
        
        red_horse_moves = self.rules.get_legal_moves(self.board, (1, 0))
        self.assertEqual(len(red_horse_moves), 2)
        self.assertIn((0, 2), red_horse_moves)
        self.assertIn((2, 2), red_horse_moves)
    
    def test_validate_move_valid(self):
        result = self.rules.validate_move(self.board, (0, 3), (0, 4), 'red')
        self.assertTrue(result['success'])
    
    def test_validate_move_invalid_wrong_color(self):
        result = self.rules.validate_move(self.board, (0, 3), (0, 4), 'black')
        self.assertFalse(result['success'])
        self.assertEqual(result['error'], '不能移动对方的棋子')
    
    def test_validate_move_invalid_empty(self):
        result = self.rules.validate_move(self.board, (4, 4), (4, 5), 'red')
        self.assertFalse(result['success'])
        self.assertEqual(result['error'], '该位置没有棋子')
    
    def test_horse_blocked(self):
        board = Board(initialize=False)
        board.add_piece(Horse('red', (4, 4)))
        board.add_piece(Pawn('red', (4, 5)))
        
        moves = self.rules.get_legal_moves(board, (4, 4))
        
        for move in moves:
            self.assertNotEqual(move, (3, 6))
            self.assertNotEqual(move, (5, 6))
    
    def test_elephant_blocked(self):
        from chess.pieces import Elephant
        board = Board(initialize=False)
        board.add_piece(Elephant('red', (2, 0)))
        board.add_piece(Pawn('red', (3, 1)))
        
        moves = self.rules.get_legal_moves(board, (2, 0))
        
        for move in moves:
            self.assertNotEqual(move, (4, 2))
    
    def test_cannon_jump(self):
        board = Board(initialize=False)
        board.add_piece(Cannon('red', (0, 0)))
        board.add_piece(Pawn('red', (0, 2)))
        board.add_piece(Pawn('black', (0, 4)))
        
        moves = self.rules.get_legal_moves(board, (0, 0))
        
        self.assertIn((0, 4), moves)
        self.assertIn((0, 1), moves)
    
    def test_general_facing(self):
        from chess.pieces import General
        board = Board(initialize=False)
        board.add_piece(General('red', (4, 0)))
        board.add_piece(General('black', (4, 9)))
        
        moves = self.rules.get_legal_moves(board, (4, 0))
        
        self.assertIn((4, 9), moves)
    
    def test_has_legal_moves_initial(self):
        self.assertTrue(self.rules.has_legal_moves(self.board, 'red'))
        self.assertTrue(self.rules.has_legal_moves(self.board, 'black'))
    
    def test_is_checkmate_initial(self):
        self.assertFalse(self.rules.is_checkmate(self.board, 'red'))
        self.assertFalse(self.rules.is_checkmate(self.board, 'black'))
    
    def test_is_stalemate_initial(self):
        self.assertFalse(self.rules.is_stalemate(self.board, 'red'))
        self.assertFalse(self.rules.is_stalemate(self.board, 'black'))
    
    def test_get_game_status_initial(self):
        status = self.rules.get_game_status(self.board, 'red')
        self.assertFalse(status['in_check'])
        self.assertFalse(status['checkmate'])
        self.assertFalse(status['stalemate'])
        self.assertFalse(status['game_over'])
    
    def test_would_be_in_check(self):
        from chess.pieces import General, Rook
        board = Board(initialize=False)
        board.add_piece(General('red', (4, 0)))
        board.add_piece(Rook('black', (4, 5)))
        
        would_be_in_check = self.rules.would_be_in_check(board, 'red', (4, 0), (4, 1))
        self.assertTrue(would_be_in_check)


if __name__ == '__main__':
    unittest.main()
