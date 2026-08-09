#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "rules.h"

void movelist_init(MoveList *list) {
    if (list) list->count = 0;
}

void movelist_add(MoveList *list, Move move) {
    if (list && list->count < MAX_MOVES) {
        list->moves[list->count++] = move;
    }
}

static void generate_pawn_moves(const Board *board, int r, int c, PieceColor color, MoveList *list) {
    int dir = (color == COLOR_WHITE) ? -1 : 1;
    int start_row = (color == COLOR_WHITE) ? 6 : 1;
    int prom_row = (color == COLOR_WHITE) ? 0 : 7;

    // Single step forward
    int f_r = r + dir;
    if (board_is_valid_coord(f_r, c) && board->grid[f_r][c].type == PIECE_NONE) {
        if (f_r == prom_row) {
            PieceType proms[4] = {PIECE_QUEEN, PIECE_ROOK, PIECE_BISHOP, PIECE_KNIGHT};
            for (int i = 0; i < 4; i++) {
                Move m; move_init(&m, r, c, f_r, c);
                m.promotion = proms[i];
                movelist_add(list, m);
            }
        } else {
            Move m; move_init(&m, r, c, f_r, c);
            movelist_add(list, m);
            
            // Double step forward from start
            int d_r = r + 2 * dir;
            if (r == start_row && board_is_valid_coord(d_r, c) && board->grid[d_r][c].type == PIECE_NONE) {
                Move m2; move_init(&m2, r, c, d_r, c);
                movelist_add(list, m2);
            }
        }
    }

    // Captures
    int dc[2] = {-1, 1};
    for (int i = 0; i < 2; i++) {
        int cap_c = c + dc[i];
        if (board_is_valid_coord(f_r, cap_c)) {
            const Piece *target = &board->grid[f_r][cap_c];
            if (target->is_alive && target->type != PIECE_NONE && target->color != color) {
                if (f_r == prom_row) {
                    PieceType proms[4] = {PIECE_QUEEN, PIECE_ROOK, PIECE_BISHOP, PIECE_KNIGHT};
                    for (int p = 0; p < 4; p++) {
                        Move m; move_init(&m, r, c, f_r, cap_c);
                        m.promotion = proms[p];
                        movelist_add(list, m);
                    }
                } else {
                    Move m; move_init(&m, r, c, f_r, cap_c);
                    movelist_add(list, m);
                }
            }
            
            // En Passant
            if (board->en_passant_active && board->ep_target_r == f_r && board->ep_target_c == cap_c) {
                Move m; move_init(&m, r, c, f_r, cap_c);
                m.is_en_passant = true;
                movelist_add(list, m);
            }
        }
    }
}

static void generate_knight_moves(const Board *board, int r, int c, PieceColor color, MoveList *list) {
    static const int dr[] = {-2, -2, -1, -1, 1, 1, 2, 2};
    static const int dc[] = {-1, 1, -2, 2, -2, 2, -1, 1};
    
    for (int i = 0; i < 8; i++) {
        int nr = r + dr[i];
        int nc = c + dc[i];
        if (board_is_valid_coord(nr, nc)) {
            const Piece *target = &board->grid[nr][nc];
            if (!target->is_alive || target->type == PIECE_NONE || target->color != color) {
                Move m; move_init(&m, r, c, nr, nc);
                movelist_add(list, m);
            }
        }
    }
}

static void generate_ray_moves(const Board *board, int r, int c, PieceColor color, const int dr[], const int dc[], int dir_count, MoveList *list) {
    for (int d = 0; d < dir_count; d++) {
        int step = 1;
        while (1) {
            int nr = r + dr[d] * step;
            int nc = c + dc[d] * step;
            if (!board_is_valid_coord(nr, nc)) break;
            
            const Piece *target = &board->grid[nr][nc];
            if (!target->is_alive || target->type == PIECE_NONE) {
                Move m; move_init(&m, r, c, nr, nc);
                movelist_add(list, m);
            } else {
                if (target->color != color) {
                    Move m; move_init(&m, r, c, nr, nc);
                    movelist_add(list, m);
                }
                break; // blocked
            }
            step++;
        }
    }
}

static void generate_king_moves(const Board *board, int r, int c, PieceColor color, MoveList *list) {
    static const int dr[] = {-1, -1, -1, 0, 0, 1, 1, 1};
    static const int dc[] = {-1, 0, 1, -1, 1, -1, 0, 1};
    
    for (int i = 0; i < 8; i++) {
        int nr = r + dr[i];
        int nc = c + dc[i];
        if (board_is_valid_coord(nr, nc)) {
            const Piece *target = &board->grid[nr][nc];
            if (!target->is_alive || target->type == PIECE_NONE || target->color != color) {
                Move m; move_init(&m, r, c, nr, nc);
                movelist_add(list, m);
            }
        }
    }

    // Castling
    const Piece *king = &board->grid[r][c];
    if (!king->has_moved && !rules_is_in_check(board, color)) {
        // Kingside castling
        const Piece *rk_k = &board->grid[r][7];
        if (rk_k->type == PIECE_ROOK && rk_k->color == color && !rk_k->has_moved) {
            if (board->grid[r][5].type == PIECE_NONE && board->grid[r][6].type == PIECE_NONE) {
                // Check intermediate square
                Board temp;
                board_copy(&temp, board);
                temp.grid[r][5] = temp.grid[r][4];
                temp.grid[r][4].type = PIECE_NONE;
                if (!rules_is_in_check(&temp, color)) {
                    Move m; move_init(&m, r, c, r, 6);
                    m.is_castling = true;
                    movelist_add(list, m);
                }
            }
        }
        // Queenside castling
        const Piece *rk_q = &board->grid[r][0];
        if (rk_q->type == PIECE_ROOK && rk_q->color == color && !rk_q->has_moved) {
            if (board->grid[r][1].type == PIECE_NONE && board->grid[r][2].type == PIECE_NONE && board->grid[r][3].type == PIECE_NONE) {
                Board temp;
                board_copy(&temp, board);
                temp.grid[r][3] = temp.grid[r][4];
                temp.grid[r][4].type = PIECE_NONE;
                if (!rules_is_in_check(&temp, color)) {
                    Move m; move_init(&m, r, c, r, 2);
                    m.is_castling = true;
                    movelist_add(list, m);
                }
            }
        }
    }
}

void rules_generate_pseudo_moves(const Board *board, PieceColor color, MoveList *list) {
    movelist_init(list);
    if (!board) return;

    static const int diag_dr[] = {-1, -1, 1, 1};
    static const int diag_dc[] = {-1, 1, -1, 1};
    static const int ortho_dr[] = {-1, 1, 0, 0};
    static const int ortho_dc[] = {0, 0, -1, 1};

    for (int r = 0; r < BOARD_SIZE; r++) {
        for (int c = 0; c < BOARD_SIZE; c++) {
            const Piece *p = &board->grid[r][c];
            if (p->is_alive && p->type != PIECE_NONE && p->color == color) {
                switch (p->type) {
                    case PIECE_PAWN:
                        generate_pawn_moves(board, r, c, color, list);
                        break;
                    case PIECE_KNIGHT:
                        generate_knight_moves(board, r, c, color, list);
                        break;
                    case PIECE_BISHOP:
                        generate_ray_moves(board, r, c, color, diag_dr, diag_dc, 4, list);
                        break;
                    case PIECE_ROOK:
                        generate_ray_moves(board, r, c, color, ortho_dr, ortho_dc, 4, list);
                        break;
                    case PIECE_QUEEN:
                        generate_ray_moves(board, r, c, color, diag_dr, diag_dc, 4, list);
                        generate_ray_moves(board, r, c, color, ortho_dr, ortho_dc, 4, list);
                        break;
                    case PIECE_KING:
                        generate_king_moves(board, r, c, color, list);
                        break;
                    default:
                        break;
                }
            }
        }
    }
}

bool rules_is_in_check(const Board *board, PieceColor color) {
    if (!board) return false;

    // Find King position
    int king_r = -1, king_c = -1;
    for (int r = 0; r < BOARD_SIZE; r++) {
        for (int c = 0; c < BOARD_SIZE; c++) {
            const Piece *p = &board->grid[r][c];
            if (p->is_alive && p->type == PIECE_KING && p->color == color) {
                king_r = r; king_c = c;
                break;
            }
        }
        if (king_r != -1) break;
    }

    if (king_r == -1) return true; // King missing = effectively checked/captured

    PieceColor opp = (color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;

    // 1. Knight checks
    static const int kn_dr[] = {-2, -2, -1, -1, 1, 1, 2, 2};
    static const int kn_dc[] = {-1, 1, -2, 2, -2, 2, -1, 1};
    for (int i = 0; i < 8; i++) {
        int nr = king_r + kn_dr[i];
        int nc = king_c + kn_dc[i];
        if (board_is_valid_coord(nr, nc)) {
            const Piece *p = &board->grid[nr][nc];
            if (p->is_alive && p->type == PIECE_KNIGHT && p->color == opp) return true;
        }
    }

    // 2. Pawn checks
    int pawn_dir = (color == COLOR_WHITE) ? -1 : 1;
    int p_r = king_r + pawn_dir;
    int p_dc[2] = {-1, 1};
    for (int i = 0; i < 2; i++) {
        int p_c = king_c + p_dc[i];
        if (board_is_valid_coord(p_r, p_c)) {
            const Piece *p = &board->grid[p_r][p_c];
            if (p->is_alive && p->type == PIECE_PAWN && p->color == opp) return true;
        }
    }

    // 3. Diagonal checks (Bishop/Queen)
    static const int diag_dr[] = {-1, -1, 1, 1};
    static const int diag_dc[] = {-1, 1, -1, 1};
    for (int d = 0; d < 4; d++) {
        int step = 1;
        while (1) {
            int nr = king_r + diag_dr[d] * step;
            int nc = king_c + diag_dc[d] * step;
            if (!board_is_valid_coord(nr, nc)) break;
            const Piece *p = &board->grid[nr][nc];
            if (p->is_alive && p->type != PIECE_NONE) {
                if (p->color == opp && (p->type == PIECE_BISHOP || p->type == PIECE_QUEEN)) return true;
                break;
            }
            step++;
        }
    }

    // 4. Orthogonal checks (Rook/Queen)
    static const int ortho_dr[] = {-1, 1, 0, 0};
    static const int ortho_dc[] = {0, 0, -1, 1};
    for (int d = 0; d < 4; d++) {
        int step = 1;
        while (1) {
            int nr = king_r + ortho_dr[d] * step;
            int nc = king_c + ortho_dc[d] * step;
            if (!board_is_valid_coord(nr, nc)) break;
            const Piece *p = &board->grid[nr][nc];
            if (p->is_alive && p->type != PIECE_NONE) {
                if (p->color == opp && (p->type == PIECE_ROOK || p->type == PIECE_QUEEN)) return true;
                break;
            }
            step++;
        }
    }

    // 5. King proximity checks
    static const int k_dr[] = {-1, -1, -1, 0, 0, 1, 1, 1};
    static const int k_dc[] = {-1, 0, 1, -1, 1, -1, 0, 1};
    for (int i = 0; i < 8; i++) {
        int nr = king_r + k_dr[i];
        int nc = king_c + k_dc[i];
        if (board_is_valid_coord(nr, nc)) {
            const Piece *p = &board->grid[nr][nc];
            if (p->is_alive && p->type == PIECE_KING && p->color == opp) return true;
        }
    }

    return false;
}

bool rules_apply_move(Board *board, const Move *move) {
    if (!board || !move) return false;

    int fr = move->from_r, fc = move->from_c;
    int tr = move->to_r, tc = move->to_c;

    if (!board_is_valid_coord(fr, fc) || !board_is_valid_coord(tr, tc)) return false;

    Piece *src = &board->grid[fr][fc];
    Piece *dst = &board->grid[tr][tc];

    if (!src->is_alive || src->type == PIECE_NONE) return false;

    // Record captured piece
    if (dst->is_alive && dst->type != PIECE_NONE) {
        if (dst->color == COLOR_WHITE && board->captured_white_count < 16) {
            board->captured_white[board->captured_white_count++] = *dst;
        } else if (dst->color == COLOR_BLACK && board->captured_black_count < 16) {
            board->captured_black[board->captured_black_count++] = *dst;
        }
    }

    // En Passant capture target piece handling
    if (move->is_en_passant && src->type == PIECE_PAWN) {
        int ep_cap_r = fr;
        int ep_cap_c = tc;
        if (board_is_valid_coord(ep_cap_r, ep_cap_c)) {
            Piece *ep_p = &board->grid[ep_cap_r][ep_cap_c];
            if (ep_p->is_alive && ep_p->color != src->color) {
                if (ep_p->color == COLOR_WHITE && board->captured_white_count < 16) {
                    board->captured_white[board->captured_white_count++] = *ep_p;
                } else if (ep_p->color == COLOR_BLACK && board->captured_black_count < 16) {
                    board->captured_black[board->captured_black_count++] = *ep_p;
                }
                memset(ep_p, 0, sizeof(Piece));
                ep_p->row = ep_cap_r; ep_p->col = ep_cap_c;
            }
        }
    }

    // Castling rook move
    if (move->is_castling && src->type == PIECE_KING) {
        if (tc == 6) { // Kingside
            Piece *rook = &board->grid[fr][7];
            board->grid[fr][5] = *rook;
            board->grid[fr][5].col = 5;
            board->grid[fr][5].has_moved = true;
            memset(rook, 0, sizeof(Piece));
            rook->row = fr; rook->col = 7;
        } else if (tc == 2) { // Queenside
            Piece *rook = &board->grid[fr][0];
            board->grid[fr][3] = *rook;
            board->grid[fr][3].col = 3;
            board->grid[fr][3].has_moved = true;
            memset(rook, 0, sizeof(Piece));
            rook->row = fr; rook->col = 0;
        }
    }

    // Move piece
    *dst = *src;
    dst->row = tr;
    dst->col = tc;
    dst->has_moved = true;

    if (move->promotion != PIECE_NONE) {
        dst->type = move->promotion;
    }

    // Clear source square
    memset(src, 0, sizeof(Piece));
    src->row = fr;
    src->col = fc;

    // Reset en passant state
    board->en_passant_active = false;
    if (dst->type == PIECE_PAWN && abs(tr - fr) == 2) {
        board->en_passant_active = true;
        board->ep_target_r = (fr + tr) / 2;
        board->ep_target_c = fc;
    }

    // Record last move
    board->last_from_r = fr; board->last_from_c = fc;
    board->last_to_r = tr;   board->last_to_c = tc;

    // Switch turn
    if (board->turn == COLOR_WHITE) {
        board->turn = COLOR_BLACK;
    } else {
        board->turn = COLOR_WHITE;
        board->fullmove_number++;
    }

    return true;
}

void rules_generate_legal_moves(const Board *board, PieceColor color, MoveList *list) {
    movelist_init(list);
    if (!board) return;

    MoveList pseudo;
    rules_generate_pseudo_moves(board, color, &pseudo);

    for (int i = 0; i < pseudo.count; i++) {
        Board temp;
        board_copy(&temp, board);
        if (rules_apply_move(&temp, &pseudo.moves[i])) {
            // Check if player's king is in check after the move
            if (!rules_is_in_check(&temp, color)) {
                movelist_add(list, pseudo.moves[i]);
            }
        }
    }
}

bool rules_is_move_legal(const Board *board, const Move *move) {
    if (!board || !move) return false;
    MoveList legal;
    rules_generate_legal_moves(board, board->turn, &legal);
    for (int i = 0; i < legal.count; i++) {
        if (legal.moves[i].from_r == move->from_r &&
            legal.moves[i].from_c == move->from_c &&
            legal.moves[i].to_r == move->to_r &&
            legal.moves[i].to_c == move->to_c &&
            legal.moves[i].promotion == move->promotion) {
            return true;
        }
    }
    return false;
}

bool rules_is_checkmate(const Board *board, PieceColor color) {
    if (!rules_is_in_check(board, color)) return false;
    MoveList legal;
    rules_generate_legal_moves(board, color, &legal);
    return (legal.count == 0);
}

bool rules_is_stalemate(const Board *board, PieceColor color) {
    if (rules_is_in_check(board, color)) return false;
    MoveList legal;
    rules_generate_legal_moves(board, color, &legal);
    return (legal.count == 0);
}
