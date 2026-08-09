#include <stdio.h>
#include <string.h>
#include "ui.h"

void ui_print_title(void) {
    printf("=====================================================================\n");
    printf("             ILLEGAL CHESS (불법 체스) - C Engine v1.0              \n");
    printf("=====================================================================\n");
}

void ui_render_board_and_log(const Board *board, const AISystem *ai, const char *log_msg, const char *dialogue_line) {
    printf("\n");
    printf("┌─────────────────────────────────┬─────────────────────────────────┐\n");
    printf("│          ILLEGAL CHESS          │ AI LOG & DIALOGUE               │\n");
    printf("├─────────────────────────────────┼─────────────────────────────────┤\n");

    static const char* files = "a b c d e f g h";
    printf("│   %s               │ [AI Personality]: %-13s │\n", files,
           ai->personality == AI_PERSONALITY_HONEST ? "Honest" :
           ai->personality == AI_PERSONALITY_CHEATER ? "Cheater" :
           ai->personality == AI_PERSONALITY_AGGRESSIVE ? "Aggressive" :
           ai->personality == AI_PERSONALITY_GAMBLER ? "Gambler" : "Final Boss");

    printf("│ +-----------------+             │ [Cheat Prob]: %-15.1f%% │\n", ai->current_cheat_prob * 100.0);

    for (int r = 0; r < BOARD_SIZE; r++) {
        char line_buf[64] = {0};
        int pos = 0;
        pos += sprintf(line_buf + pos, "│%d| ", 8 - r);
        for (int c = 0; c < BOARD_SIZE; c++) {
            const Piece *p = &board->grid[r][c];
            if (p->is_alive && p->type != PIECE_NONE) {
                pos += sprintf(line_buf + pos, "%c ", piece_get_symbol(p->type, p->color));
            } else {
                pos += sprintf(line_buf + pos, ". ");
            }
        }
        pos += sprintf(line_buf + pos, "|%d", 8 - r);

        // Right panel lines
        if (r == 0) {
            printf("%-33s │ [Turn]: %-23s │\n", line_buf, board->turn == COLOR_WHITE ? "White (Player)" : "Black (AI)");
        } else if (r == 1) {
            printf("%-33s │ [Full Move]: %-19d │\n", line_buf, board->fullmove_number);
        } else if (r == 2) {
            printf("%-33s │ ------------------------------- │\n", line_buf);
        } else if (r == 3) {
            printf("%-33s │ LOG: %-25.25s │\n", line_buf, log_msg ? log_msg : "Thinking...");
        } else if (r == 4) {
            printf("%-33s │ ------------------------------- │\n", line_buf);
        } else if (r == 5) {
            printf("%-33s │ AI Dialogue:                   │\n", line_buf);
        } else if (r == 6) {
            char trunc_d[26] = {0};
            if (dialogue_line) strncpy(trunc_d, dialogue_line, 25);
            printf("%-33s │ \"%-25s\" │\n", line_buf, trunc_d);
        } else {
            printf("%-33s │                                 │\n", line_buf);
        }
    }

    printf("│ +-----------------+             │                                 │\n");
    printf("│   %s               │                                 │\n", files);
    printf("└─────────────────────────────────┴─────────────────────────────────┘\n");
}

void ui_print_help(void) {
    printf("\nCommands:\n");
    printf("  e2e4, e7e5    : Enter move in standard algebraic notation\n");
    printf("  protest       : Protest last AI move ('반칙 항의!')\n");
    printf("  board         : Reprint the board\n");
    printf("  save <file>   : Save game state\n");
    printf("  load <file>   : Load game state\n");
    printf("  quit          : Exit game\n\n");
}
