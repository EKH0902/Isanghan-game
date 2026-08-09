#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "save.h"

bool save_game_state(const char *filepath, const Board *board, const AISystem *ai) {
    if (!filepath || !board || !ai) return false;

    FILE *f = fopen(filepath, "wb");
    if (!f) return false;

    size_t w_board = fwrite(board, sizeof(Board), 1, f);
    size_t w_ai = fwrite(ai, sizeof(AISystem), 1, f);

    fclose(f);
    return (w_board == 1 && w_ai == 1);
}

bool load_game_state(const char *filepath, Board *board, AISystem *ai) {
    if (!filepath || !board || !ai) return false;

    FILE *f = fopen(filepath, "rb");
    if (!f) return false;

    size_t r_board = fread(board, sizeof(Board), 1, f);
    size_t r_ai = fread(ai, sizeof(AISystem), 1, f);

    fclose(f);
    return (r_board == 1 && r_ai == 1);
}
