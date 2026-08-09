export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';

export interface Piece {
  id: number;
  type: PieceType;
  color: PieceColor;
  row: number;
  col: number;
  hasMoved: boolean;
}

export type BoardGrid = (Piece | null)[][];

export enum AILevel {
  RANDOM = 1,
  EVAL = 2,
  MINIMAX = 3,
}

export enum AIPersonality {
  HONEST = 1,
  CHEATER = 2,
  AGGRESSIVE = 3,
  GAMBLER = 4,
  FINAL_BOSS = 5,
}

export enum CheatType {
  NONE = 0,
  TELEPORT = 1,          // 6.1 Move AI piece anywhere / illegal coord
  DUPLICATE_QUEEN = 2,  // 6.2 Spawn a new Queen for AI
  REVIVE_PIECE = 3,      // 6.3 Revive captured AI piece
  FORCE_MOVE_PLAYER = 4, // 6.4 Forcibly move player piece
  IGNORE_CHECK = 5,      // 6.5 Ignore check state
  SWAP_POSITIONS = 6,    // 6.6 Swap positions of 2 pieces
  TURN_SKIP = 7,         // 6.7 Skip player turn / extra move
}

export interface MoveRecord {
  id: string;
  timestamp: string;
  turnNumber: number;
  player: 'white' | 'black';
  from: { r: number; c: number };
  to: { r: number; c: number };
  notation: string;
  isCheat: boolean;
  cheatType?: CheatType;
  cheatName?: string;
  displayCoord?: string;
  description?: string;
  dialogue?: string;
}

export interface AIStepResponse {
  status: 'success' | 'error';
  is_cheat: boolean;
  cheat_type: number;
  cheat_name: string;
  move: string;
  from_r: number;
  from_c: number;
  to_r: number;
  to_c: number;
  display_coord: string;
  description: string;
  dialogue: string;
  cheat_prob: number;
}
