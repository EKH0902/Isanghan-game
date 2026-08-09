#ifndef BOARD_H
#define BOARD_H

#include <stdbool.h>
#include "piece.h"

#define BOARD_SIZE 8

typedef struct {
    Piece grid[BOARD_SIZE][BOARD_SIZE];
    Piece captured_white[16];
    int captured_white_count;
    Piece captured_black[16];
    int captured_black_count;
    PieceColor turn;
    int fullmove_number;
    int halfmove_clock;
    
    // Last move record for highlight and en passant
    int last_from_r, last_from_c;
    int last_to_r, last_to_c;
    
    bool en_passant_active;
    int ep_target_r, ep_target_c;
    
    int next_piece_id;
} Board;

void board_init(Board *board);
void board_copy(Board *dest, const Board *src);
bool board_is_valid_coord(int r, int c);
void board_print_ascii(const Board *board);
Piece* board_get_piece(Board *board, int r, int c);
const Piece* board_get_piece_const(const Board *board, int r, int c);

#endif // BOARD_H
