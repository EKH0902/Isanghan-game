#ifndef AI_H
#define AI_H

#include "board.h"
#include "move.h"

typedef enum {
    AI_LEVEL_RANDOM = 1,
    AI_LEVEL_EVAL = 2,
    AI_LEVEL_MINIMAX = 3
} AILevel;

typedef enum {
    AI_PERSONALITY_HONEST = 1,
    AI_PERSONALITY_CHEATER = 2,
    AI_PERSONALITY_AGGRESSIVE = 3,
    AI_PERSONALITY_GAMBLER = 4,
    AI_PERSONALITY_FINAL_BOSS = 5
} AIPersonality;

typedef struct {
    AILevel level;
    AIPersonality personality;
    int max_depth;              // Minimax search depth (1, 2, 3)
    double base_cheat_prob;     // Base cheat probability e.g. 0.15
    double current_cheat_prob;  // Dynamic adjusted probability
} AISystem;

void ai_init(AISystem *ai, AILevel level, AIPersonality personality, int max_depth);
int ai_evaluate_board(const Board *board, PieceColor ai_color);
double ai_calculate_cheat_probability(const AISystem *ai, const Board *board, PieceColor ai_color);
Move ai_choose_move(AISystem *ai, Board *board, PieceColor ai_color);

#endif // AI_H
