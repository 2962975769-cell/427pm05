import unittest
from chess.board import Board
from chess.ai import ChessAI
from chess.pieces import General, Rook, Horse, Cannon, Pawn


class TestChessAI(unittest.TestCase):
    
    def setUp(self):
        self.board = Board()
        self.ai = ChessAI(difficulty='easy')
    
    def test_ai_initialization(self):
        ai_easy = ChessAI('easy')
        self.assertEqual(ai_easy.depth, 2)
        self.assertEqual(ai_easy.randomness, 0.3)
        
        ai_medium = ChessAI('medium')
        self.assertEqual(ai_medium.depth, 3)
        self.assertEqual(ai_medium.randomness, 0.1)
        
        ai_hard = ChessAI('hard')
        self.assertEqual(ai_hard.depth, 4)
        self.assertEqual(ai_hard.randomness, 0.0)
    
    def test_evaluate_initial_board(self):
        score = self.ai.evaluate(self.board, 'red')
        self.assertIsInstance(score, int)
        
        score_black = self.ai.evaluate(self.board, 'black')
        self.assertIsInstance(score_black, int)
    
    def test_evaluate_material_advantage(self):
        board = Board(initialize=False)
        board.add_piece(General('red', (4, 0)))
        board.add_piece(General('black', (4, 9)))
        board.add_piece(Rook('red', (0, 0)))
        
        score_red = self.ai.evaluate(board, 'red')
        score_black = self.ai.evaluate(board, 'black')
        
        self.assertGreater(score_red, score_black)
    
    def test_get_all_moves_initial(self):
        moves = self.ai.get_all_moves(self.board, 'red')
        self.assertGreater(len(moves), 0)
        
        for from_pos, to_pos in moves:
            self.assertIsInstance(from_pos, tuple)
            self.assertIsInstance(to_pos, tuple)
            self.assertEqual(len(from_pos), 2)
            self.assertEqual(len(to_pos), 2)
    
    def test_order_moves(self):
        moves = self.ai.get_all_moves(self.board, 'red')
        ordered_moves = self.ai.order_moves(self.board, moves)
        
        self.assertEqual(len(moves), len(ordered_moves))
    
    def test_get_best_move_initial(self):
        best_move = self.ai.get_best_move(self.board, 'red')
        
        self.assertIsNotNone(best_move)
        self.assertIsInstance(best_move, tuple)
        self.assertEqual(len(best_move), 2)
        self.assertIsInstance(best_move[0], tuple)
        self.assertIsInstance(best_move[1], tuple)
    
    def test_minimax_terminal(self):
        board = Board(initialize=False)
        board.add_piece(General('red', (4, 0)))
        board.add_piece(General('black', (4, 9)))
        board.add_piece(Rook('black', (4, 5)))
        
        score = self.ai.minimax(board, 0, float('-inf'), float('inf'), True, 'red')
        self.assertIsInstance(score, int)
    
    def test_position_bonus(self):
        horse = Horse('red', (4, 4))
        bonus = self.ai._get_position_bonus(horse)
        self.assertIsInstance(bonus, int)
        
        pawn = Pawn('red', (4, 5))
        pawn_bonus = self.ai._get_position_bonus(pawn)
        self.assertIsInstance(pawn_bonus, int)
    
    def test_horse_position_table_not_zero(self):
        horse_center = Horse('red', (4, 4))
        horse_edge = Horse('red', (0, 0))
        
        bonus_center = self.ai._get_position_bonus(horse_center)
        bonus_edge = self.ai._get_position_bonus(horse_edge)
        
        self.assertGreater(bonus_center, bonus_edge)
    
    def test_evaluate_check_penalty(self):
        board = Board(initialize=False)
        board.add_piece(General('red', (4, 0)))
        board.add_piece(General('black', (4, 9)))
        board.add_piece(Rook('black', (4, 5)))
        
        score_in_check = self.ai.evaluate(board, 'red')
        
        board2 = Board(initialize=False)
        board2.add_piece(General('red', (4, 0)))
        board2.add_piece(General('black', (4, 9)))
        board2.add_piece(Rook('black', (0, 5)))
        
        score_not_in_check = self.ai.evaluate(board2, 'red')
        
        self.assertLess(score_in_check, score_not_in_check)


if __name__ == '__main__':
    unittest.main()
