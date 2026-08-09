#ifndef SAVE_H
#define SAVE_H

#include <stdbool.h>
#include "board.h"
#include "ai.h"

bool save_game_state(const char *filepath, const Board *board, const AISystem *ai);
bool load_game_state(const char *filepath, Board *board, AISystem *ai);

#endif // SAVE_H
