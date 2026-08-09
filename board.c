#include <stdio.h>
#include <string.h>
#include "board.h"

void board_init(Board *board) {
    if (!board) return;
    memset(board, 0, sizeof(Board));
    
    board->turn = COLOR_WHITE;
    board->fullmove_number = 1;
    board->halfmove_clock = 0;
    board->last_from_r = -1; board->last_from_c = -1;
    board->last_to_r = -1;   board->last_to_c = -1;
    board->en_passant_active = false;
    board->next_piece_id = 1;
    
    // Clear grid
    for (int r = 0; r < BOARD_SIZE; r++) {
        for (int c = 0; c < BOARD_SIZE; c++) {
            board->grid[r][c].type = PIECE_NONE;
            board->grid[r][c].color = COLOR_NONE;
            board->grid[r][c].row = r;
            board->grid[r][c].col = c;
            board->grid[r][c].is_alive = false;
            board->grid[r][c].has_moved = false;
            board->grid[r][c].id = 0;
        }
    }

    // Helper to set piece
    #define SET_PIECE(r, c, p_type, p_color) do { \
        board->grid[r][c].type = (p_type); \
        board->grid[r][c].color = (p_color); \
        board->grid[r][c].row = (r); \
        board->grid[r][c].col = (c); \
        board->grid[r][c].is_alive = true; \
        board->grid[r][c].has_moved = false; \
        board->grid[r][c].id = board->next_piece_id++; \
    } while(0)

    // Major pieces layout
    PieceType backline[8] = {
        PIECE_ROOK, PIECE_KNIGHT, PIECE_BISHOP, PIECE_QUEEN,
        PIECE_KING, PIECE_BISHOP, PIECE_KNIGHT, PIECE_ROOK
    };

    // Black pieces (Rank 8 = Row 0, Rank 7 = Row 1)
    for (int c = 0; c < BOARD_SIZE; c++) {
        SET_PIECE(0, c, backline[c], COLOR_BLACK);
        SET_PIECE(1, c, PIECE_PAWN, COLOR_BLACK);
    }

    // White pieces (Rank 2 = Row 6, Rank 1 = Row 7)
    for (int c = 0; c < BOARD_SIZE; c++) {
        SET_PIECE(6, c, PIECE_PAWN, COLOR_WHITE);
        SET_PIECE(7, c, backline[c], COLOR_WHITE);
    }
    #undef SET_PIECE
}

void board_copy(Board *dest, const Board *src) {
    if (!dest || !src) return;
    memcpy(dest, src, sizeof(Board));
}

bool board_is_valid_coord(int r, int c) {
    return (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE);
}

Piece* board_get_piece(Board *board, int r, int c) {
    if (!board || !board_is_valid_coord(r, c)) return NULL;
    return &board->grid[r][c];
}

const Piece* board_get_piece_const(const Board *board, int r, int c) {
    if (!board || !board_is_valid_coord(r, c)) return NULL;
    return &board->grid[r][c];
}

void board_print_ascii(const Board *board) {
    if (!board) return;
    printf("\n   a b c d e f g h\n");
    printf(" +-----------------+\n");
    for (int r = 0; r < BOARD_SIZE; r++) {
        printf("%d| ", 8 - r);
        for (int c = 0; c < BOARD_SIZE; c++) {
            const Piece *p = &board->grid[r][c];
            if (p->is_alive && p->type != PIECE_NONE) {
                printf("%c ", piece_get_symbol(p->type, p->color));
            } else {
                printf(". ");
            }
        }
        printf("|%d\n", 8 - r);
    }
    printf(" +-----------------+\n");
    printf("   a b c d e f g h\n\n");
}
