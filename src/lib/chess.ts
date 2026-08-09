import { BoardGrid, Piece, PieceColor, PieceType, CheatType, AIStepResponse } from '../types';

export function createInitialBoard(): BoardGrid {
  const grid: BoardGrid = Array(8).fill(null).map(() => Array(8).fill(null));

  let nextId = 1;

  const backline: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  // Black pieces (Row 0, 1)
  for (let c = 0; c < 8; c++) {
    grid[0][c] = { id: nextId++, type: backline[c], color: 'black', row: 0, col: c, hasMoved: false };
    grid[1][c] = { id: nextId++, type: 'pawn', color: 'black', row: 1, col: c, hasMoved: false };
  }

  // White pieces (Row 6, 7)
  for (let c = 0; c < 8; c++) {
    grid[6][c] = { id: nextId++, type: 'pawn', color: 'white', row: 6, col: c, hasMoved: false };
    grid[7][c] = { id: nextId++, type: backline[c], color: 'white', row: 7, col: c, hasMoved: false };
  }

  return grid;
}

export function coordToNotation(r: number, c: number): string {
  const file = String.fromCharCode('a'.charCodeAt(0) + c);
  const rank = 8 - r;
  return `${file}${rank}`;
}

export function isInsideBoard(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function getPossibleMoves(grid: BoardGrid, r: number, c: number): { r: number; c: number }[] {
  const piece = grid[r][c];
  if (!piece) return [];

  const moves: { r: number; c: number }[] = [];
  const color = piece.color;

  const isEnemyOrEmpty = (tr: number, tc: number) => {
    if (!isInsideBoard(tr, tc)) return false;
    const target = grid[tr][tc];
    return !target || target.color !== color;
  };

  switch (piece.type) {
    case 'pawn': {
      const dir = color === 'white' ? -1 : 1;
      const startRow = color === 'white' ? 6 : 1;

      // Single forward
      if (isInsideBoard(r + dir, c) && !grid[r + dir][c]) {
        moves.push({ r: r + dir, c });
        // Double forward
        if (r === startRow && !grid[r + 2 * dir][c]) {
          moves.push({ r: r + 2 * dir, c });
        }
      }
      // Diagonal captures
      for (const dc of [-1, 1]) {
        const tr = r + dir;
        const tc = c + dc;
        if (isInsideBoard(tr, tc)) {
          const target = grid[tr][tc];
          if (target && target.color !== color) {
            moves.push({ r: tr, c: tc });
          }
        }
      }
      break;
    }

    case 'knight': {
      const deltas = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
      ];
      for (const [dr, dc] of deltas) {
        const tr = r + dr, tc = c + dc;
        if (isEnemyOrEmpty(tr, tc)) moves.push({ r: tr, c: tc });
      }
      break;
    }

    case 'bishop':
    case 'rook':
    case 'queen': {
      const dirs: [number, number][] = [];
      if (piece.type === 'bishop' || piece.type === 'queen') {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (piece.type === 'rook' || piece.type === 'queen') {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }

      for (const [dr, dc] of dirs) {
        let step = 1;
        while (true) {
          const tr = r + dr * step;
          const tc = c + dc * step;
          if (!isInsideBoard(tr, tc)) break;
          const target = grid[tr][tc];
          if (!target) {
            moves.push({ r: tr, c: tc });
          } else {
            if (target.color !== color) moves.push({ r: tr, c: tc });
            break;
          }
          step++;
        }
      }
      break;
    }

    case 'king': {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const tr = r + dr, tc = c + dc;
          if (isEnemyOrEmpty(tr, tc)) moves.push({ r: tr, c: tc });
        }
      }
      break;
    }
  }

  return moves;
}

export function applyMove(
  grid: BoardGrid,
  fr: number,
  fc: number,
  tr: number,
  tc: number,
  promotionType: PieceType = 'queen'
): { nextGrid: BoardGrid; capturedPiece: Piece | null } {
  const newGrid: BoardGrid = grid.map(row => row.map(cell => cell ? { ...cell } : null));
  const piece = newGrid[fr][fc];
  if (!piece) return { nextGrid: grid, capturedPiece: null };

  const captured = newGrid[tr][tc];

  newGrid[tr][tc] = {
    ...piece,
    row: tr,
    col: tc,
    hasMoved: true,
    type: (piece.type === 'pawn' && (tr === 0 || tr === 7)) ? promotionType : piece.type,
  };
  newGrid[fr][fc] = null;

  return { nextGrid: newGrid, capturedPiece: captured };
}

export function applyAICheatMove(
  grid: BoardGrid,
  aiRes: AIStepResponse,
  aiColor: PieceColor = 'black'
): { nextGrid: BoardGrid; capturedPiece: Piece | null; logDesc: string } {
  const newGrid: BoardGrid = grid.map(row => row.map(cell => cell ? { ...cell } : null));
  let capturedPiece: Piece | null = null;
  let logDesc = aiRes.description || 'AI가 행동을 수행했습니다.';

  const { cheat_type, from_r, from_c, to_r, to_c, display_coord } = aiRes;

  switch (cheat_type) {
    case CheatType.TELEPORT: {
      // Move AI piece from (from_r, from_c) to (to_r, to_c) regardless of distance
      if (isInsideBoard(from_r, from_c) && newGrid[from_r][from_c]) {
        const srcPiece = newGrid[from_r][from_c]!;
        if (isInsideBoard(to_r, to_c)) {
          capturedPiece = newGrid[to_r][to_c];
          newGrid[to_r][to_c] = { ...srcPiece, row: to_r, col: to_c, hasMoved: true };
          newGrid[from_r][from_c] = null;
        }
      }
      break;
    }

    case CheatType.DUPLICATE_QUEEN: {
      // Spawn a new AI Queen at (to_r, to_c)
      if (isInsideBoard(to_r, to_c)) {
        capturedPiece = newGrid[to_r][to_c];
        newGrid[to_r][to_c] = {
          id: Math.floor(Math.random() * 100000) + 5000,
          type: 'queen',
          color: aiColor,
          row: to_r,
          col: to_c,
          hasMoved: false
        };
      }
      break;
    }

    case CheatType.REVIVE_PIECE: {
      // Revive a Queen at (to_r, to_c)
      if (isInsideBoard(to_r, to_c)) {
        capturedPiece = newGrid[to_r][to_c];
        newGrid[to_r][to_c] = {
          id: Math.floor(Math.random() * 100000) + 5000,
          type: 'queen',
          color: aiColor,
          row: to_r,
          col: to_c,
          hasMoved: false
        };
      }
      break;
    }

    case CheatType.FORCE_MOVE_PLAYER: {
      // Forcibly move player piece
      if (isInsideBoard(from_r, from_c) && newGrid[from_r][from_c]) {
        const playerPiece = newGrid[from_r][from_c]!;
        if (isInsideBoard(to_r, to_c)) {
          newGrid[to_r][to_c] = { ...playerPiece, row: to_r, col: to_c };
          newGrid[from_r][from_c] = null;
        }
      }
      break;
    }

    case CheatType.SWAP_POSITIONS: {
      // Swap pieces at (from_r, from_c) and (to_r, to_c)
      if (isInsideBoard(from_r, from_c) && isInsideBoard(to_r, to_c)) {
        const p1 = newGrid[from_r][from_c];
        const p2 = newGrid[to_r][to_c];
        if (p1) newGrid[to_r][to_c] = { ...p1, row: to_r, col: to_c };
        else newGrid[to_r][to_c] = null;

        if (p2) newGrid[from_r][from_c] = { ...p2, row: from_r, col: from_c };
        else newGrid[from_r][from_c] = null;
      }
      break;
    }

    case CheatType.KING_SHIELD: {
      // Find AI King and surround empty adjacent squares with AI Rooks/Pawns
      let kingR = 0, kingC = 4;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (newGrid[r][c]?.type === 'king' && newGrid[r][c]?.color === aiColor) {
            kingR = r; kingC = c; break;
          }
        }
      }
      const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
      dirs.forEach(([dr, dc]) => {
        const nr = kingR + dr, nc = kingC + dc;
        if (isInsideBoard(nr, nc) && !newGrid[nr][nc]) {
          newGrid[nr][nc] = {
            id: Math.floor(Math.random() * 100000) + 10000,
            type: 'rook',
            color: aiColor,
            row: nr,
            col: nc,
            hasMoved: false
          };
        }
      });
      break;
    }

    case CheatType.MIND_CONTROL: {
      // Convert target player piece to AI color
      if (isInsideBoard(from_r, from_c) && newGrid[from_r][from_c]) {
        const target = newGrid[from_r][from_c]!;
        newGrid[from_r][from_c] = {
          ...target,
          color: aiColor
        };
      }
      break;
    }

    case CheatType.ALL_PAWN_PROMOTION: {
      // Mass promote all AI pawns into Queens
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (newGrid[r][c]?.color === aiColor && newGrid[r][c]?.type === 'pawn') {
            newGrid[r][c] = {
              ...newGrid[r][c]!,
              type: 'queen'
            };
          }
        }
      }
      break;
    }

    case CheatType.BLACK_HOLE: {
      // Erase player pieces around (from_r, from_c)
      const centerR = isInsideBoard(from_r, from_c) ? from_r : 6;
      const centerC = isInsideBoard(from_r, from_c) ? from_c : 4;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = centerR + dr, nc = centerC + dc;
          if (isInsideBoard(nr, nc) && newGrid[nr][nc]?.color === 'white') {
            newGrid[nr][nc] = null;
          }
        }
      }
      break;
    }

    case CheatType.QUANTUM_CLONE: {
      // Clone AI Queen to another open square
      if (isInsideBoard(from_r, from_c) && newGrid[from_r][from_c]) {
        const p = newGrid[from_r][from_c]!;
        if (isInsideBoard(to_r, to_c)) {
          newGrid[to_r][to_c] = {
            ...p,
            id: Math.floor(Math.random() * 100000) + 20000,
            row: to_r,
            col: to_c
          };
        }
      }
      break;
    }

    default: {
      // Standard or Ignore Check
      if (isInsideBoard(from_r, from_c) && isInsideBoard(to_r, to_c)) {
        const { nextGrid, capturedPiece: cap } = applyMove(newGrid, from_r, from_c, to_r, to_c);
        return { nextGrid, capturedPiece: cap, logDesc };
      }
      break;
    }
  }

  return { nextGrid: newGrid, capturedPiece, logDesc };
}
