#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "ai.h"
#include "rules.h"
#include "cheat.h"

void ai_init(AISystem *ai, AILevel level, AIPersonality personality, int max_depth) {
    if (!ai) return;
    ai->level = level;
    ai->personality = personality;
    ai->max_depth = (max_depth < 1) ? 2 : (max_depth > 4 ? 4 : max_depth);

    switch (personality) {
        case AI_PERSONALITY_HONEST:     ai->base_cheat_prob = 0.05; break;
        case AI_PERSONALITY_CHEATER:    ai->base_cheat_prob = 0.40; break;
        case AI_PERSONALITY_AGGRESSIVE: ai->base_cheat_prob = 0.25; break;
        case AI_PERSONALITY_GAMBLER:    ai->base_cheat_prob = 0.30; break;
        case AI_PERSONALITY_FINAL_BOSS: ai->base_cheat_prob = 0.35; break;
        default:                        ai->base_cheat_prob = 0.15; break;
    }
    ai->current_cheat_prob = ai->base_cheat_prob;
}

int ai_evaluate_board(const Board *board, PieceColor ai_color) {
    if (!board) return 0;

    int score = 0;
    PieceColor player_color = (ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE;

    // Piece-Square positional bonus for center control
    static const int center_bonus[8][8] = {
        {0,  0,  0,  0,  0,  0,  0, 0},
        {5, 10, 10, 10, 10, 10, 10, 5},
        {5, 10, 20, 20, 20, 20, 10, 5},
        {5, 10, 20, 30, 30, 20, 10, 5},
        {5, 10, 20, 30, 30, 20, 10, 5},
        {5, 10, 20, 20, 20, 20, 10, 5},
        {5, 10, 10, 10, 10, 10, 10, 5},
        {0,  0,  0,  0,  0,  0,  0, 0}
    };

    for (int r = 0; r < BOARD_SIZE; r++) {
        for (int c = 0; c < BOARD_SIZE; c++) {
            const Piece *p = &board->grid[r][c];
            if (p->is_alive && p->type != PIECE_NONE) {
                int val = piece_get_value(p->type) + center_bonus[r][c];
                if (p->color == ai_color) {
                    score += val;
                } else if (p->color == player_color) {
                    score -= val;
                }
            }
        }
    }

    if (rules_is_in_check(board, player_color)) score += 150;
    if (rules_is_in_check(board, ai_color))     score -= 150;

    return score;
}

double ai_calculate_cheat_probability(const AISystem *ai, const Board *board, PieceColor ai_color) {
    if (!ai || !board) return 0.15;

    double prob = ai->base_cheat_prob;
    int eval = ai_evaluate_board(board, ai_color);

    // Section 7 Requirement:
    // Game early: low, Mid: 25%, Disadvantage: 50%, Near defeat: 80-90%
    if (eval < -1500) {        // Severe disadvantage / Near defeat
        prob = (ai->personality == AI_PERSONALITY_FINAL_BOSS) ? 0.90 : 0.80;
    } else if (eval < -500) {  // Disadvantage
        prob = 0.50;
    } else if (eval < 0) {     // Slight disadvantage
        prob = 0.25;
    } else if (board->fullmove_number <= 3) {
        prob = 0.10;           // Game start
    }

    if (ai->personality == AI_PERSONALITY_HONEST) prob *= 0.3;
    if (ai->personality == AI_PERSONALITY_CHEATER) prob = fmax(prob, 0.45);

    return prob;
}

static int minimax_alpha_beta(Board *board, int depth, int alpha, int beta, bool maximizing, PieceColor ai_color) {
    PieceColor current_color = maximizing ? ai_color : ((ai_color == COLOR_WHITE) ? COLOR_BLACK : COLOR_WHITE);

    if (depth == 0 || rules_is_checkmate(board, current_color) || rules_is_stalemate(board, current_color)) {
        return ai_evaluate_board(board, ai_color);
    }

    MoveList legal;
    rules_generate_legal_moves(board, current_color, &legal);
    if (legal.count == 0) return ai_evaluate_board(board, ai_color);

    if (maximizing) {
        int max_eval = -999999;
        for (int i = 0; i < legal.count; i++) {
            Board temp;
            board_copy(&temp, board);
            rules_apply_move(&temp, &legal.moves[i]);
            int eval = minimax_alpha_beta(&temp, depth - 1, alpha, beta, false, ai_color);
            if (eval > max_eval) max_eval = eval;
            if (eval > alpha) alpha = eval;
            if (beta <= alpha) break; // Alpha-Beta Cutoff
        }
        return max_eval;
    } else {
        int min_eval = 999999;
        for (int i = 0; i < legal.count; i++) {
            Board temp;
            board_copy(&temp, board);
            rules_apply_move(&temp, &legal.moves[i]);
            int eval = minimax_alpha_beta(&temp, depth - 1, alpha, beta, true, ai_color);
            if (eval < min_eval) min_eval = eval;
            if (eval < beta) beta = eval;
            if (beta <= alpha) break;
        }
        return min_eval;
    }
}

Move ai_choose_move(AISystem *ai, Board *board, PieceColor ai_color) {
    Move selected_move;
    move_init(&selected_move, 0, 0, 0, 0);

    if (!ai || !board) return selected_move;

    MoveList legal;
    rules_generate_legal_moves(board, ai_color, &legal);

    // Calculate dynamic cheat probability
    double cheat_prob = ai_calculate_cheat_probability(ai, board, ai_color);
    ai->current_cheat_prob = cheat_prob;

    double rand_val = (double)rand() / (double)RAND_MAX;
    bool attempt_cheat = (rand_val < cheat_prob);

    if (attempt_cheat) {
        // Evaluate cheat candidates
        CheatType candidates[7] = {
            CHEAT_TELEPORT, CHEAT_DUPLICATE_QUEEN, CHEAT_REVIVE_PIECE,
            CHEAT_FORCE_MOVE_PLAYER, CHEAT_IGNORE_CHECK, CHEAT_SWAP_POSITIONS,
            CHEAT_TURN_SKIP
        };

        // Shuffle cheat candidates for variety
        for (int i = 0; i < 7; i++) {
            int j = rand() % 7;
            CheatType tmp = candidates[i];
            candidates[i] = candidates[j];
            candidates[j] = tmp;
        }

        for (int i = 0; i < 7; i++) {
            CheatType ct = candidates[i];
            if (cheat_can_execute(board, ai_color, ct)) {
                Move cheat_move;
                if (cheat_generate_candidate(board, ai_color, ct, &cheat_move)) {
                    return cheat_move;
                }
            }
        }
    }

    // Normal chess moves if not cheating or no valid cheat
    if (legal.count == 0) return selected_move;

    if (ai->level == AI_LEVEL_RANDOM) {
        int idx = rand() % legal.count;
        return legal.moves[idx];
    }

    int best_score = -999999;
    int best_idx = 0;

    int depth = (ai->level == AI_LEVEL_MINIMAX) ? ai->max_depth : 1;

    for (int i = 0; i < legal.count; i++) {
        Board temp;
        board_copy(&temp, board);
        rules_apply_move(&temp, &legal.moves[i]);

        int score = minimax_alpha_beta(&temp, depth - 1, -999999, 999999, false, ai_color);

        // Add small random noise to break ties naturally
        score += (rand() % 15);

        if (score > best_score) {
            best_score = score;
            best_idx = i;
        }
    }

    return legal.moves[best_idx];
}
