import unittest
from chess.game import ChessGame
from chess.board import Board


class TestChessGame(unittest.TestCase):
    
    def setUp(self):
        self.game = ChessGame(mode='local')
    
    def test_game_initialization(self):
        self.assertEqual(self.game.current_player, 'red')
        self.assertEqual(len(self.game.history), 0)
        self.assertEqual(self.game.game_status, 'playing')
        self.assertIsNone(self.game.winner)
        self.assertEqual(self.game.mode, 'local')
    
    def test_ai_game_initialization(self):
        ai_game = ChessGame(mode='ai', difficulty='hard')
        self.assertEqual(ai_game.mode, 'ai')
        self.assertEqual(ai_game.difficulty, 'hard')
        self.assertIsNotNone(ai_game.ai)
    
    def test_get_valid_moves(self):
        moves = self.game.get_valid_moves((0, 3))
        self.assertEqual(len(moves), 1)
        self.assertEqual(moves[0], (0, 4))
    
    def test_get_valid_moves_wrong_player(self):
        moves = self.game.get_valid_moves((0, 9))
        self.assertEqual(len(moves), 0)
    
    def test_move_piece_valid(self):
        result = self.game.move_piece((0, 3), (0, 4))
        self.assertTrue(result['success'])
        self.assertEqual(self.game.current_player, 'black')
        self.assertEqual(len(self.game.history), 1)
    
    def test_move_piece_invalid(self):
        result = self.game.move_piece((0, 3), (0, 5))
        self.assertFalse(result['success'])
        self.assertIn('error', result)
    
    def test_undo_move(self):
        self.game.move_piece((0, 3), (0, 4))
        self.assertEqual(self.game.current_player, 'black')
        self.assertEqual(len(self.game.history), 1)
        
        result = self.game.undo_move(1)
        self.assertTrue(result['success'])
        self.assertEqual(self.game.current_player, 'red')
        self.assertEqual(len(self.game.history), 0)
    
    def test_reset_game(self):
        self.game.move_piece((0, 3), (0, 4))
        self.assertEqual(len(self.game.history), 1)
        
        self.game.reset()
        self.assertEqual(self.game.current_player, 'red')
        self.assertEqual(len(self.game.history), 0)
        self.assertEqual(self.game.game_status, 'playing')
    
    def test_get_board_state(self):
        state = self.game.get_board_state()
        self.assertIn('4_0', state)
        self.assertIn('4_9', state)
    
    def test_get_history(self):
        history = self.game.get_history()
        self.assertEqual(len(history), 0)
        
        self.game.move_piece((0, 3), (0, 4))
        history = self.game.get_history()
        self.assertEqual(len(history), 1)
        self.assertEqual(history[0]['player'], 'red')
    
    def test_get_pgn(self):
        pgn = self.game.get_pgn()
        self.assertIn('[Event "中国象棋对局"]', pgn)
        self.assertIn('[Mode "local"]', pgn)
    
    def test_get_stats(self):
        stats = self.game.get_stats()
        self.assertEqual(stats['total_moves'], 0)
        self.assertEqual(stats['red_captured'], 0)
        self.assertEqual(stats['black_captured'], 0)
        self.assertEqual(stats['game_status'], 'playing')
    
    def test_move_piece_capture(self):
        board = Board(initialize=False)
        from chess.pieces import General, Pawn
        board.add_piece(General('red', (4, 0)))
        board.add_piece(General('black', (4, 9)))
        board.add_piece(Pawn('red', (4, 4)))
        board.add_piece(Pawn('black', (4, 5)))
        
        game = ChessGame(mode='local')
        game.board = board
        
        valid_moves = game.get_valid_moves((4, 4))
        self.assertIn((4, 5), valid_moves)
        
        result = game.move_piece((4, 4), (4, 5))
        self.assertTrue(result['success'])
    
    def test_make_ai_move_local_mode(self):
        result = self.game.make_ai_move()
        self.assertIsNone(result)
    
    def test_ai_mode(self):
        ai_game = ChessGame(mode='ai', difficulty='easy')
        
        ai_game.move_piece((0, 3), (0, 4))
        self.assertEqual(ai_game.current_player, 'black')
        
        ai_move = ai_game.make_ai_move()
        if ai_move:
            self.assertEqual(ai_game.current_player, 'red')


if __name__ == '__main__':
    unittest.main()
