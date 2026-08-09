#ifndef RULES_H
#define RULES_H

#include <stdbool.h>
#include "board.h"
#include "move.h"

#define MAX_MOVES 256

typedef struct {
    Move moves[MAX_MOVES];
    int count;
} MoveList;

void movelist_init(MoveList *list);
void movelist_add(MoveList *list, Move move);

// Rule validation functions
bool rules_is_in_check(const Board *board, PieceColor color);
void rules_generate_pseudo_moves(const Board *board, PieceColor color, MoveList *list);
void rules_generate_legal_moves(const Board *board, PieceColor color, MoveList *list);
bool rules_is_move_legal(const Board *board, const Move *move);
bool rules_apply_move(Board *board, const Move *move);

bool rules_is_checkmate(const Board *board, PieceColor color);
bool rules_is_stalemate(const Board *board, PieceColor color);

#endif // RULES_H
