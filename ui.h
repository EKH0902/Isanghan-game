#ifndef UI_H
#define UI_H

#include "board.h"
#include "ai.h"
#include "move.h"

void ui_print_title(void);
void ui_render_board_and_log(const Board *board, const AISystem *ai, const char *log_msg, const char *dialogue_line);
void ui_print_help(void);

#endif // UI_H
