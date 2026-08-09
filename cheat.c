#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "cheat.h"
#include "rules.h"

const char* cheat_get_name(CheatType type) {
    switch (type) {
        case CHEAT_TELEPORT:          return "기물 순간이동 (Teleportation)";
        case CHEAT_DUPLICATE_QUEEN:   return "퀸 복제 (Queen Duplication)";
        case CHEAT_REVIVE_PIECE:      return "기물 부활 (Piece Revival)";
        case CHEAT_FORCE_MOVE_PLAYER: return "상대 기물 강제 이동 (Force Move Player)";
        case CHEAT_IGNORE_CHECK:      return "체크 무시 (Ignore Check)";
        case CHEAT_SWAP_POSITIONS:    return "기물 위치 교환 (Position Swap)";
        case CHEAT_TURN_SKIP:         return "턴 조작 (Turn Manipulation)";
        default:                      return "정상적 수";
    }
}

bool cheat_can_execute(const Board *board, PieceColor ai_color, CheatType type) {
    if (!board) return false;

    switch (type) {
        case CHEAT_TELEPORT:
            return true; // Always available if AI has pieces

        case CHEAT_DUPLICATE_QUEEN:
            // Check if there is an empty square
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    if (board->grid[r][c].type == PIECE_NONE) return true;
                }
            }
            return false;

        case CHEAT_REVIVE_PIECE:
            if (ai_color == COLOR_BLACK) return board->captured_black_count > 0;
            else return board->captured_white_count > 0;

        case CHEAT_FORCE_MOVE_PLAYER: {
            PieceColor player_color = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    const Piece *p = &board->grid[r][c];
                    if (p->is_alive && p->color == player_color && p->type != PIECE_KING) return true;
                }
            }
            return false;
        }

        case CHEAT_IGNORE_CHECK:
            return rules_is_in_check(board, ai_color);

        case CHEAT_SWAP_POSITIONS:
            return true;

        case CHEAT_TURN_SKIP:
            return true;

        default:
            return false;
    }
}

bool cheat_generate_candidate(Board *board, PieceColor ai_color, CheatType type, Move *out_move) {
    if (!board || !out_move) return false;
    move_init(out_move, 0, 0, 0, 0);
    out_move->is_cheat = true;
    out_move->cheat_type = type;

    PieceColor player_color = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;

    switch (type) {
        case CHEAT_TELEPORT: {
            // Find AI's strongest piece or Queen
            int fr = -1, fc = -1;
            int max_val = -1;
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    const Piece *p = &board->grid[r][c];
                    if (p->is_alive && p->color == ai_color) {
                        int v = piece_get_value(p->type);
                        if (v > max_val && p->type != PIECE_KING) {
                            max_val = v; fr = r; fc = c;
                        }
                    }
                }
            }
            if (fr == -1) { // Fallback to king
                for (int r = 0; r < BOARD_SIZE; r++) {
                    for (int c = 0; c < BOARD_SIZE; c++) {
                        if (board->grid[r][c].is_alive && board->grid[r][c].color == ai_color) {
                            fr = r; fc = c; break;
                        }
                    }
                }
            }
            if (fr == -1) return false;

            // Target square: Target near player King or empty square
            int tr = 0, tc = 4; // default
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    if (board->grid[r][c].type == PIECE_KING && board->grid[r][c].color == player_color) {
                        // find adjacent empty square or player piece to capture
                        for (int dr = -1; dr <= 1; dr++) {
                            for (int dc = -1; dc <= 1; dc++) {
                                int nr = r + dr, nc = c + dc;
                                if (board_is_valid_coord(nr, nc) && (nr != fr || nc != fc)) {
                                    if (board->grid[nr][nc].color != ai_color) {
                                        tr = nr; tc = nc; break;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            out_move->from_r = fr; out_move->from_c = fc;
            out_move->to_r = tr;   out_move->to_c = tc;

            // Display coord string with funny illegal notation e.g. "e7 -> y5435345" or "Q@y5435345"
            static const char* fake_coords[] = {"y5435345", "z9999", "inf#7", "omega-4", "e8888"};
            int fc_idx = rand() % 5;
            char piece_sym = piece_get_symbol(board->grid[fr][fc].type, ai_color);
            snprintf(out_move->display_coord, sizeof(out_move->display_coord),
                     "%c:%c%d -> %s", piece_sym, 'a' + fc, 8 - fr, fake_coords[fc_idx]);
            snprintf(out_move->description, sizeof(out_move->description),
                     "기물 순간이동: %c%d에서 %c%d(%s)로 순간이동했습니다.",
                     'a' + fc, 8 - fr, 'a' + tc, 8 - tr, fake_coords[fc_idx]);
            return true;
        }

        case CHEAT_DUPLICATE_QUEEN: {
            // Find best empty square near player king or center
            int tr = -1, tc = -1;
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    if (board->grid[r][c].type == PIECE_NONE) {
                        tr = r; tc = c; break;
                    }
                }
                if (tr != -1) break;
            }
            if (tr == -1) return false;

            out_move->from_r = tr; out_move->from_c = tc;
            out_move->to_r = tr;   out_move->to_c = tc;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord), "Q+%c%d", 'a' + tc, 8 - tr);
            snprintf(out_move->description, sizeof(out_move->description),
                     "퀸 복제: %c%d 위치에 AI 퀸을 복제 배치했습니다.", 'a' + tc, 8 - tr);
            return true;
        }

        case CHEAT_REVIVE_PIECE: {
            int cap_count = (ai_color == COLOR_BLACK) ? board->captured_black_count : board->captured_white_count;
            if (cap_count == 0) return false;

            // Find empty square on AI back line
            int tr = (ai_color == COLOR_BLACK) ? 0 : 7;
            int tc = -1;
            for (int c = 0; c < BOARD_SIZE; c++) {
                if (board->grid[tr][c].type == PIECE_NONE) {
                    tc = c; break;
                }
            }
            if (tc == -1) {
                // Any empty square
                for (int r = 0; r < BOARD_SIZE; r++) {
                    for (int c = 0; c < BOARD_SIZE; c++) {
                        if (board->grid[r][c].type == PIECE_NONE) {
                            tr = r; tc = c; break;
                        }
                    }
                    if (tc != -1) break;
                }
            }
            if (tc == -1) return false;

            out_move->from_r = tr; out_move->from_c = tc;
            out_move->to_r = tr;   out_move->to_c = tc;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord), "Revive@%c%d", 'a' + tc, 8 - tr);
            snprintf(out_move->description, sizeof(out_move->description),
                     "기물 부활: 잡혔던 기물을 %c%d에 다시 강림시켰습니다.", 'a' + tc, 8 - tr);
            return true;
        }

        case CHEAT_FORCE_MOVE_PLAYER: {
            // Find a valuable player piece (not King) and push it to board edge/capture path
            int fr = -1, fc = -1;
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    const Piece *p = &board->grid[r][c];
                    if (p->is_alive && p->color == player_color && p->type != PIECE_KING) {
                        fr = r; fc = c; break;
                    }
                }
                if (fr != -1) break;
            }
            if (fr == -1) return false;

            // Move player piece to edge (e.g. 0,0 or 7,7)
            int tr = 0, tc = 0;
            if (board->grid[tr][tc].is_alive && board->grid[tr][tc].color == player_color) {
                tr = 7; tc = 7;
            }

            out_move->from_r = fr; out_move->from_c = fc;
            out_move->to_r = tr;   out_move->to_c = tc;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord),
                     "ForceMove(%c%d->%c%d)", 'a' + fc, 8 - fr, 'a' + tc, 8 - tr);
            snprintf(out_move->description, sizeof(out_move->description),
                     "상대 기물 강제 이동: 플레이어의 %s(%c%d)를 %c%d로 이동시켰습니다.",
                     piece_type_to_string(board->grid[fr][fc].type), 'a' + fc, 8 - fr, 'a' + tc, 8 - tr);
            return true;
        }

        case CHEAT_IGNORE_CHECK: {
            // Pseudo legal move ignoring check
            MoveList pseudo;
            rules_generate_pseudo_moves(board, ai_color, &pseudo);
            if (pseudo.count == 0) return false;
            int idx = rand() % pseudo.count;
            *out_move = pseudo.moves[idx];
            out_move->is_cheat = true;
            out_move->cheat_type = CHEAT_IGNORE_CHECK;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord),
                     "IgnoreCheck(%c%d->%c%d)", 'a' + out_move->from_c, 8 - out_move->from_r,
                     'a' + out_move->to_c, 8 - out_move->to_r);
            snprintf(out_move->description, sizeof(out_move->description),
                     "체크 무시: 체크 상태를 전면 무시하고 수를 두었습니다.");
            return true;
        }

        case CHEAT_SWAP_POSITIONS: {
            // Find AI piece and Player piece and swap them
            int ai_r = -1, ai_c = -1, pl_r = -1, pl_c = -1;
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    if (board->grid[r][c].is_alive) {
                        if (board->grid[r][c].color == ai_color && ai_r == -1) {
                            ai_r = r; ai_c = c;
                        } else if (board->grid[r][c].color == player_color && pl_r == -1) {
                            pl_r = r; pl_c = c;
                        }
                    }
                }
            }
            if (ai_r == -1 || pl_r == -1) return false;

            out_move->from_r = ai_r; out_move->from_c = ai_c;
            out_move->to_r = pl_r;   out_move->to_c = pl_c;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord),
                     "Swap(%c%d<->%c%d)", 'a' + ai_c, 8 - ai_r, 'a' + pl_c, 8 - pl_r);
            snprintf(out_move->description, sizeof(out_move->description),
                     "기물 위치 교환: %c%d와 %c%d의 위치를 교환했습니다.",
                     'a' + ai_c, 8 - ai_r, 'a' + pl_c, 8 - pl_r);
            return true;
        }

        case CHEAT_TURN_SKIP: {
            // Standard pseudo move plus turn retention
            MoveList pseudo;
            rules_generate_pseudo_moves(board, ai_color, &pseudo);
            if (pseudo.count > 0) {
                *out_move = pseudo.moves[0];
            } else {
                out_move->from_r = 0; out_move->from_c = 0;
                out_move->to_r = 0; out_move->to_c = 0;
            }
            out_move->is_cheat = true;
            out_move->cheat_type = CHEAT_TURN_SKIP;
            snprintf(out_move->display_coord, sizeof(out_move->display_coord), "TurnManip(ExtraTurn)");
            snprintf(out_move->description, sizeof(out_move->description),
                     "턴 조작: 플레이어의 턴을 건너뛰고 연속 행동권을 행사합니다.");
            return true;
        }

        default:
            return false;
    }
}

bool cheat_apply(Board *board, const Move *cheat_move) {
    if (!board || !cheat_move || !cheat_move->is_cheat) return false;

    int fr = cheat_move->from_r, fc = cheat_move->from_c;
    int tr = cheat_move->to_r, tc = cheat_move->to_c;

    PieceColor ai_color = board->turn;

    switch (cheat_move->cheat_type) {
        case CHEAT_TELEPORT: {
            if (board_is_valid_coord(fr, fc) && board_is_valid_coord(tr, tc)) {
                Piece *src = &board->grid[fr][fc];
                Piece *dst = &board->grid[tr][tc];
                *dst = *src;
                dst->row = tr; dst->col = tc;
                memset(src, 0, sizeof(Piece));
                src->row = fr; src->col = fc;
            }
            // Switch turn
            board->turn = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            return true;
        }

        case CHEAT_DUPLICATE_QUEEN: {
            if (board_is_valid_coord(tr, tc)) {
                Piece *p = &board->grid[tr][tc];
                p->type = PIECE_QUEEN;
                p->color = ai_color;
                p->row = tr; p->col = tc;
                p->is_alive = true;
                p->has_moved = false;
                p->id = board->next_piece_id++;
            }
            board->turn = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            return true;
        }

        case CHEAT_REVIVE_PIECE: {
            if (board_is_valid_coord(tr, tc)) {
                Piece *p = &board->grid[tr][tc];
                p->type = PIECE_QUEEN; // Revive as Queen
                p->color = ai_color;
                p->row = tr; p->col = tc;
                p->is_alive = true;
                p->has_moved = false;
                p->id = board->next_piece_id++;

                if (ai_color == COLOR_BLACK && board->captured_black_count > 0) {
                    board->captured_black_count--;
                } else if (ai_color == COLOR_WHITE && board->captured_white_count > 0) {
                    board->captured_white_count--;
                }
            }
            board->turn = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            return true;
        }

        case CHEAT_FORCE_MOVE_PLAYER: {
            if (board_is_valid_coord(fr, fc) && board_is_valid_coord(tr, tc)) {
                Piece *src = &board->grid[fr][fc];
                Piece *dst = &board->grid[tr][tc];
                *dst = *src;
                dst->row = tr; dst->col = tc;
                memset(src, 0, sizeof(Piece));
                src->row = fr; src->col = fc;
            }
            board->turn = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            return true;
        }

        case CHEAT_IGNORE_CHECK: {
            rules_apply_move(board, cheat_move);
            return true;
        }

        case CHEAT_SWAP_POSITIONS: {
            if (board_is_valid_coord(fr, fc) && board_is_valid_coord(tr, tc)) {
                Piece p1 = board->grid[fr][fc];
                Piece p2 = board->grid[tr][tc];

                board->grid[fr][fc] = p2;
                board->grid[fr][fc].row = fr;
                board->grid[fr][fc].col = fc;

                board->grid[tr][tc] = p1;
                board->grid[tr][tc].row = tr;
                board->grid[tr][tc].col = tc;
            }
            board->turn = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;
            return true;
        }

        case CHEAT_TURN_SKIP: {
            // Apply standard move if valid, but DO NOT switch turn!
            rules_apply_move(board, cheat_move);
            board->turn = ai_color; // Keep AI turn!
            return true;
        }

        default:
            return false;
    }
}
